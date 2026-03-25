import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateSupplierDto } from './create-supplier.dto';

function validSupplierPayload() {
  return {
    companyName: 'Fornecedor XPTO LTDA',
    cnpj: '11.222.333/0001-81',
    email: 'contato@fornecedor.com',
    phone: '11999998888',
    accountManager: 'Maria Gestora',
  };
}

describe('CreateSupplierDto', () => {
  it.each(['companyName', 'cnpj', 'email', 'phone', 'accountManager'])(
    'should reject when %s is missing',
    async (field) => {
      const payload = validSupplierPayload();
      delete payload[field as keyof typeof payload];

      const dto = plainToInstance(CreateSupplierDto, payload);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === field)).toBe(true);
    },
  );

  it('should reject invalid cnpj format', async () => {
    const dto = plainToInstance(CreateSupplierDto, {
      ...validSupplierPayload(),
      cnpj: '123',
    });

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'cnpj')).toBe(true);
  });
});
