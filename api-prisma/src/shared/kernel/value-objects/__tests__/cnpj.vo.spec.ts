import { Cnpj } from '../cnpj.vo';

describe('Cnpj VO', () => {
  it('should accept valid cnpj and normalize digits', () => {
    const cnpj = Cnpj.create('11.222.333/0001-81');
    expect(cnpj.getValue()).toBe('11222333000181');
  });

  it('should accept valid cnpj without mask', () => {
    const cnpj = Cnpj.create('11222333000181');
    expect(cnpj.getValue()).toBe('11222333000181');
  });

  it('should reject invalid cnpj', () => {
    expect(() => Cnpj.create('11.222.333/0001-82')).toThrow('Invalid CNPJ');
    expect(() => Cnpj.create('11111111111111')).toThrow('Invalid CNPJ');
    expect(() => Cnpj.create('123')).toThrow('Invalid CNPJ');
  });
});
