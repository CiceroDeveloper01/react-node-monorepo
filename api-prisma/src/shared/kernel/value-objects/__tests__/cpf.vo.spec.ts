import { Cpf } from '../cpf.vo';

describe('Cpf', () => {
  it('should accept valid cpf with mask and normalize digits', () => {
    const cpf = Cpf.create('529.982.247-25');
    expect(cpf.getValue()).toBe('52998224725');
  });

  it('should accept valid cpf without mask', () => {
    const cpf = Cpf.create('52998224725');
    expect(cpf.getValue()).toBe('52998224725');
  });

  it('should reject invalid cpf', () => {
    expect(() => Cpf.create('111.111.111-11')).toThrow('Invalid CPF');
  });
});
