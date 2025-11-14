import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ExceptionResponse } from '../types/exception.types';
import { LoggerService } from '../../logger/logger.service';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly loggerService: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    const errorMessage =
      typeof message === 'string'
        ? message
        : (message as ExceptionResponse).message || 'Internal server error';

    // Get user from request if available
    const user = (request as Request & { user?: { id: string; role: string } }).user;

    // Log error to MongoDB
    if (exception instanceof Error) {
      this.loggerService.logError(
        exception,
        `HTTP ${status} ${request.method} ${request.url}`,
        user?.id,
        {
          statusCode: status,
          path: request.url,
          method: request.method,
          ipAddress: request.ip,
          userAgent: request.get('user-agent'),
        },
      );
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: errorMessage,
    });
  }
}
