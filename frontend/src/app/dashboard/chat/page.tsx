'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import api from '@/lib/api-client';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    sources?: string[];
}

export default function AIChatPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: 'Hello! I am your InsightForge AI assistant. Upload your sales data, and I can help you find trends, anomalies, or answer specific questions about your business.',
            timestamp: new Date(),
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, loading]);

    const handleSend = async (messageText: string = input) => {
        if (!messageText.trim() || loading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: messageText,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            // 1. Get organization
            const orgsRes = await api.get('/organizations');
            const orgId = orgsRes.data[0]?.id;

            // 2. Ask AI
            const res = await api.post('/ai/ask', {
                question: messageText,
                organizationId: orgId,
            });

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: res.data.answer,
                timestamp: new Date(),
                sources: res.data.sources,
            };

            setMessages((prev) => [...prev, assistantMessage]);
        } catch (err) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'I encountered an error while processing your request. Please ensure you have uploaded data and try again.',
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-10rem)] max-w-4xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-3 tracking-tight">
                    <Sparkles className="w-6 h-6 text-primary" />
                    AI Business Assistant
                </h1>
                <p className="text-muted-foreground">Ask questions about your data in natural language.</p>
            </div>

            <div className="flex-1 glass-card rounded-xl overflow-hidden flex flex-col shadow-2xl shadow-black/20">
                {/* Chat Messages */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth"
                >
                    {messages.map((m) => (
                        <div
                            key={m.id}
                            className={cn(
                                "flex gap-4 max-w-[85%] animate-in slide-in-from-bottom-2 duration-300",
                                m.role === 'user' ? "ml-auto flex-row-reverse text-right" : "mr-auto"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
                                m.role === 'assistant' ? "bg-primary/10 text-primary border border-primary/20" : "bg-muted text-muted-foreground border border-border"
                            )}>
                                {m.role === 'assistant' ? <Bot className="w-5 h-5" /> : <User className="w-4 h-4" />}
                            </div>

                            <div className="space-y-2">
                                <div className={cn(
                                    "p-4 rounded-xl text-sm leading-relaxed shadow-sm",
                                    m.role === 'assistant'
                                        ? "bg-card border border-border text-foreground"
                                        : "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                                )}>
                                    {m.role === 'assistant' ? (
                                        <div className="prose prose-invert prose-sm max-w-none prose-chat">
                                            {m.content.includes('<thought>') ? (
                                                <div className="space-y-4">
                                                    <ThoughtSection content={m.content} />
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {m.content.split('</thought>')[1] || m.content}
                                                    </ReactMarkdown>
                                                </div>
                                            ) : (
                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                    {m.content}
                                                </ReactMarkdown>
                                            )}
                                        </div>
                                    ) : (
                                        m.content
                                    )}
                                </div>

                                {m.sources && m.sources.length > 0 && (
                                    <div className="flex flex-wrap gap-2 justify-start">
                                        {m.sources.map((s, i) => (
                                            <span key={i} className="text-[10px] bg-secondary border border-border text-muted-foreground px-2 py-0.5 rounded-full uppercase tracking-wider font-medium">
                                                SOURCE: {s}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <p className="text-[10px] text-muted-foreground/50 font-medium">
                                    {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    ))}

                    {messages.length === 1 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {[
                                "What is my total revenue?",
                                "Identify the top 3 best-selling products.",
                                "Which region has the lowest performance?",
                                "Show me a monthly sales trend."
                            ].map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSend(q)}
                                    className="p-4 rounded-xl bg-card/50 border border-border hover:bg-muted/50 hover:border-primary/30 transition-all text-left group"
                                >
                                    <span className="text-primary/70 text-xs font-bold uppercase tracking-wider mb-1 block group-hover:text-primary transition-colors">Suggested</span>
                                    <span className="text-muted-foreground text-sm group-hover:text-foreground transition-colors">{q}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {loading && (
                        <div className="flex gap-4 mr-auto animate-pulse">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <Loader2 className="w-4 h-4 text-primary animate-spin" />
                            </div>
                            <div className="p-4 rounded-xl bg-card border border-border text-muted-foreground text-sm">
                                Analyzing your data with Llama 3.3...
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-6 border-t border-border bg-muted/20 backdrop-blur-md">
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask a question about your business data..."
                            className="w-full bg-background border border-border rounded-xl py-4 pl-6 pr-14 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || loading}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                    <p className="mt-3 text-[10px] text-center text-muted-foreground/40 uppercase tracking-widest font-medium">
                        Powered by InsightForge Intelligence • Llama 3.3 via Groq
                    </p>
                </div>
            </div>
        </div>
    );
}

function ThoughtSection({ content }: { content: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const thought = content.match(/<thought>([\s\S]*?)<\/thought>/)?.[1];

    if (!thought) return null;

    return (
        <div className="border border-primary/10 bg-primary/5 rounded-lg overflow-hidden mb-4 non-prose">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-4 py-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-primary/70 hover:bg-primary/5 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <Sparkles className="w-3 h-3" />
                    {isOpen ? 'Hide AI Reasoning' : 'View AI Reasoning'}
                </div>
                {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {isOpen && (
                <div className="px-4 py-3 text-xs text-muted-foreground border-t border-primary/10 italic leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{thought}</ReactMarkdown>
                </div>
            )}
        </div>
    );
}
