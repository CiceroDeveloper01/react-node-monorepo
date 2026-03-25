import { Module } from '@nestjs/common';
import { AppLogger } from '../../shared/logging/logger.service';
import { TOKENS } from '../../shared/tokens/tokens';
import { ViaCepService } from '../../shared/services/via-cep.service';
import { CustomersController } from './application/presentation/customers.controller';
import { CustomersService } from './application/service/customers.service';
import { CustomerPrismaRepository } from './infra/prisma/prisma-customers.repository';

@Module({
  controllers: [CustomersController],
  providers: [
    AppLogger,
    { provide: TOKENS.CUSTOMERS_REPOSITORY, useClass: CustomerPrismaRepository },
    { provide: TOKENS.CUSTOMERS_SERVICE, useClass: CustomersService },
    { provide: TOKENS.VIA_CEP_SERVICE, useClass: ViaCepService },
  ],
  exports: [{ provide: TOKENS.CUSTOMERS_SERVICE, useClass: CustomersService }],
})
export class CustomersModule {}
