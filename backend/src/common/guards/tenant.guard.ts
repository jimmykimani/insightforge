import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class TenantGuard implements CanActivate {
    constructor(private readonly prisma: PrismaService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            return false;
        }

        const organizationId =
            request.params?.organizationId ||
            request.body?.organizationId ||
            request.query?.organizationId;

        if (!organizationId) {
            return true; // No organization ID to check, let controller handle if it's required
        }

        const member = await this.prisma.organizationMember.findUnique({
            where: {
                organizationId_userId: {
                    organizationId,
                    userId: user.id,
                },
            },
        });

        if (!member) {
            throw new ForbiddenException('You do not have access to this organization');
        }

        // Attach organization to request for convenience
        request.organizationId = organizationId;

        return true;
    }
}
