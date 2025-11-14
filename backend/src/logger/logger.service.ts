import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongoClient, Db, Collection } from 'mongodb';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

export enum LogType {
  CRUD = 'CRUD',
  ERROR = 'ERROR',
  ANALYTICS = 'ANALYTICS',
  AUTH = 'AUTH',
  API = 'API',
  WEBSOCKET = 'WEBSOCKET',
  NOTIFICATION = 'NOTIFICATION',
  SYSTEM = 'SYSTEM',
}

export interface LogEntry {
  level: LogLevel;
  type: LogType;
  message: string;
  userId?: string;
  userRole?: string;
  entityType?: string;
  entityId?: string;
  action?: string;
  metadata?: Record<string, unknown>;
  requestId?: string;
  ipAddress?: string;
  userAgent?: string;
  duration?: number;
  statusCode?: number;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  timestamp: Date;
  createdAt: Date;
}

@Injectable()
export class LoggerService {
  private readonly logger = new Logger(LoggerService.name);
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private logsCollection: Collection<LogEntry> | null = null;
  private isConnected = false;

  constructor(private readonly configService: ConfigService) {
    this.connect();
  }

  private async connect(): Promise<void> {
    try {
      const mongoUri =
        this.configService.get<string>('MONGODB_URI') ||
        'mongodb://admin:admin123@localhost:27017/khana_peena_logs?authSource=admin';

      this.client = new MongoClient(mongoUri);
      await this.client.connect();
      this.db = this.client.db('khana_peena_logs');
      this.logsCollection = this.db.collection<LogEntry>('logs');

      // Create indexes for better query performance
      await this.logsCollection.createIndex({ timestamp: -1 });
      await this.logsCollection.createIndex({ level: 1 });
      await this.logsCollection.createIndex({ type: 1 });
      await this.logsCollection.createIndex({ userId: 1 });
      await this.logsCollection.createIndex({ entityType: 1, entityId: 1 });
      await this.logsCollection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // 90 days TTL

      this.isConnected = true;
      this.logger.log('MongoDB logger connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to MongoDB logger', error);
      this.isConnected = false;
    }
  }

  async log(
    level: LogLevel,
    type: LogType,
    message: string,
    metadata?: Record<string, unknown>,
    userId?: string,
    userRole?: string,
    requestId?: string,
    ipAddress?: string,
    userAgent?: string,
    error?: Error,
  ): Promise<void> {
    const entry: Omit<LogEntry, 'timestamp' | 'createdAt'> = {
      level,
      type,
      message,
      userId,
      userRole,
      metadata,
      requestId,
      ipAddress,
      userAgent,
      error: error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : undefined,
    };
    const logEntry: LogEntry = {
      ...entry,
      timestamp: new Date(),
      createdAt: new Date(),
    };

    // Always log to console
    const logMessage = `[${entry.level}] [${entry.type}] ${entry.message}`;
    switch (entry.level) {
      case LogLevel.DEBUG:
        this.logger.debug(logMessage);
        break;
      case LogLevel.INFO:
        this.logger.log(logMessage);
        break;
      case LogLevel.WARN:
        this.logger.warn(logMessage);
        break;
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        this.logger.error(logMessage, entry.error?.stack);
        break;
    }

    // Store in MongoDB if connected
    if (this.isConnected && this.logsCollection) {
      try {
        await this.logsCollection.insertOne(logEntry);
      } catch (error) {
        this.logger.error('Failed to write log to MongoDB', error);
      }
    }
  }

  // CRUD Operations Logging
  async logCreate(
    entityType: string,
    entityId: string,
    userId: string,
    userRole: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.log(
      LogLevel.INFO,
      LogType.CRUD,
      `${entityType} created`,
      { ...metadata, entityType, entityId, action: 'CREATE' },
      userId,
      userRole,
    );
  }

  async logUpdate(
    entityType: string,
    entityId: string,
    userId: string,
    userRole: string,
    oldValue?: unknown,
    newValue?: unknown,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.log(
      LogLevel.INFO,
      LogType.CRUD,
      `${entityType} updated`,
      {
        ...metadata,
        entityType,
        entityId,
        action: 'UPDATE',
        oldValue,
        newValue,
      },
      userId,
      userRole,
    );
  }

  async logDelete(
    entityType: string,
    entityId: string,
    userId: string,
    userRole: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.log(
      LogLevel.INFO,
      LogType.CRUD,
      `${entityType} deleted`,
      { ...metadata, entityType, entityId, action: 'DELETE' },
      userId,
      userRole,
    );
  }

  async logRead(
    entityType: string,
    entityId: string,
    userId: string,
    userRole: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.log(
      LogLevel.DEBUG,
      LogType.CRUD,
      `${entityType} read`,
      { ...metadata, entityType, entityId, action: 'READ' },
      userId,
      userRole,
    );
  }

  // Error Logging
  async logError(
    error: Error,
    context?: string,
    userId?: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.log(
      LogLevel.ERROR,
      LogType.ERROR,
      error.message || 'Unknown error',
      { ...metadata, context },
      userId,
      undefined,
      undefined,
      undefined,
      undefined,
      error,
    );
  }

  // API Request Logging
  async logApiRequest(
    method: string,
    path: string,
    statusCode: number,
    duration: number,
    userId?: string,
    ipAddress?: string,
    userAgent?: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.log(
      statusCode >= 500 ? LogLevel.ERROR : statusCode >= 400 ? LogLevel.WARN : LogLevel.INFO,
      LogType.API,
      `${method} ${path} - ${statusCode}`,
      { ...metadata, statusCode, duration },
      userId,
      undefined,
      undefined,
      ipAddress,
      userAgent,
    );
  }

  // Analytics Logging
  async logAnalytics(
    event: string,
    userId: string,
    userRole: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.log(
      LogLevel.INFO,
      LogType.ANALYTICS,
      `Analytics: ${event}`,
      metadata,
      userId,
      userRole,
    );
  }

  // Query logs from MongoDB
  async getLogs(filters: {
    level?: LogLevel;
    type?: LogType;
    userId?: string;
    entityType?: string;
    entityId?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }): Promise<{ logs: LogEntry[]; total: number; page: number; limit: number }> {
    if (!this.isConnected || !this.logsCollection) {
      return { logs: [], total: 0, page: filters.page || 1, limit: filters.limit || 50 };
    }

    try {
      const query: Record<string, unknown> = {};

      if (filters.level) query.level = filters.level;
      if (filters.type) query.type = filters.type;
      if (filters.userId) query.userId = filters.userId;
      if (filters.entityType) query.entityType = filters.entityType;
      if (filters.entityId) query.entityId = filters.entityId;
      if (filters.startDate || filters.endDate) {
        query.timestamp = {} as Record<string, unknown>;
        if (filters.startDate) (query.timestamp as Record<string, unknown>).$gte = filters.startDate;
        if (filters.endDate) (query.timestamp as Record<string, unknown>).$lte = filters.endDate;
      }

      const page = filters.page || 1;
      const limit = filters.limit || 50;
      const skip = (page - 1) * limit;

      const [logs, total] = await Promise.all([
        this.logsCollection.find(query).sort({ timestamp: -1 }).skip(skip).limit(limit).toArray(),
        this.logsCollection.countDocuments(query),
      ]);

      return { logs, total, page, limit };
    } catch (error) {
      this.logger.error('Failed to query logs from MongoDB', error);
      return { logs: [], total: 0, page: filters.page || 1, limit: filters.limit || 50 };
    }
  }

  // Get analytics data
  async getAnalytics(startDate: Date, endDate: Date): Promise<{
    totalLogs: number;
    logsByLevel: Record<string, number>;
    logsByType: Record<string, number>;
    errorsByType: Record<string, number>;
    apiRequests: {
      total: number;
      byStatus: Record<string, number>;
      avgDuration: number;
    };
    crudOperations: {
      total: number;
      byAction: Record<string, number>;
      byEntity: Record<string, number>;
    };
  }> {
    if (!this.isConnected || !this.logsCollection) {
      return {
        totalLogs: 0,
        logsByLevel: {},
        logsByType: {},
        errorsByType: {},
        apiRequests: { total: 0, byStatus: {}, avgDuration: 0 },
        crudOperations: { total: 0, byAction: {}, byEntity: {} },
      };
    }

    try {
      const query = {
        timestamp: {
          $gte: startDate,
          $lte: endDate,
        },
      };

      const logs = await this.logsCollection.find(query).toArray();

      const analytics = {
        totalLogs: logs.length,
        logsByLevel: {} as Record<string, number>,
        logsByType: {} as Record<string, number>,
        errorsByType: {} as Record<string, number>,
        apiRequests: {
          total: 0,
          byStatus: {} as Record<string, number>,
          durations: [] as number[],
        },
        crudOperations: {
          total: 0,
          byAction: {} as Record<string, number>,
          byEntity: {} as Record<string, number>,
        },
      };

      for (const log of logs) {
        // Count by level
        analytics.logsByLevel[log.level] = (analytics.logsByLevel[log.level] || 0) + 1;

        // Count by type
        analytics.logsByType[log.type] = (analytics.logsByType[log.type] || 0) + 1;

        // Count errors by type
        if (log.level === LogLevel.ERROR || log.level === LogLevel.FATAL) {
          const errorType = log.error?.name || 'Unknown';
          analytics.errorsByType[errorType] = (analytics.errorsByType[errorType] || 0) + 1;
        }

        // API requests
        if (log.type === LogType.API && log.statusCode) {
          analytics.apiRequests.total++;
          const status = String(log.statusCode);
          analytics.apiRequests.byStatus[status] = (analytics.apiRequests.byStatus[status] || 0) + 1;
          if (log.duration) {
            analytics.apiRequests.durations.push(log.duration);
          }
        }

        // CRUD operations
        if (log.type === LogType.CRUD && log.action) {
          analytics.crudOperations.total++;
          analytics.crudOperations.byAction[log.action] =
            (analytics.crudOperations.byAction[log.action] || 0) + 1;
          if (log.entityType) {
            analytics.crudOperations.byEntity[log.entityType] =
              (analytics.crudOperations.byEntity[log.entityType] || 0) + 1;
          }
        }
      }

      return {
        ...analytics,
        apiRequests: {
          ...analytics.apiRequests,
          avgDuration:
            analytics.apiRequests.durations.length > 0
              ? analytics.apiRequests.durations.reduce((a, b) => a + b, 0) /
                analytics.apiRequests.durations.length
              : 0,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get analytics from MongoDB', error);
      return {
        totalLogs: 0,
        logsByLevel: {},
        logsByType: {},
        errorsByType: {},
        apiRequests: { total: 0, byStatus: {}, avgDuration: 0 },
        crudOperations: { total: 0, byAction: {}, byEntity: {} },
      };
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.logger.log('MongoDB logger connection closed');
    }
  }
}

