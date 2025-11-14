import { BaseDomainEvent } from '../../common/events/base-event';

/**
 * Domain event emitted when a payment is completed
 */
export class PaymentCompletedEvent extends BaseDomainEvent {
  constructor(
    public readonly orderId: string,
    public readonly paymentStatus: string,
    metadata?: Record<string, unknown>,
  ) {
    super('PaymentCompleted', metadata);
  }
}

