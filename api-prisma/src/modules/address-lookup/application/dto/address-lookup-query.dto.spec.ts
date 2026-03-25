import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AddressLookupQueryDto } from './address-lookup-query.dto';

describe('AddressLookupQueryDto', () => {
  it('should validate with valid payload', async () => {
    const dto = plainToInstance(AddressLookupQueryDto, {
      state: 'SP',
      city: ' Sao Paulo ',
      street: ' Domingos ',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.state).toBe('SP');
    expect(dto.city).toBe('Sao Paulo');
    expect(dto.street).toBe('Domingos');
  });

  it('should fail with invalid UF', async () => {
    const dto = plainToInstance(AddressLookupQueryDto, {
      state: 'XX',
      city: 'Sao Paulo',
      street: 'Domingos',
    });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'state')).toBe(true);
  });

  it('should fail with missing city', async () => {
    const dto = plainToInstance(AddressLookupQueryDto, {
      state: 'SP',
      street: 'Domingos',
    });

    const errors = await validate(dto);

    expect(errors.some((e) => e.property === 'city')).toBe(true);
  });

  it('should fail when street has less than 2 chars', async () => {
    const dto = plainToInstance(AddressLookupQueryDto, {
      state: 'SP',
      city: 'Sao Paulo',
      street: 'D',
    });

    const errors = await validate(dto);

    expect(errors.some((e) => e.property === 'street')).toBe(true);
  });
});
