import { Inject, Injectable } from '@nestjs/common';
import { TOKENS } from '../../../../shared/tokens/tokens';
import type { PaymentTermRepositoryPort } from '../ports/payment-term-repository.port';
import type { PaymentTermServicePort } from '../ports/payment-term-service.port';

@Injectable()
export class PaymentTermsService implements PaymentTermServicePort {
  constructor(
    @Inject(TOKENS.PAYMENT_TERMS_REPOSITORY)
    private readonly repo: PaymentTermRepositoryPort,
  ) {}

  async exists(id: string): Promise<boolean> {
    return this.repo.exists(id);
  }
}
