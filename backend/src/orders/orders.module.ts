import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderEventsListener } from './order-events.listener';
import { PrismaModule } from '../prisma/prisma.module';
import { WebSocketModule } from '../websocket/websocket.module';
import { AuditModule } from '../common/audit/audit.module';

@Module({
  imports: [PrismaModule, WebSocketModule, AuditModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrderEventsListener],
  exports: [OrdersService],
})
export class OrdersModule {}

