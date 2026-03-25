import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ViaCepServicePort } from '../../../../shared/contracts/via-cep-service.port';
import { buildQueryCacheKey } from '../../../../shared/cache/cache-key.factory';
import { getCacheTtlSeconds } from '../../../../shared/cache/cache.config';
import { SUPPLIERS_LIST_CACHE_PREFIX } from '../../../../shared/cache/cache.constants';
import { invalidateSuppliersCaches } from '../../../../shared/cache/cache.utils';
import type { CacheServicePort } from '../../../../shared/cache/cache-service.port';
import { Cnpj } from '../../../../shared/kernel/value-objects/cnpj.vo';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { Address } from '../../../customers/domain/entities/address.entity';
import type { PaymentTermServicePort } from '../../../payment-terms/application/ports/payment-term-service.port';
import { Supplier } from '../../domain/entities/supplier.entity';
import { CreateSupplierDto } from '../dto/create-supplier.dto';
import { SupplierAddressOutputDto } from '../dto/supplier-address-output.dto';
import { SupplierOutputDto } from '../dto/supplier-output.dto';
import { SupplierQueryDto } from '../dto/supplier-query.dto';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';
import type {
  SupplierAddressData,
  SupplierPagedQuery,
  SupplierRepositoryPort,
} from '../ports/supplier-repository.port';
import type { SupplierServicePort } from '../ports/supplier-service.port';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

@Injectable()
export class SuppliersService implements SupplierServicePort {
  constructor(
    @Inject(TOKENS.SUPPLIERS_REPOSITORY)
    private readonly repo: SupplierRepositoryPort,
    @Inject(TOKENS.VIA_CEP_SERVICE)
    private readonly viaCepService: ViaCepServicePort,
    @Inject(TOKENS.PAYMENT_TERMS_SERVICE)
    private readonly paymentTermsService: PaymentTermServicePort,
    @Inject(TOKENS.CACHE_SERVICE)
    private readonly cacheService: CacheServicePort,
  ) {}

  private toAddressOutput(entity: Address): SupplierAddressOutputDto {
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

  private toOutput(entity: Supplier): SupplierOutputDto {
    return {
      id: entity.id,
      companyName: entity.companyName,
      cnpj: entity.cnpj.getValue(),
      email: entity.email.getValue(),
      website: entity.website?.getValue(),
      phone: entity.phone.getValue(),
      accountManager: entity.accountManager,
      addresses: entity.addresses.map((a) => this.toAddressOutput(a)),
      supplierPaymentTerms: entity.supplierPaymentTerms,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private async validateAddressWithViaCep(address: SupplierAddressData): Promise<void> {
    const viaCep = await this.viaCepService.lookup(address.zipCode);
    if (!viaCep) {
      throw new BadRequestException('ZipCode not found on ViaCEP');
    }

    const streetMatches = normalizeText(viaCep.street) === normalizeText(address.street);
    const districtMatches = normalizeText(viaCep.district) === normalizeText(address.district);
    const cityMatches = normalizeText(viaCep.city) === normalizeText(address.city);

    const stateNormalized = normalizeText(address.state);
    const viaCepStateNormalized = normalizeText(viaCep.state);
    const stateMatches =
      stateNormalized === viaCepStateNormalized ||
      stateNormalized === viaCepStateNormalized.slice(0, 2);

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
  }): SupplierAddressData {
    return {
      ...Address.createNew({ ...address, origin: 'SUPPLIER' }),
      origin: 'SUPPLIER',
    };
  }

  private async validatePaymentTerms(
    supplierPaymentTerms?: { paymentTermId: string }[],
  ): Promise<void> {
    if (!supplierPaymentTerms?.length) return;

    for (const item of supplierPaymentTerms) {
      const exists = await this.paymentTermsService.exists(item.paymentTermId);
      if (!exists) {
        throw new BadRequestException(`PaymentTerm ${item.paymentTermId} not found`);
      }
    }
  }

  async create(dto: CreateSupplierDto): Promise<SupplierOutputDto> {
    let normalizedCnpj: string;
    let draft: ReturnType<typeof Supplier.createNew>;
    try {
      normalizedCnpj = Cnpj.create(dto.cnpj).getValue();
      draft = Supplier.createNew({
        companyName: dto.companyName,
        cnpj: normalizedCnpj,
        email: dto.email,
        website: dto.website,
        phone: dto.phone,
        accountManager: dto.accountManager,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Invalid CNPJ') {
        throw new BadRequestException('Supplier CNPJ is invalid');
      }
      throw error;
    }

    const existing = await this.repo.findByCnpj(normalizedCnpj);
    if (existing) throw new BadRequestException('Supplier CNPJ already exists');

    let addresses: SupplierAddressData[] | undefined;
    if (dto.addresses?.length) {
      addresses = dto.addresses.map((a) => this.normalizeAddressInput(a));
      for (const address of addresses) {
        await this.validateAddressWithViaCep(address);
      }
    }

    await this.validatePaymentTerms(dto.supplierPaymentTerms);

    const created = await this.repo.create({
      companyName: draft.companyName,
      cnpj: normalizedCnpj,
      email: draft.email.getValue(),
      website: draft.website?.getValue(),
      phone: draft.phone.getValue(),
      accountManager: draft.accountManager,
      addresses,
      supplierPaymentTerms: dto.supplierPaymentTerms,
    });

    await invalidateSuppliersCaches(this.cacheService);
    return this.toOutput(created);
  }

  async findAll(query: SupplierQueryDto): Promise<PagedResponseDto<SupplierOutputDto>> {
    const allowedSortBy: NonNullable<SupplierPagedQuery['sortBy']>[] = [
      'companyName',
      'email',
      'cnpj',
      'createdAt',
      'updatedAt',
    ];

    const normalizedSortBy = allowedSortBy.includes(
      query.sortBy as NonNullable<SupplierPagedQuery['sortBy']>,
    )
      ? (query.sortBy as NonNullable<SupplierPagedQuery['sortBy']>)
      : undefined;

    const pagedQuery = {
      page: query.page,
      limit: query.limit,
      search: query.search,
      sortBy: normalizedSortBy,
      sortDir: query.sortDir,
    };

    const cacheKey = buildQueryCacheKey(SUPPLIERS_LIST_CACHE_PREFIX, pagedQuery);
    const cached = await this.cacheService.get<PagedResponseDto<SupplierOutputDto>>(cacheKey);
    if (cached) {
      return cached;
    }

    const paged = await this.repo.findAll(pagedQuery);

    const response = new PagedResponseDto<SupplierOutputDto>({
      data: paged.data.map((supplier) => this.toOutput(supplier)),
      meta: paged.meta,
    });

    await this.cacheService.set(cacheKey, response, getCacheTtlSeconds());
    return response;
  }

  async findOne(id: string): Promise<SupplierOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException('Supplier not found');
    return this.toOutput(found);
  }

  async update(id: string, dto: UpdateSupplierDto): Promise<SupplierOutputDto> {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('Supplier not found');

    if (dto.cnpj !== undefined) {
      let normalizedCnpj: string;
      try {
        normalizedCnpj = Cnpj.create(dto.cnpj).getValue();
      } catch {
        throw new BadRequestException('Supplier CNPJ is invalid');
      }

      const supplierWithSameCnpj = await this.repo.findByCnpj(normalizedCnpj);
      if (supplierWithSameCnpj && supplierWithSameCnpj.id !== id) {
        throw new BadRequestException('Supplier CNPJ already exists');
      }
    }

    try {
      existing.update({
        companyName: dto.companyName,
        cnpj: dto.cnpj,
        email: dto.email,
        website: dto.website,
        phone: dto.phone,
        accountManager: dto.accountManager,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Invalid CNPJ') {
        throw new BadRequestException('Supplier CNPJ is invalid');
      }
      throw error;
    }

    let addresses: SupplierAddressData[] | undefined;
    if (dto.addresses) {
      addresses = dto.addresses.map((a) => {
        if (!a.zipCode || !a.street || !a.number || !a.district || !a.city || !a.state) {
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

    await this.validatePaymentTerms(dto.supplierPaymentTerms);

    const updated = await this.repo.update(id, {
      companyName: existing.companyName,
      cnpj: existing.cnpj.getValue(),
      email: existing.email.getValue(),
      website: existing.website?.getValue(),
      phone: existing.phone.getValue(),
      accountManager: existing.accountManager,
      ...(addresses ? { addresses } : {}),
      ...(dto.supplierPaymentTerms ? { supplierPaymentTerms: dto.supplierPaymentTerms } : {}),
    });

    await invalidateSuppliersCaches(this.cacheService);
    return this.toOutput(updated);
  }

  async remove(id: string): Promise<SupplierOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException('Supplier not found');

    const removed = await this.repo.delete(id);
    await invalidateSuppliersCaches(this.cacheService);
    return this.toOutput(removed);
  }
}
