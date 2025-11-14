import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Request } from 'express';

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  READ = 'READ',
}

export interface AuditLogData {
  entityType: string;
  entityId: string;
  action: AuditAction;
  userId: string;
  oldValue?: unknown;
  newValue?: unknown;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Log a create operation
   */
  async logCreate(
    entityType: string,
    entityId: string,
    newValue: unknown,
    userId: string,
    request?: Request,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.log({
        entityType,
        entityId,
        action: AuditAction.CREATE,
        userId,
        newValue,
        metadata,
        ipAddress: request?.ip || request?.socket?.remoteAddress,
        userAgent: request?.get('user-agent'),
      });
    } catch (error) {
      this.logger.error(
        `Failed to log create operation: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Log an update operation
   */
  async logUpdate(
    entityType: string,
    entityId: string,
    oldValue: unknown,
    newValue: unknown,
    userId: string,
    request?: Request,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.log({
        entityType,
        entityId,
        action: AuditAction.UPDATE,
        userId,
        oldValue,
        newValue,
        metadata,
        ipAddress: request?.ip || request?.socket?.remoteAddress,
        userAgent: request?.get('user-agent'),
      });
    } catch (error) {
      this.logger.error(
        `Failed to log update operation: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Log a delete operation
   */
  async logDelete(
    entityType: string,
    entityId: string,
    oldValue: unknown,
    userId: string,
    request?: Request,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.log({
        entityType,
        entityId,
        action: AuditAction.DELETE,
        userId,
        oldValue,
        metadata,
        ipAddress: request?.ip || request?.socket?.remoteAddress,
        userAgent: request?.get('user-agent'),
      });
    } catch (error) {
      this.logger.error(
        `Failed to log delete operation: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Internal method to create audit log entry
   */
  private async log(data: AuditLogData): Promise<void> {
    // In a production system, you would store this in a database
    // For now, we'll use structured logging
    this.logger.log({
      message: 'Audit log entry',
      ...data,
      timestamp: new Date().toISOString(),
    });

    // TODO: Implement database storage when AuditLog model is added to Prisma
    // await this.prisma.auditLog.create({
    //   data: {
    //     entityType: data.entityType,
    //     entityId: data.entityId,
    //     action: data.action,
    //     userId: data.userId,
    //     oldValue: data.oldValue ? JSON.stringify(data.oldValue) : null,
    //     newValue: data.newValue ? JSON.stringify(data.newValue) : null,
    //     metadata: data.metadata ? JSON.stringify(data.metadata) : null,
    //     ipAddress: data.ipAddress,
    //     userAgent: data.userAgent,
    //   },
    // });
  }

  /**
   * Get audit logs with filtering
   */
  async getLogs(filters: {
    entityType?: string;
    entityId?: string;
    userId?: string;
    action?: AuditAction;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }): Promise<{
    logs: unknown[];
    total: number;
    page: number;
    limit: number;
  }> {
    // TODO: Implement when AuditLog model is added
    this.logger.warn('Audit log retrieval not yet implemented');
    return {
      logs: [],
      total: 0,
      page: filters.page || 1,
      limit: filters.limit || 50,
    };
  }
}

