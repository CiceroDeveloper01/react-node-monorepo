import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCustomerAddressDto } from './create-customer-address.dto';

function validAddress(): CreateCustomerAddressDto {
  return plainToInstance(CreateCustomerAddressDto, {
    zipCode: '01001000',
    street: 'Praca da Se',
    number: '100',
    district: 'Se',
    city: 'Sao Paulo',
    state: 'Sao Paulo',
  });
}

describe('CreateCustomerAddressDto', () => {
  it.each([
    ['zipCode', { zipCode: '01001000' }],
    ['street', { street: 'Praca da Se' }],
    ['number', { number: '100' }],
    ['district', { district: 'Se' }],
    ['city', { city: 'Sao Paulo' }],
    ['state', { state: 'Sao Paulo' }],
  ])('should reject when only %s is informed', async (_field, payload) => {
    const dto = plainToInstance(CreateCustomerAddressDto, payload);

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((error) => Object.keys(error.constraints ?? {}).length > 0)).toBe(true);
  });

  it('should reject invalid zipCode format', async () => {
    const dto = validAddress();
    dto.zipCode = '123';

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'zipCode')).toBe(true);
  });
});
