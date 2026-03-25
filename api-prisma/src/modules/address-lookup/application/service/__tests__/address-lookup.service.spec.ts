import { BadGatewayException } from '@nestjs/common';
import { AddressLookupService } from '../address-lookup.service';
import type { ViaCepServicePort } from '../../../../../shared/contracts/via-cep-service.port';
import { BrazilStateEnum } from '../../../../../shared/enums/brazil-state.enum';

describe('AddressLookupService', () => {
  let service: AddressLookupService;
  let viaCepService: jest.Mocked<ViaCepServicePort>;

  beforeEach(() => {
    viaCepService = {
      lookup: jest.fn(),
      searchByAddress: jest.fn(),
    } as any;

    service = new AddressLookupService(viaCepService);
  });

  it('should return normalized output list', async () => {
    viaCepService.searchByAddress.mockResolvedValue([
      {
        zipCode: '01001-000',
        street: 'Praca da Se',
        complement: 'lado impar',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'SP',
      },
    ]);

    const result = await service.search({
      state: BrazilStateEnum.SP,
      city: 'Sao Paulo',
      street: 'Domingos',
    });

    expect(result).toEqual([
      {
        zipCode: '01001-000',
        street: 'Praca da Se',
        complement: 'lado impar',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'SP',
      },
    ]);
  });

  it('should return empty array when provider returns empty array', async () => {
    viaCepService.searchByAddress.mockResolvedValue([]);

    const result = await service.search({
      state: BrazilStateEnum.SP,
      city: 'Sao Paulo',
      street: 'Domingos',
    });

    expect(result).toEqual([]);
  });

  it('should throw BadGatewayException when provider fails', async () => {
    viaCepService.searchByAddress.mockRejectedValue(new Error('network'));

    await expect(
      service.search({
        state: BrazilStateEnum.SP,
        city: 'Sao Paulo',
        street: 'Domingos',
      }),
    ).rejects.toBeInstanceOf(BadGatewayException);
  });
});
