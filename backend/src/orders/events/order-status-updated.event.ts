import { OrderStatus } from '@prisma/client';
import { BaseDomainEvent } from '../../common/events/base-event';

/**
 * Domain event emitted when an order status is updated
 */
export class OrderStatusUpdatedEvent extends BaseDomainEvent {
  constructor(
    public readonly orderId: string,
    public readonly status: OrderStatus,
    public readonly restaurantId: string,
    public readonly customerId: string,
    metadata?: Record<string, unknown>,
  ) {
    super('OrderStatusUpdated', metadata);
  }
}

