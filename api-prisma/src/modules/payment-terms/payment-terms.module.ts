import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma-module';
import { TOKENS } from '../../shared/tokens/tokens';
import { PaymentTermsService } from './application/service/payment-terms.service';
import { PrismaPaymentTermsRepository } from './infra/prisma/prisma-payment-terms.repository';

@Module({
  imports: [PrismaModule],
  providers: [
    { provide: TOKENS.PAYMENT_TERMS_REPOSITORY, useClass: PrismaPaymentTermsRepository },
    { provide: TOKENS.PAYMENT_TERMS_SERVICE, useClass: PaymentTermsService },
  ],
  exports: [
    { provide: TOKENS.PAYMENT_TERMS_REPOSITORY, useClass: PrismaPaymentTermsRepository },
    { provide: TOKENS.PAYMENT_TERMS_SERVICE, useClass: PaymentTermsService },
  ],
})
export class PaymentTermsModule {}
