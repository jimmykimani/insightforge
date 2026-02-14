import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';

@Controller('organizations/:organizationId/analytics')
@UseGuards(JwtAuthGuard, TenantGuard)
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get()
    async getAnalytics(@Param('organizationId') organizationId: string) {
        return this.analyticsService.getAnalytics(organizationId);
    }
}
