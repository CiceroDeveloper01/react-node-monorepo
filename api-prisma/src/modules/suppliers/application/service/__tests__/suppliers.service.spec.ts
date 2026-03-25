import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { CacheServicePort } from '../../../../../shared/cache/cache-service.port';
import type { ViaCepServicePort } from '../../../../../shared/contracts/via-cep-service.port';
import type { PaymentTermServicePort } from '../../../../payment-terms/application/ports/payment-term-service.port';
import type { SupplierRepositoryPort } from '../../ports/supplier-repository.port';
import { Address } from '../../../../customers/domain/entities/address.entity';
import { Supplier } from '../../../domain/entities/supplier.entity';
import { SuppliersService } from '../suppliers.service';

function makeAddress(personId = 's1s1s1s1-0000-4000-8000-000000000000') {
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
    personId,
    createdAt: now,
    updatedAt: now,
  });
}

function makeSupplier(overrides?: Partial<{ id: string; cnpj: string; companyName: string }>) {
  const now = new Date();
  const id = overrides?.id ?? 's1s1s1s1-0000-4000-8000-000000000000';

  return Supplier.rehydrate({
    id,
    companyName: overrides?.companyName ?? 'Fornecedor XPTO',
    cnpj: overrides?.cnpj ?? '11222333000181',
    email: 'contato@fornecedor.com',
    website: 'https://fornecedor.com',
    phone: '11999998888',
    accountManager: 'Maria Gestora',
    addresses: [makeAddress(id)],
    supplierPaymentTerms: [{ paymentTermId: '11111111-1111-4111-8111-111111111111' }],
    createdAt: now,
    updatedAt: now,
  });
}

describe('SuppliersService', () => {
  let repo: jest.Mocked<SupplierRepositoryPort>;
  let viaCepService: jest.Mocked<ViaCepServicePort>;
  let paymentTermsService: jest.Mocked<PaymentTermServicePort>;
  let cacheService: jest.Mocked<CacheServicePort>;
  let service: SuppliersService;

  beforeEach(() => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByCnpj: jest.fn(),
    } as any;

    viaCepService = { lookup: jest.fn(), searchByAddress: jest.fn() };
    paymentTermsService = { exists: jest.fn() };
    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delMany: jest.fn(),
      delByPrefix: jest.fn(),
      increment: jest.fn(),
    };

    service = new SuppliersService(repo, viaCepService, paymentTermsService, cacheService);
  });

  it('should create supplier without addresses and without paymentTerms', async () => {
    repo.findByCnpj.mockResolvedValue(null);
    repo.create.mockResolvedValue(makeSupplier({ companyName: 'Fornecedor A' }));

    const out = await service.create({
      companyName: 'Fornecedor A',
      cnpj: '11222333000181',
      email: 'contato@fornecedor.com',
      phone: '11999998888',
      accountManager: 'Maria Gestora',
    });

    expect(repo.create).toHaveBeenCalledTimes(1);
    expect(viaCepService.lookup).not.toHaveBeenCalled();
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('suppliers:list:');
    expect(out.companyName).toBe('Fornecedor A');
  });

  it('should create supplier with valid addresses', async () => {
    repo.findByCnpj.mockResolvedValue(null);
    viaCepService.lookup.mockResolvedValue({
      zipCode: '01001-000',
      street: 'Praca da Se',
      district: 'Se',
      city: 'Sao Paulo',
      state: 'SP',
    });
    paymentTermsService.exists.mockResolvedValue(true);
    repo.create.mockResolvedValue(makeSupplier());

    const out = await service.create({
      companyName: 'Fornecedor XPTO',
      cnpj: '11222333000181',
      email: 'contato@fornecedor.com',
      phone: '11999998888',
      accountManager: 'Maria Gestora',
      addresses: [
        {
          zipCode: '01001000',
          street: 'Praca da Se',
          number: '100',
          district: 'Se',
          city: 'Sao Paulo',
          state: 'SP',
        },
      ],
      supplierPaymentTerms: [{ paymentTermId: '11111111-1111-4111-8111-111111111111' }],
    });

    expect(viaCepService.lookup).toHaveBeenCalledWith('01001000');
    expect(paymentTermsService.exists).toHaveBeenCalledWith(
      '11111111-1111-4111-8111-111111111111',
    );
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('suppliers:list:');
    expect(out.addresses).toHaveLength(1);
  });

  it('should throw when cnpj already exists', async () => {
    repo.findByCnpj.mockResolvedValue(makeSupplier());

    await expect(
      service.create({
        companyName: 'Fornecedor XPTO',
        cnpj: '11222333000181',
        email: 'contato@fornecedor.com',
        phone: '11999998888',
        accountManager: 'Maria Gestora',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should throw when cnpj is invalid', async () => {
    await expect(
      service.create({
        companyName: 'Fornecedor XPTO',
        cnpj: '11222333000182',
        email: 'contato@fornecedor.com',
        phone: '11999998888',
        accountManager: 'Maria Gestora',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('should throw when viaCep diverges', async () => {
    repo.findByCnpj.mockResolvedValue(null);
    viaCepService.lookup.mockResolvedValue({
      zipCode: '01001-000',
      street: 'Outra Rua',
      district: 'Se',
      city: 'Sao Paulo',
      state: 'SP',
    });

    await expect(
      service.create({
        companyName: 'Fornecedor XPTO',
        cnpj: '11222333000181',
        email: 'contato@fornecedor.com',
        phone: '11999998888',
        accountManager: 'Maria Gestora',
        addresses: [
          {
            zipCode: '01001000',
            street: 'Praca da Se',
            number: '100',
            district: 'Se',
            city: 'Sao Paulo',
            state: 'SP',
          },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('should throw when paymentTerm is invalid', async () => {
    repo.findByCnpj.mockResolvedValue(null);
    paymentTermsService.exists.mockResolvedValue(false);

    await expect(
      service.create({
        companyName: 'Fornecedor XPTO',
        cnpj: '11222333000181',
        email: 'contato@fornecedor.com',
        phone: '11999998888',
        accountManager: 'Maria Gestora',
        supplierPaymentTerms: [{ paymentTermId: '11111111-1111-4111-8111-111111111111' }],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should update supplier', async () => {
    const existing = makeSupplier();
    repo.findById.mockResolvedValue(existing);
    viaCepService.lookup.mockResolvedValue({
      zipCode: '01001-000',
      street: 'Praca da Se',
      district: 'Se',
      city: 'Sao Paulo',
      state: 'SP',
    });
    paymentTermsService.exists.mockResolvedValue(true);
    repo.update.mockResolvedValue(makeSupplier({ companyName: 'Fornecedor Atualizado' }));

    const out = await service.update(existing.id, {
      companyName: 'Fornecedor Atualizado',
      addresses: [
        {
          zipCode: '01001000',
          street: 'Praca da Se',
          number: '200',
          district: 'Se',
          city: 'Sao Paulo',
          state: 'SP',
        },
      ],
      supplierPaymentTerms: [{ paymentTermId: '11111111-1111-4111-8111-111111111111' }],
    });

    expect(repo.update).toHaveBeenCalledWith(existing.id, expect.any(Object));
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('suppliers:list:');
    expect(out.companyName).toBe('Fornecedor Atualizado');
  });

  it('should update supplier with new cnpj', async () => {
    const existing = makeSupplier();
    repo.findById.mockResolvedValue(existing);
    repo.findByCnpj.mockResolvedValue(null);
    repo.update.mockResolvedValue(
      makeSupplier({ cnpj: '04252011000110' }),
    );

    const out = await service.update(existing.id, {
      cnpj: '04.252.011/0001-10',
    });

    expect(repo.findByCnpj).toHaveBeenCalledWith('04252011000110');
    expect(out.cnpj).toBe('04252011000110');
  });

  it('should throw on update when cnpj belongs to another supplier', async () => {
    const existing = makeSupplier();
    repo.findById.mockResolvedValue(existing);
    repo.findByCnpj.mockResolvedValue(
      makeSupplier({ id: 's2s2s2s2-0000-4000-8000-000000000000' }),
    );

    await expect(
      service.update(existing.id, { cnpj: '11.222.333/0001-81' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should delete supplier', async () => {
    const existing = makeSupplier();
    repo.findById.mockResolvedValue(existing);
    repo.delete.mockResolvedValue(existing);

    const out = await service.remove(existing.id);

    expect(repo.delete).toHaveBeenCalledWith(existing.id);
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('suppliers:list:');
    expect(out.id).toBe(existing.id);
  });

  it('should throw not found on update', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.update('x', { companyName: 'Novo' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('should list paged suppliers from cache when available', async () => {
    const cached = {
      data: [{ id: '1', companyName: 'Fornecedor XPTO', email: 'contato@fornecedor.com' }],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    } as any;
    cacheService.get.mockResolvedValue(cached);

    const out = await service.findAll({
      page: 1,
      limit: 10,
      search: 'tech',
      sortBy: 'companyName',
      sortDir: 'asc',
    } as any);

    expect(cacheService.get).toHaveBeenCalledWith(
      'suppliers:list:limit=10:page=1:search=tech:sortBy=companyName:sortDir=asc',
    );
    expect(repo.findAll).not.toHaveBeenCalled();
    expect(out).toEqual(cached);
  });

  it('should fetch and cache paged suppliers when cache misses', async () => {
    cacheService.get.mockResolvedValue(null);
    repo.findAll.mockResolvedValue({
      data: [makeSupplier()],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    } as any);

    const out = await service.findAll({ page: 1, limit: 10 } as any);

    expect(cacheService.get).toHaveBeenCalledWith('suppliers:list:limit=10:page=1');
    expect(cacheService.set).toHaveBeenCalledWith(
      'suppliers:list:limit=10:page=1',
      out,
      expect.any(Number),
    );
  });
});
