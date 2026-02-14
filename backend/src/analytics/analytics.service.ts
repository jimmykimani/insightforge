import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AnalyticsService {
    private readonly logger = new Logger(AnalyticsService.name);

    constructor(private readonly prisma: PrismaService) { }

    async getAnalytics(organizationId: string) {
        this.logger.log(`Fetching analytics for org: ${organizationId}`);

        // 1. Get all completed uploads for this org
        const uploads = await this.prisma.upload.findMany({
            where: { organizationId, status: 'COMPLETED' },
            include: {
                dataRows: true,
            },
        });

        if (uploads.length === 0) {
            return {
                revenueOverTime: [],
                categoryBreakdown: [],
                regionBreakdown: [],
            };
        }

        const revenueByDate: Record<string, number> = {};
        const revenueByCategory: Record<string, number> = {};
        const revenueByRegion: Record<string, number> = {};

        // 2. Process all rows in memory
        for (const upload of uploads) {
            let i = 0;
            for (const row of upload.dataRows) {
                i++;
                try {
                    const data = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;

                    // Normalize keys (handle different CSV formats)
                    // Confirmed headers: Date,Transaction_ID,Product_Name,Category,Quantity,Unit_Price,Discount,Region...
                    const quantity = parseFloat(String(data.Quantity || data.quantity || 1));
                    const unitPrice = parseFloat(String(data.Unit_Price || data.unit_price || data.price || 0));
                    const discount = parseFloat(String(data.Discount || data.discount || 0));

                    let revenue = parseFloat(String(data.Revenue || data.revenue || data.Total_Price || 0));

                    // If no explicit revenue column, calculate it
                    if (revenue === 0 && unitPrice > 0) {
                        const multiplier = discount < 1 ? (1 - discount) : 1;
                        revenue = unitPrice * quantity * multiplier;
                    }

                    // Debug log only for the first few rows
                    if (i <= 5) {
                        this.logger.warn(`Row ${i} Keys: ${Object.keys(data).join(',')}`);
                        this.logger.warn(`Data Check - UnitPrice: ${unitPrice}, Qty: ${quantity}, Discount: ${discount}, Rev: ${revenue}, Date: ${data.Date}`);
                    }

                    const dateRaw = data.Date || data.date || data.createdAt;
                    const category = data.Category || data.category || 'Unknown';
                    const region = data.Region || data.region || 'Unknown';

                    if (!isNaN(revenue)) {
                        // Time series (Monthly/Daily)
                        if (dateRaw) {
                            const date = new Date(dateRaw).toISOString().split('T')[0];
                            revenueByDate[date] = (revenueByDate[date] || 0) + revenue;
                        }

                        // Categories
                        revenueByCategory[category] = (revenueByCategory[category] || 0) + revenue;

                        // Regions
                        revenueByRegion[region] = (revenueByRegion[region] || 0) + revenue;
                    }
                } catch (e) {
                    this.logger.warn(`Failed to parse row data: ${row.id}`);
                }
            }
        }

        // 3. Format for charts
        const revenueOverTime = Object.entries(revenueByDate)
            .map(([date, amount]) => ({ date, amount }))
            .sort((a, b) => a.date.localeCompare(b.date));
        //.slice(-30); // Temporarily remove slice to see all data

        this.logger.warn(`Final Revenue Entries: ${revenueOverTime.length}`);
        this.logger.warn(`First Revenue Entry: ${JSON.stringify(revenueOverTime[0])}`);

        const categoryBreakdown = Object.entries(revenueByCategory)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        const regionBreakdown = Object.entries(revenueByRegion)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        return {
            revenueOverTime,
            categoryBreakdown,
            regionBreakdown,
        };
    }
}
