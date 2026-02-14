import { Injectable, BadRequestException, Logger, ForbiddenException } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { PrismaService } from '../database/prisma.service';
import { parse } from 'csv-parse';
import { Readable } from 'stream';

@Injectable()
export class UploadsService {
    private readonly logger = new Logger(UploadsService.name);

    constructor(private readonly prisma: PrismaService) { }

    async processFile(file: Express.Multer.File, organizationId: string, userId: string) {
        this.logger.log(`Starting file processing for org: ${organizationId}, user: ${userId}`);

        if (!organizationId) {
            throw new BadRequestException('Organization ID is required');
        }

        // 0. Security check: Validate organization access
        // This is critical because TenantGuard is bypassed for multipart requests
        const member = await this.prisma.organizationMember.findUnique({
            where: {
                organizationId_userId: {
                    organizationId,
                    userId,
                },
            },
        });

        if (!member) {
            throw new ForbiddenException('You do not have access to this organization');
        }

        try {
            // 1. Create the Upload record
            this.logger.log('Creating upload record...');
            const upload = await this.prisma.upload.create({
                data: {
                    filename: file.originalname,
                    originalName: file.originalname,
                    mimeType: file.mimetype,
                    size: file.size,
                    organizationId,
                    userId,
                    status: 'PROCESSING',
                },
            });

            // 2. Parse File content
            let rows: any[] = [];
            
            try {
                if (file.mimetype.includes('spreadsheet') || file.mimetype.includes('excel') || file.originalname.match(/\.(xlsx|xls)$/i)) {
                    this.logger.log('Detected Excel file, parsing with XLSX...');
                    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    rows = XLSX.utils.sheet_to_json(sheet);
                } else {
                    this.logger.log('Treating as CSV, parsing with csv-parse...');
                    rows = await this.parseCsv(file.buffer);
                }
                
                this.logger.log(`Parsed ${rows.length} rows.`);

                if (rows.length === 0) {
                     throw new BadRequestException('File is empty or could not be parsed');
                }
            } catch (parseError) {
                // If parsing fails, update upload status and rethrow
                await this.prisma.upload.update({
                    where: { id: upload.id },
                    data: {
                        status: 'FAILED',
                        errorMessage: `Parsing failed: ${parseError.message}`,
                    },
                });
                throw new BadRequestException(`Failed to parse file: ${parseError.message}`);
            }

            // 3. Save DataRows in a transaction
            this.logger.log('Saving data rows to database...');
            await this.prisma.$transaction(async (tx) => {
                // Save batch of rows (limit if necessary, but for now strict 10MB limit might keep it manageable)
                // SQLite might struggle with massive inserts, so chunking could be good, but keeping simple for now
                await tx.dataRow.createMany({
                    data: rows.map((row, index) => ({
                        uploadId: upload.id,
                        data: JSON.stringify(row),
                        rowNumber: index + 1,
                    })),
                });

                this.logger.log('Updating upload status to COMPLETED...');
                // Update upload status
                await tx.upload.update({
                    where: { id: upload.id },
                    data: {
                        status: 'COMPLETED',
                        rowCount: rows.length,
                        columnCount: rows.length > 0 ? Object.keys(rows[0]).length : 0,
                        columns: rows.length > 0 ? JSON.stringify(Object.keys(rows[0])) : null,
                        processedAt: new Date(),
                    },
                });
            });

            this.logger.log('File processing completed successfully.');
            return {
                message: 'File processed successfully',
                uploadId: upload.id,
                rowCount: rows.length,
            };

        } catch (error) {
            this.logger.error(`Failed to process file: ${error.message}`, error.stack);
            // Check if error is already handled (e.g. BadRequestException)
            if (error instanceof BadRequestException || error instanceof ForbiddenException) {
                throw error;
            }
            throw new BadRequestException(`Processing failed: ${error.message}`);
        }
    }

    private async parseCsv(buffer: Buffer): Promise<any[]> {
        const rows: any[] = [];
        const stream = Readable.from(buffer);
        const parser = stream.pipe(
            parse({
                columns: true,
                skip_empty_lines: true,
                trim: true,
            })
        );
        for await (const record of parser) {
            rows.push(record);
        }
        return rows;
    }
}
