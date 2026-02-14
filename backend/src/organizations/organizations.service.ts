import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class OrganizationsService {
    constructor(private readonly prisma: PrismaService) { }

    async findAllForUser(userId: string) {
        return this.prisma.organization.findMany({
            where: {
                members: {
                    some: { userId },
                },
            },
        });
    }

    async findOne(id: string, userId: string) {
        const org = await this.prisma.organization.findUnique({
            where: { id },
            include: {
                members: true,
            },
        });

        if (!org) {
            throw new NotFoundException(`Organization with ID ${id} not found`);
        }

        const isMember = org.members.some((m) => m.userId === userId);
        if (!isMember) {
            throw new ForbiddenException('You are not a member of this organization');
        }

        return org;
    }

    async getStats(id: string, userId: string) {
        // Verify membership
        await this.findOne(id, userId);

        const uploadsCount = await this.prisma.upload.count({
            where: { organizationId: id, status: 'COMPLETED' },
        });

        const totalRowsRaw = await this.prisma.upload.aggregate({
            where: { organizationId: id, status: 'COMPLETED' },
            _sum: {
                rowCount: true,
            },
        });

        const totalRows = totalRowsRaw._sum.rowCount || 0;

        // Calculate total revenue from all rows
        const uploads = await this.prisma.upload.findMany({
            where: { organizationId: id, status: 'COMPLETED' },
            include: { dataRows: true }
        });

        let totalRevenue = 0;
        for (const upload of uploads) {
            for (const row of upload.dataRows) {
                try {
                    const data = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;

                    const quantity = parseFloat(String(data.Quantity || data.quantity || 1));
                    const unitPrice = parseFloat(String(data.Unit_Price || data.unit_price || data.price || 0));
                    const discount = parseFloat(String(data.Discount || data.discount || 0));
                    let revenue = parseFloat(String(data.Revenue || data.revenue || data.Total_Price || 0));

                    if (revenue === 0 && unitPrice > 0) {
                        const multiplier = discount < 1 ? (1 - discount) : 1;
                        revenue = unitPrice * quantity * multiplier;
                    }

                    if (!isNaN(revenue)) {
                        totalRevenue += revenue;
                    }
                } catch (e) { }
            }
        }

        return {
            totalUploads: uploadsCount,
            totalRecords: totalRows,
            activeUsers: 1,
            revenue: totalRevenue,
        };
    }
}
