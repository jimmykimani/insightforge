import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { GetUser } from '../common/decorators/get-user.decorator';
import type { User } from '@prisma/client';
import { TenantGuard } from '../common/guards/tenant.guard';

@Controller('ai')
@UseGuards(TenantGuard)
export class AiController {
    constructor(private readonly aiService: AiService) { }

    @Post('ask')
    async ask(
        @Body('question') question: string,
        @Body('organizationId') organizationId: string,
        @GetUser() user: any,
    ) {
        return this.aiService.askQuestion(question, organizationId, user.id);
    }
}
