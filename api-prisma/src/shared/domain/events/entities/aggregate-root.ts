import { BaseEntity } from './base.entity';
import { DomainEvent } from '../domain-event';

export abstract class AggregateRoot extends BaseEntity {
  private readonly _domainEvents: DomainEvent[] = [];

  protected addDomainEvent(event: DomainEvent) {
    this._domainEvents.push(event);
  }

  pullDomainEvents(): DomainEvent[] {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const events = [...this._domainEvents];
    this._domainEvents.length = 0;
    return events;
  }
}
