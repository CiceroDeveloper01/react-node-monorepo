import type { ViaCepAddressSearchResult } from '../../../../shared/contracts/via-cep-service.port';

export class AddressLookup {
  constructor(
    public readonly zipCode: string,
    public readonly street: string,
    public readonly complement: string,
    public readonly district: string,
    public readonly city: string,
    public readonly state: string,
  ) {}

  static fromViaCep(raw: ViaCepAddressSearchResult): AddressLookup {
    return new AddressLookup(
      raw.zipCode,
      raw.street,
      raw.complement,
      raw.district,
      raw.city,
      raw.state,
    );
  }
}
