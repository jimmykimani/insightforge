import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { GetUser } from '../common/decorators/get-user.decorator';
import type { User } from '@prisma/client';

@Controller('organizations')
export class OrganizationsController {
    constructor(private readonly organizationsService: OrganizationsService) { }

    @Get()
    async getMyOrganizations(@GetUser() user: any) {
        return this.organizationsService.findAllForUser(user.id);
    }

    @Get(':id/stats')
    async getStats(
        @Param('id') id: string,
        @GetUser() user: any
    ) {
        return this.organizationsService.getStats(id, user.id);
    }
}
