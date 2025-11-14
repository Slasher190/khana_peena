/**
 * Base interface for all domain events
 */
export interface DomainEvent {
  readonly eventType: string;
  readonly timestamp: Date;
  readonly metadata?: Record<string, unknown>;
}

/**
 * Base class for domain events
 */
export abstract class BaseDomainEvent implements DomainEvent {
  readonly eventType: string;
  readonly timestamp: Date;
  readonly metadata?: Record<string, unknown>;

  constructor(
    eventType: string,
    metadata?: Record<string, unknown>,
  ) {
    this.eventType = eventType;
    this.timestamp = new Date();
    this.metadata = metadata;
  }
}

