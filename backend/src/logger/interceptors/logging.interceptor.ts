import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LoggerService } from '../logger.service';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly loggerService: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url, ip } = request;
    const userAgent = request.get('user-agent') || '';
    const startTime = Date.now();

    // Get user from request if available
    const user = (request as Request & { user?: { id: string; role: string } }).user;

    return next.handle().pipe(
      tap((response) => {
        const duration = Date.now() - startTime;
        const statusCode = (response as { statusCode?: number })?.statusCode || 200;

        this.loggerService.logApiRequest(
          method,
          url,
          statusCode,
          duration,
          user?.id,
          ip,
          userAgent,
          {
            responseSize: JSON.stringify(response).length,
          },
        );
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        const statusCode = error.status || 500;

        this.loggerService.logApiRequest(
          method,
          url,
          statusCode,
          duration,
          user?.id,
          ip,
          userAgent,
          {
            error: error.message,
          },
        );

        this.loggerService.logError(error, `API ${method} ${url}`, user?.id, {
          method,
          url,
          statusCode,
          duration,
        });

        throw error;
      }),
    );
  }
}

