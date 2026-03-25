import { Module } from '@nestjs/common';
import { ViaCepService } from '../../shared/services/via-cep.service';
import { TOKENS } from '../../shared/tokens/tokens';
import { AddressLookupController } from './application/presentation/address-lookup.controller';
import { AddressLookupService } from './application/service/address-lookup.service';

@Module({
  controllers: [AddressLookupController],
  providers: [
    { provide: TOKENS.ADDRESS_LOOKUP_SERVICE, useClass: AddressLookupService },
    { provide: TOKENS.VIA_CEP_SERVICE, useClass: ViaCepService },
  ],
  exports: [{ provide: TOKENS.ADDRESS_LOOKUP_SERVICE, useClass: AddressLookupService }],
})
export class AddressLookupModule {}
