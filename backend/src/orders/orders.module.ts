import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderEventsListener } from './order-events.listener';
import { PrismaModule } from '../prisma/prisma.module';
import { WebSocketModule } from '../websocket/websocket.module';

@Module({
  imports: [PrismaModule, WebSocketModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrderEventsListener],
  exports: [OrdersService],
})
export class OrdersModule {}

