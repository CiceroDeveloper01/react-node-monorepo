import { PaymentTerm } from '../../domain/entities/payment-term.entity';

export interface PaymentTermRepositoryPort {
  findById(id: string): Promise<PaymentTerm | null>;
  exists(id: string): Promise<boolean>;
}
