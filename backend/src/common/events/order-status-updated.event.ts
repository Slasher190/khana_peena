import { OrderStatus } from '@prisma/client';

export class OrderStatusUpdatedEvent {
  constructor(
    public readonly orderId: string,
    public readonly status: OrderStatus,
    public readonly restaurantId: string,
    public readonly customerId: string,
  ) {}
}

