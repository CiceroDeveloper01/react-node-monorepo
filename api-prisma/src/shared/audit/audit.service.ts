import { Inject, Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma-service';
import { AppLogger } from '../logging/logger.service';

export type CreateAuditLogInput = {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  method: string;
  endpoint: string;
  ip?: string;
  correlationId: string;
};

@Injectable()
export class AuditService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaClient,
    private readonly logger: AppLogger,
  ) {}

  async record(input: CreateAuditLogInput): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: input.userId,
          action: input.action,
          entity: input.entity,
          entityId: input.entityId,
          method: input.method,
          endpoint: input.endpoint,
          ip: input.ip,
          correlationId: input.correlationId,
        },
      });
    } catch (error) {
      this.logger.warn('audit_log_write_failed', {
        context: AuditService.name,
        action: input.action,
        entity: input.entity,
        endpoint: input.endpoint,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
