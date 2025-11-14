import { Order } from '@prisma/client';
import { BaseDomainEvent } from './base-event';

/**
 * Domain event emitted when an order is created
 */
export class OrderCreatedEvent extends BaseDomainEvent {
  constructor(
    public readonly order: Order,
    metadata?: Record<string, unknown>,
  ) {
    super('OrderCreated', metadata);
  }
}

