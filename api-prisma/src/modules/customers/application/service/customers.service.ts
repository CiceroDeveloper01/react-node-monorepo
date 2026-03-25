import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { buildQueryCacheKey } from '../../../../shared/cache/cache-key.factory';
import { getCacheTtlSeconds } from '../../../../shared/cache/cache.config';
import { CUSTOMERS_LIST_CACHE_PREFIX } from '../../../../shared/cache/cache.constants';
import { invalidateCustomersCaches } from '../../../../shared/cache/cache.utils';
import type { CacheServicePort } from '../../../../shared/cache/cache-service.port';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import type { ViaCepServicePort } from '../../../../shared/contracts/via-cep-service.port';
import { Cpf } from '../../../../shared/kernel/value-objects/cpf.vo';
import { Traceable } from '../../../../../observability';
import { Address } from '../../domain/entities/address.entity';
import { Customer } from '../../domain/entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { CustomerAddressOutputDto } from '../dto/customer-address-output.dto';
import { CustomerOutputDto } from '../dto/customer-output.dto';
import { CustomerQueryDto } from '../dto/customer-query.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import {
  AddressData,
  CustomerPagedQuery,
} from '../ports/customer-repository.port';
import type { CustomerRepositoryPort } from '../ports/customer-repository.port';
import { CustomerServicePort } from '../ports/customer-service.port';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

@Injectable()
@Traceable({ include: ['create', 'findAll', 'findOne', 'update', 'remove'] })
export class CustomersService implements CustomerServicePort {
  constructor(
    @Inject(TOKENS.CUSTOMERS_REPOSITORY)
    private readonly repo: CustomerRepositoryPort,
    @Inject(TOKENS.VIA_CEP_SERVICE)
    private readonly viaCepService: ViaCepServicePort,
    @Inject(TOKENS.CACHE_SERVICE)
    private readonly cacheService: CacheServicePort,
  ) {}

  private toAddressOutput(entity: Address): CustomerAddressOutputDto {
    return {
      id: entity.id,
      zipCode: entity.zipCode,
      street: entity.street,
      number: entity.number,
      complement: entity.complement,
      district: entity.district,
      city: entity.city,
      state: entity.state,
      origin: entity.origin,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private toOutput(entity: Customer): CustomerOutputDto {
    return {
      id: entity.id,
      name: entity.name,
      cpf: entity.cpf.getValue(),
      email: entity.email.getValue(),
      phone: entity.phone?.getValue() ?? '',
      birthDate: entity.birthDate.getValue(),
      addresses: entity.addresses.map((a) => this.toAddressOutput(a)),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private async validateAddressWithViaCep(address: AddressData): Promise<void> {
    const viaCep = await this.viaCepService.lookup(address.zipCode);
    if (!viaCep) {
      throw new BadRequestException('ZipCode not found on ViaCEP');
    }

    const streetMatches =
      normalizeText(viaCep.street) === normalizeText(address.street);
    const districtMatches =
      normalizeText(viaCep.district) === normalizeText(address.district);
    const cityMatches =
      normalizeText(viaCep.city) === normalizeText(address.city);
    const stateMatches =
      normalizeText(viaCep.state) === normalizeText(address.state);

    if (!streetMatches || !districtMatches || !cityMatches || !stateMatches) {
      throw new BadRequestException(
        'Address does not match ViaCEP data (street/state/district/city)',
      );
    }
  }

  private normalizeAddressInput(address: {
    zipCode: string;
    street: string;
    number: string;
    complement?: string;
    district: string;
    city: string;
    state: string;
  }): AddressData {
    return Address.createNew({
      ...address,
      origin: 'CUSTOMER',
    });
  }

  async create(dto: CreateCustomerDto): Promise<CustomerOutputDto> {
    const birthDate = new Date(dto.birthDate);
    let normalizedCpf: string;
    let draft: ReturnType<typeof Customer.createNew>;
    try {
      normalizedCpf = Cpf.create(dto.cpf).getValue();
      draft = Customer.createNew({
        name: dto.name,
        cpf: normalizedCpf,
        email: dto.email,
        phone: dto.phone,
        birthDate,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Invalid CPF') {
        throw new BadRequestException('Customer CPF is invalid');
      }
      throw error;
    }

    const existing = await this.repo.findByEmail(draft.email.getValue());
    if (existing) {
      throw new BadRequestException('Customer email already exists');
    }
    const customerWithSameCpf = await this.repo.findByCpf(normalizedCpf);
    if (customerWithSameCpf) {
      throw new BadRequestException('Customer CPF already exists');
    }

    const addresses = dto.addresses.map((a) => this.normalizeAddressInput(a));
    for (const address of addresses) {
      await this.validateAddressWithViaCep(address);
    }

    const created = await this.repo.create({
      name: draft.name,
      cpf: normalizedCpf,
      email: draft.email.getValue(),
      phone: draft.phone?.getValue(),
      birthDate: draft.birthDate.getValue(),
      addresses,
    });
    await invalidateCustomersCaches(this.cacheService);
    return this.toOutput(created);
  }

  async findAll(
    query: CustomerQueryDto,
  ): Promise<PagedResponseDto<CustomerOutputDto>> {
    const allowedSortBy: NonNullable<CustomerPagedQuery['sortBy']>[] = [
      'name',
      'email',
      'birthDate',
      'createdAt',
      'updatedAt',
    ];

    const normalizedSortBy = allowedSortBy.includes(
      query.sortBy as NonNullable<CustomerPagedQuery['sortBy']>,
    )
      ? (query.sortBy as NonNullable<CustomerPagedQuery['sortBy']>)
      : undefined;

    const pagedQuery = {
      page: query.page,
      limit: query.limit,
      search: query.search,
      sortBy: normalizedSortBy,
      sortDir: query.sortDir,
    };

    const cacheKey = buildQueryCacheKey(
      CUSTOMERS_LIST_CACHE_PREFIX,
      pagedQuery,
    );
    const cached =
      await this.cacheService.get<PagedResponseDto<CustomerOutputDto>>(
        cacheKey,
      );
    if (cached) {
      return cached;
    }

    const paged = await this.repo.findAll(pagedQuery);

    const response = new PagedResponseDto<CustomerOutputDto>({
      data: paged.data.map((c) => this.toOutput(c)),
      meta: paged.meta,
    });

    await this.cacheService.set(cacheKey, response, getCacheTtlSeconds());
    return response;
  }

  async findOne(id: string): Promise<CustomerOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) {
      throw new NotFoundException('Customer not found');
    }

    return this.toOutput(found);
  }

  async update(id: string, dto: UpdateCustomerDto): Promise<CustomerOutputDto> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundException('Customer not found');
    }

    const birthDate = dto.birthDate ? new Date(dto.birthDate) : undefined;
    if (dto.cpf !== undefined) {
      let normalizedCpf: string;
      try {
        normalizedCpf = Cpf.create(dto.cpf).getValue();
      } catch {
        throw new BadRequestException('Customer CPF is invalid');
      }

      const customerWithSameCpf = await this.repo.findByCpf(normalizedCpf);
      if (customerWithSameCpf && customerWithSameCpf.id !== id) {
        throw new BadRequestException('Customer CPF already exists');
      }
    }

    try {
      existing.update({
        name: dto.name,
        cpf: dto.cpf,
        email: dto.email,
        phone: dto.phone,
        birthDate,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Invalid CPF') {
        throw new BadRequestException('Customer CPF is invalid');
      }
      throw error;
    }

    const customerWithSameEmail = await this.repo.findByEmail(
      existing.email.getValue(),
    );
    if (customerWithSameEmail && customerWithSameEmail.id !== id) {
      throw new BadRequestException('Customer email already exists');
    }

    let addresses: AddressData[] | undefined;
    if (dto.addresses) {
      addresses = dto.addresses.map((a) => {
        if (
          !a.zipCode ||
          !a.street ||
          !a.number ||
          !a.district ||
          !a.city ||
          !a.state
        ) {
          throw new BadRequestException(
            'When updating addresses, zipCode/street/number/district/city/state are required',
          );
        }

        return this.normalizeAddressInput({
          zipCode: a.zipCode,
          street: a.street,
          number: a.number,
          complement: a.complement,
          district: a.district,
          city: a.city,
          state: a.state,
        });
      });

      for (const address of addresses) {
        await this.validateAddressWithViaCep(address);
      }
    }

    const updated = await this.repo.update(id, {
      name: existing.name,
      cpf: existing.cpf.getValue(),
      email: existing.email.getValue(),
      phone: existing.phone?.getValue(),
      birthDate: existing.birthDate.getValue(),
      ...(addresses ? { addresses } : {}),
    });

    await invalidateCustomersCaches(this.cacheService);
    return this.toOutput(updated);
  }

  async remove(id: string): Promise<CustomerOutputDto> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundException('Customer not found');
    }

    const removed = await this.repo.delete(id);
    await invalidateCustomersCaches(this.cacheService);
    return this.toOutput(removed);
  }
}
