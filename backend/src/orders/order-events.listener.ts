import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { OrdersGateway } from '../websocket/websocket.gateway';
import { OrderCreatedEvent } from '../common/events/order-created.event';
import { OrderStatusUpdatedEvent } from '../common/events/order-status-updated.event';
import { PaymentCompletedEvent } from '../common/events/payment-completed.event';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrderEventsListener {
  constructor(
    private ordersGateway: OrdersGateway,
    private prisma: PrismaService,
  ) {}

  @OnEvent('order.created')
  async handleOrderCreated(event: OrderCreatedEvent) {
    const order = event.order;

    // Notify restaurant owner
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: order.restaurantId },
      select: { ownerId: true },
    });

    if (restaurant) {
      this.ordersGateway.notifyNewOrder(restaurant.ownerId, order);
    }

    // Notify customer
    this.ordersGateway.notifyOrderStatusUpdate(
      order.id,
      order.customerId,
      order.status,
    );
  }

  @OnEvent('order.status.updated')
  async handleOrderStatusUpdated(event: OrderStatusUpdatedEvent) {
    const { orderId, status, customerId } = event;

    // Notify customer
    this.ordersGateway.notifyOrderStatusUpdate(orderId, customerId, status);
  }

  @OnEvent('payment.completed')
  async handlePaymentCompleted(event: PaymentCompletedEvent) {
    const { orderId } = event;

    // Get order to find customer
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { customerId: true, paymentStatus: true },
    });

    if (order) {
      this.ordersGateway.notifyPaymentUpdate(
        orderId,
        order.customerId,
        order.paymentStatus,
      );
    }
  }
}

