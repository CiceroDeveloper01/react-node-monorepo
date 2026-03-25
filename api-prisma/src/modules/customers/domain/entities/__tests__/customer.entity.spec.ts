import { Address } from '../address.entity';
import { Customer } from '../customer.entity';

function makeAddress() {
  const now = new Date();
  return Address.rehydrate({
    id: 'a1a1a1a1-0000-4000-8000-000000000000',
    zipCode: '01001000',
    street: 'Praca da Se',
    number: '100',
    complement: null,
    district: 'Se',
    city: 'Sao Paulo',
    state: 'Sao Paulo',
    origin: 'CUSTOMER',
    personId: 'c1c1c1c1-0000-4000-8000-000000000000',
    createdAt: now,
    updatedAt: now,
  });
}

describe('Customer Entity', () => {
  describe('createNew', () => {
    it('should validate name', () => {
      const birthDate = new Date('1990-01-01');
      const draft = Customer.createNew({
        name: '  Joao da Silva  ',
        cpf: '529.982.247-25',
        email: 'joao@email.com',
        phone: '11999998888',
        birthDate,
      });

      expect(draft.name).toBe('Joao da Silva');
      expect(draft.cpf.getValue()).toBe('52998224725');
    });

    it('should validate cpf', () => {
      const birthDate = new Date('1990-01-01');
      expect(() =>
        Customer.createNew({
          name: 'Joao',
          cpf: '111.111.111-11',
          email: 'joao@email.com',
          phone: '11999998888',
          birthDate,
        }),
      ).toThrow('Invalid CPF');
    });

    it('should validate phone with 10 or 11 digits', () => {
      const birthDate = new Date('1990-01-01');

      expect(() =>
        Customer.createNew({
          name: 'Joao',
          cpf: '52998224725',
          email: 'joao@email.com',
          phone: '11999998888',
          birthDate,
        }),
      ).not.toThrow();

      expect(() =>
        Customer.createNew({
          name: 'Joao',
          cpf: '52998224725',
          email: 'joao@email.com',
          phone: '1133334444',
          birthDate,
        }),
      ).not.toThrow();

      expect(() =>
        Customer.createNew({
          name: 'Joao',
          cpf: '52998224725',
          email: 'joao@email.com',
          phone: '12345',
          birthDate,
        }),
      ).toThrow('Phone must have 10 or 11 digits');
    });

    it('should validate birthDate >= 18 years', () => {
      const today = new Date();
      const under18 = new Date(today.getFullYear() - 17, today.getMonth(), today.getDate());

      expect(() =>
        Customer.createNew({
          name: 'Joao',
          cpf: '52998224725',
          email: 'joao@email.com',
          phone: '11999998888',
          birthDate: under18,
        }),
      ).toThrow('Customer must be at least 18 years old');
    });
  });

  describe('rename', () => {
    it('should normalize string', () => {
      const now = new Date();
      const entity = Customer.rehydrate({
        id: 'c1c1c1c1-0000-4000-8000-000000000000',
        name: 'Antigo',
        cpf: '52998224725',
        email: 'joao@email.com',
        phone: '11999998888',
        birthDate: new Date('1990-01-01'),
        addresses: [makeAddress()],
        createdAt: now,
        updatedAt: now,
      });

      entity.rename('  Novo Nome  ');
      expect(entity.name).toBe('Novo Nome');
    });
  });

  describe('rehydrate', () => {
    it('should rehydrate correctly', () => {
      const now = new Date();
      const address = makeAddress();

      const entity = Customer.rehydrate({
        id: 'c1c1c1c1-0000-4000-8000-000000000000',
        name: 'Joao da Silva',
        cpf: '52998224725',
        email: 'joao@email.com',
        phone: '11999998888',
        birthDate: new Date('1990-01-01'),
        addresses: [address],
        createdAt: now,
        updatedAt: now,
      });

      expect(entity.id).toBe('c1c1c1c1-0000-4000-8000-000000000000');
      expect(entity.name).toBe('Joao da Silva');
      expect(entity.cpf.getValue()).toBe('52998224725');
      expect(entity.addresses).toHaveLength(1);
      expect(entity.addresses[0].zipCode).toBe('01001000');
    });
  });
});
