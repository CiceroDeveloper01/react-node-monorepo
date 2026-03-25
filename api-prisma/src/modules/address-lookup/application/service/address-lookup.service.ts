import { BadGatewayException, Inject, Injectable } from '@nestjs/common';
import type { ViaCepServicePort } from '../../../../shared/contracts/via-cep-service.port';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { AddressLookupOutputDto } from '../dto/address-lookup-output.dto';
import { AddressLookupQueryDto } from '../dto/address-lookup-query.dto';
import { AddressLookupServicePort } from '../ports/address-lookup-service.port';
import { AddressLookup } from '../../domain/entities/address-lookup.entity';

@Injectable()
export class AddressLookupService implements AddressLookupServicePort {
  constructor(
    @Inject(TOKENS.VIA_CEP_SERVICE)
    private readonly viaCepService: ViaCepServicePort,
  ) {}

  async search(query: AddressLookupQueryDto): Promise<AddressLookupOutputDto[]> {
    try {
      const result = await this.viaCepService.searchByAddress(query.state, query.city, query.street);
      return result.map((item) => this.toOutput(AddressLookup.fromViaCep(item)));
    } catch {
      throw new BadGatewayException('ViaCEP service unavailable');
    }
  }

  private toOutput(item: AddressLookup): AddressLookupOutputDto {
    return {
      zipCode: item.zipCode,
      street: item.street,
      complement: item.complement,
      district: item.district,
      city: item.city,
      state: item.state,
    };
  }
}
