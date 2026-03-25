import { Module } from '@nestjs/common';
import { PaymentTermsModule } from '../payment-terms/payment-terms.module';
import { AppLogger } from '../../shared/logging/logger.service';
import { TOKENS } from '../../shared/tokens/tokens';
import { ViaCepService } from '../../shared/services/via-cep.service';
import { SuppliersController } from './application/presentation/suppliers.controller';
import { SuppliersService } from './application/service/suppliers.service';
import { PrismaSuppliersRepository } from './infra/prisma/prisma-suppliers.repository';

@Module({
  imports: [PaymentTermsModule],
  controllers: [SuppliersController],
  providers: [
    AppLogger,
    { provide: TOKENS.SUPPLIERS_REPOSITORY, useClass: PrismaSuppliersRepository },
    { provide: TOKENS.SUPPLIERS_SERVICE, useClass: SuppliersService },
    { provide: TOKENS.VIA_CEP_SERVICE, useClass: ViaCepService },
  ],
  exports: [{ provide: TOKENS.SUPPLIERS_SERVICE, useClass: SuppliersService }],
})
export class SuppliersModule {}
