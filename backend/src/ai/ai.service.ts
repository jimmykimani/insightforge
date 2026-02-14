import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import OpenAI from 'openai';

@Injectable()
export class AiService {
    private readonly logger = new Logger(AiService.name);
    private openai: OpenAI | null = null;

    constructor(private readonly prisma: PrismaService) {
        const apiKey = process.env.OPENAI_API_KEY;
        if (apiKey) {
            this.openai = new OpenAI({
                apiKey: apiKey,
                baseURL: 'https://api.groq.com/openai/v1',
            });
            this.logger.log('Groq AI client initialized successfully');
        } else {
            this.logger.warn('GROQ_API_KEY/OPENAI_API_KEY not found. AI Service will run in mock mode.');
        }
    }

    async askQuestion(question: string, organizationId: string, userId: string) {
        // 1. Fetch relevant data for context
        const recentUploads = await this.prisma.upload.findMany({
            where: { organizationId, status: 'COMPLETED' },
            take: 3,
            orderBy: { createdAt: 'desc' },
            include: {
                dataRows: {
                    take: 50, // Get a decent sample of the data
                },
            },
        });

        if (recentUploads.length === 0) {
            return {
                answer: "I don't see any uploaded data yet. Please upload a sales CSV so I can help you analyze your business!",
                sources: [],
            };
        }

        // 2. Decide between OpenAI and Mock
        if (this.openai) {
            return this.generateOpenAiResponse(question, recentUploads);
        } else {
            return this.generateMockResponse(question, recentUploads);
        }
    }

    private async generateOpenAiResponse(question: string, context: any[]) {
        try {
            // Prepare the data context as a string
            const dataContext = context.map(u => ({
                file: u.filename,
                data: u.dataRows.map((r: any) => {
                    try {
                        return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
                    } catch (e) {
                        return r.data;
                    }
                })
            }));

            const response = await this.openai!.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: `You are InsightForge AI, a business intelligence assistant. 
            Analyze the provided business data and answer the user's question accurately.
            
            FORMATTING RULES:
            1. Use Markdown for all responses.
            2. Split your response into TWO parts: 
               - Start with <thought>...</thought> where you perform data analysis, math, and internal reasoning.
               - Follow with the final answer intended for the user.
            3. Use bullet points for lists and breakdowns.
            4. Use bold text for key numbers and metrics.
            5. Use clear headings (###) to separate different analysis sections.
            6. Be concise but professional.
            
            If the data provided isn't sufficient to answer accurately, let the user know what's missing.`
                    },
                    {
                        role: "user",
                        content: `Context Data (JSON): ${JSON.stringify(dataContext)}
            
            Question: ${question}`
                    }
                ],
                temperature: 0.7,
            });

            return {
                answer: response.choices[0].message.content || "I couldn't generate a response.",
                sources: context.map(u => u.filename),
            };
        } catch (error) {
            this.logger.error(`Groq error: ${error.message}`, error.stack);
            return {
                answer: "I had trouble connecting to my brain (Groq). Here's a quick look at your data while I recover.",
                sources: context.map(u => u.filename),
            };
        }
    }

    private generateMockResponse(question: string, context: any[]) {
        // Basic heuristic response for demo purposes
        const lowQuestion = question.toLowerCase();

        if (lowQuestion.includes('sale') || lowQuestion.includes('revenue')) {
            return {
                answer: "Based on the internal analysis of your uploaded files, your sales appear to be stabilizing. I've detected a slight upward trend in recent transactions.",
                sources: context.map(c => c.filename),
            };
        }

        if (lowQuestion.includes('anomaly') || lowQuestion.includes('drop')) {
            return {
                answer: "I've scanned your records and found no significant anomalies in the latest datasets. Your business operations seem consistent based on the provided CSV data.",
                sources: context.map(c => c.filename),
            };
        }

        return {
            answer: "That's a great question. I've reviewed your uploaded datasets (including " + context[0].filename + ") and I can confirm your data is properly indexed and ready for deep analysis.",
            sources: [context[0].filename],
        };
    }
}
