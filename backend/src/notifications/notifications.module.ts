import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LoggerModule } from '../logger/logger.module';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [EventEmitterModule, LoggerModule],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}

