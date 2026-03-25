import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCustomerDto } from './create-customer.dto';

function validCustomerPayload() {
  return {
    name: 'Joao da Silva',
    email: 'joao@email.com',
    cpf: '529.982.247-25',
    phone: '11999998888',
    birthDate: '1990-01-01',
    addresses: [
      {
        zipCode: '01001000',
        street: 'Praca da Se',
        number: '100',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'Sao Paulo',
      },
    ],
  };
}

describe('CreateCustomerDto', () => {
  it.each(['name', 'email', 'cpf', 'phone', 'birthDate'])(
    'should reject when %s is missing',
    async (field) => {
      const payload: Partial<ReturnType<typeof validCustomerPayload>> = validCustomerPayload();
      delete payload[field as keyof typeof payload];

      const dto = plainToInstance(CreateCustomerDto, payload);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === field)).toBe(true);
    },
  );

  it('should reject when addresses is missing', async () => {
    const payload: Partial<ReturnType<typeof validCustomerPayload>> = validCustomerPayload();
    delete payload.addresses;

    const dto = plainToInstance(CreateCustomerDto, payload);
    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'addresses')).toBe(true);
  });
});
