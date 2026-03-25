import { Address } from '../../../../customers/domain/entities/address.entity';
import { Supplier } from '../supplier.entity';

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
    state: 'SP',
    origin: 'SUPPLIER',
    personId: 's1s1s1s1-0000-4000-8000-000000000000',
    createdAt: now,
    updatedAt: now,
  });
}

describe('Supplier Entity', () => {
  describe('createNew', () => {
    it('should create and normalize fields', () => {
      const draft = Supplier.createNew({
        companyName: '  Fornecedor XPTO  ',
        cnpj: '11.222.333/0001-81',
        email: 'CONTATO@FORNECEDOR.COM',
        website: 'fornecedor.com',
        phone: '(11) 99999-8888',
        accountManager: '  Maria Gestora  ',
      });

      expect(draft.companyName).toBe('Fornecedor XPTO');
      expect(draft.accountManager).toBe('Maria Gestora');
      expect(draft.cnpj.getValue()).toBe('11222333000181');
      expect(draft.email.getValue()).toBe('contato@fornecedor.com');
      expect(draft.phone.getValue()).toBe('11999998888');
      expect(draft.website?.getValue()).toBe('https://fornecedor.com');
    });

    it('should validate cnpj/email/phone/website', () => {
      expect(() =>
        Supplier.createNew({
          companyName: 'Fornecedor XPTO',
          cnpj: '11222333000182',
          email: 'contato@fornecedor.com',
          phone: '11999998888',
          website: 'fornecedor.com',
          accountManager: 'Maria Gestora',
        }),
      ).toThrow('Invalid CNPJ');

      expect(() =>
        Supplier.createNew({
          companyName: 'Fornecedor XPTO',
          cnpj: '11222333000181',
          email: 'email-invalido',
          phone: '11999998888',
          website: 'fornecedor.com',
          accountManager: 'Maria Gestora',
        }),
      ).toThrow('Invalid email');

      expect(() =>
        Supplier.createNew({
          companyName: 'Fornecedor XPTO',
          cnpj: '11222333000181',
          email: 'contato@fornecedor.com',
          phone: '12345',
          website: 'fornecedor.com',
          accountManager: 'Maria Gestora',
        }),
      ).toThrow('Phone must have 10 or 11 digits');

      expect(() =>
        Supplier.createNew({
          companyName: 'Fornecedor XPTO',
          cnpj: '11222333000181',
          email: 'contato@fornecedor.com',
          phone: '11999998888',
          website: 'url_invalida',
          accountManager: 'Maria Gestora',
        }),
      ).toThrow('Invalid website');
    });
  });

  describe('rehydrate', () => {
    it('should rehydrate correctly', () => {
      const now = new Date();
      const entity = Supplier.rehydrate({
        id: 's1s1s1s1-0000-4000-8000-000000000000',
        companyName: 'Fornecedor XPTO',
        cnpj: '11222333000181',
        email: 'contato@fornecedor.com',
        website: 'https://fornecedor.com',
        phone: '11999998888',
        accountManager: 'Maria Gestora',
        addresses: [makeAddress()],
        supplierPaymentTerms: [{ paymentTermId: 'p1p1p1p1-0000-4000-8000-000000000000' }],
        createdAt: now,
        updatedAt: now,
      });

      expect(entity.id).toBe('s1s1s1s1-0000-4000-8000-000000000000');
      expect(entity.addresses).toHaveLength(1);
      expect(entity.supplierPaymentTerms).toHaveLength(1);
    });
  });

  describe('update', () => {
    it('should update allowed fields', () => {
      const now = new Date();
      const entity = Supplier.rehydrate({
        id: 's1s1s1s1-0000-4000-8000-000000000000',
        companyName: 'Fornecedor XPTO',
        cnpj: '11222333000181',
        email: 'contato@fornecedor.com',
        website: 'https://fornecedor.com',
        phone: '11999998888',
        accountManager: 'Maria Gestora',
        addresses: [makeAddress()],
        supplierPaymentTerms: [],
        createdAt: now,
        updatedAt: now,
      });

      entity.update({
        companyName: 'Fornecedor Novo',
        email: 'novo@fornecedor.com',
        website: 'novo.com',
        phone: '1133334444',
        accountManager: 'Joao',
      });

      expect(entity.companyName).toBe('Fornecedor Novo');
      expect(entity.email.getValue()).toBe('novo@fornecedor.com');
      expect(entity.website?.getValue()).toBe('https://novo.com');
      expect(entity.phone.getValue()).toBe('1133334444');
      expect(entity.accountManager).toBe('Joao');
    });
  });
});
