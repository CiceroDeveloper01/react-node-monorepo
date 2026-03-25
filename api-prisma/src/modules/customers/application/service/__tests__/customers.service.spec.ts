import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { CacheServicePort } from '../../../../../shared/cache/cache-service.port';
import { PagedResponseDto } from '../../../../../shared/pagination/paged-response.dto';
import type { ViaCepServicePort } from '../../../../../shared/contracts/via-cep-service.port';
import type { CustomerRepositoryPort } from '../../ports/customer-repository.port';
import { Address } from '../../../domain/entities/address.entity';
import { Customer } from '../../../domain/entities/customer.entity';
import { CustomersService } from '../customers.service';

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

function buildAddressInput(overrides?: Partial<{
  zipCode: string;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  complement?: string;
}>) {
  return {
    zipCode: '01001000',
    street: 'Praca da Se',
    number: '100',
    district: 'Se',
    city: 'Sao Paulo',
    state: 'Sao Paulo',
    ...overrides,
  };
}

function makeCustomer(overrides?: Partial<{ id: string; email: string; name: string }>) {
  const now = new Date();
  return Customer.rehydrate({
    id: overrides?.id ?? 'c1c1c1c1-0000-4000-8000-000000000000',
    name: overrides?.name ?? 'Joao da Silva',
    cpf: '52998224725',
    email: overrides?.email ?? 'joao@email.com',
    phone: '11999998888',
    birthDate: new Date('1990-01-01'),
    addresses: [makeAddress()],
    createdAt: now,
    updatedAt: now,
  });
}

describe('CustomersService', () => {
  let repo: jest.Mocked<CustomerRepositoryPort>;
  let viaCepService: jest.Mocked<ViaCepServicePort>;
  let cacheService: jest.Mocked<CacheServicePort>;
  let service: CustomersService;

  beforeEach(() => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByEmail: jest.fn(),
      findByCpf: jest.fn(),
    } as any;

    viaCepService = {
      lookup: jest.fn(),
      searchByAddress: jest.fn(),
    };

    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delMany: jest.fn(),
      delByPrefix: jest.fn(),
      increment: jest.fn(),
    };

    service = new CustomersService(repo, viaCepService, cacheService);
  });

  it('should create customer with address using prisma transaction (repository create)', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByCpf.mockResolvedValue(null);
    viaCepService.lookup.mockResolvedValue({
      zipCode: '01001-000',
      street: 'Praca da Se',
      district: 'Se',
      city: 'Sao Paulo',
      state: 'Sao Paulo',
    });
    repo.create.mockResolvedValue(makeCustomer());

    const out = await service.create({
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
    });

    expect(repo.create).toHaveBeenCalledTimes(1);
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('customers:list:');
    expect(out.addresses).toHaveLength(1);
  });

  it('should throw when email already exists', async () => {
    repo.findByEmail.mockResolvedValue(makeCustomer());

    await expect(
      service.create({
        name: 'Joao da Silva',
        email: 'joao@email.com',
        cpf: '52998224725',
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
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should throw when zipCode is invalid on viaCep', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByCpf.mockResolvedValue(null);
    viaCepService.lookup.mockResolvedValue(null);

    await expect(
      service.create({
        name: 'Joao da Silva',
        email: 'joao@email.com',
        cpf: '52998224725',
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
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('should update customer', async () => {
    const existing = makeCustomer();
    repo.findById.mockResolvedValue(existing);
    repo.findByEmail.mockResolvedValue(existing);
    repo.findByCpf.mockResolvedValue(existing);
    viaCepService.lookup.mockResolvedValue({
      zipCode: '01001-000',
      street: 'Praca da Se',
      district: 'Se',
      city: 'Sao Paulo',
      state: 'Sao Paulo',
    });
    repo.update.mockResolvedValue(makeCustomer({ name: 'Maria' }));

    const out = await service.update(existing.id, {
      name: 'Maria',
      addresses: [
        {
          zipCode: '01001000',
          street: 'Praca da Se',
          number: '200',
          district: 'Se',
          city: 'Sao Paulo',
          state: 'Sao Paulo',
        },
      ],
    });

    expect(repo.update).toHaveBeenCalled();
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('customers:list:');
    expect(out.name).toBe('Maria');
  });

  it('should throw when cpf already exists', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByCpf.mockResolvedValue(makeCustomer());

    await expect(
      service.create({
        name: 'Joao da Silva',
        email: 'joao@email.com',
        cpf: '52998224725',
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
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should throw when cpf is invalid', async () => {
    await expect(
      service.create({
        name: 'Joao da Silva',
        email: 'joao@email.com',
        cpf: '11111111111',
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
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it.each([
    ['zipCode', { zipCode: undefined }],
    ['street', { street: undefined }],
    ['number', { number: undefined }],
    ['district', { district: undefined }],
    ['city', { city: undefined }],
    ['state', { state: undefined }],
  ])('should reject update when address has only partial %s', async (_field, override) => {
    const existing = makeCustomer();
    repo.findById.mockResolvedValue(existing);

    await expect(
      service.update(existing.id, {
        addresses: [buildAddressInput(override) as any],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(viaCepService.lookup).not.toHaveBeenCalled();
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('should throw on update when cpf belongs to another customer', async () => {
    const existing = makeCustomer();
    repo.findById.mockResolvedValue(existing);
    repo.findByEmail.mockResolvedValue(existing);
    repo.findByCpf.mockResolvedValue(
      makeCustomer({
        id: 'c2c2c2c2-0000-4000-8000-000000000000',
      }),
    );

    await expect(
      service.update(existing.id, {
        cpf: '529.982.247-25',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should delete customer', async () => {
    const existing = makeCustomer();
    repo.findById.mockResolvedValue(existing);
    repo.delete.mockResolvedValue(existing);

    const out = await service.remove(existing.id);

    expect(repo.delete).toHaveBeenCalledWith(existing.id);
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('customers:list:');
    expect(out.id).toBe(existing.id);
  });

  it('findOne should return addresses', async () => {
    repo.findById.mockResolvedValue(makeCustomer());

    const out = await service.findOne('c1c1c1c1-0000-4000-8000-000000000000');

    expect(out.addresses).toHaveLength(1);
    expect(out.addresses[0].street).toBe('Praca da Se');
  });

  it('findOne should throw not found when missing', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.findOne('x')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('findAll should map paged response', async () => {
    cacheService.get.mockResolvedValue(null);
    repo.findAll.mockResolvedValue(
      new PagedResponseDto<Customer>({
        data: [makeCustomer()],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      } as any),
    );

    const out = await service.findAll({ page: 1, limit: 10 } as any);
    expect(cacheService.get).toHaveBeenCalledWith('customers:list:limit=10:page=1');
    expect(cacheService.set).toHaveBeenCalledWith(
      'customers:list:limit=10:page=1',
      out,
      expect.any(Number),
    );
    expect(out.data).toHaveLength(1);
  });

  it('findAll should return cached response when available', async () => {
    const cached = {
      data: [{ id: '1', name: 'Joao', email: 'joao@email.com' }],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    } as any;
    cacheService.get.mockResolvedValue(cached);

    const out = await service.findAll({
      page: 1,
      limit: 10,
      search: 'joao',
      sortBy: 'name',
      sortDir: 'asc',
    } as any);

    expect(cacheService.get).toHaveBeenCalledWith(
      'customers:list:limit=10:page=1:search=joao:sortBy=name:sortDir=asc',
    );
    expect(repo.findAll).not.toHaveBeenCalled();
    expect(out).toEqual(cached);
  });
});
