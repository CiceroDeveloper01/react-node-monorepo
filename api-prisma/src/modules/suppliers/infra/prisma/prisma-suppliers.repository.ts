import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import { Address } from '../../../customers/domain/entities/address.entity';
import { Supplier } from '../../domain/entities/supplier.entity';
import {
  CreateSupplierData,
  SupplierPagedQuery,
  SupplierRepositoryPort,
  UpdateSupplierData,
} from '../../application/ports/supplier-repository.port';

type SupplierRow = {
  id: string;
  companyName: string;
  cnpj: string;
  email: string;
  website: string | null;
  phone: string;
  accountManager: string;
  createdAt: Date;
  updatedAt: Date;
};

type AddressRow = {
  id: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string | null;
  district: string;
  city: string;
  state: string;
  origin: 'CUSTOMER' | 'SUPPLIER';
  personId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class PrismaSuppliersRepository implements SupplierRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  private toAddressEntity(row: AddressRow): Address {
    return Address.rehydrate({
      id: row.id,
      zipCode: row.zipCode,
      street: row.street,
      number: row.number,
      complement: row.complement,
      district: row.district,
      city: row.city,
      state: row.state,
      origin: row.origin,
      personId: row.personId,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private toEntity(
    supplier: SupplierRow,
    addresses: AddressRow[],
    supplierPaymentTerms: { paymentTermId: string }[],
  ): Supplier {
    return Supplier.rehydrate({
      id: supplier.id,
      companyName: supplier.companyName,
      cnpj: supplier.cnpj,
      email: supplier.email,
      website: supplier.website,
      phone: supplier.phone,
      accountManager: supplier.accountManager,
      addresses: addresses.map((a) => this.toAddressEntity(a)),
      supplierPaymentTerms,
      createdAt: supplier.createdAt,
      updatedAt: supplier.updatedAt,
    });
  }

  async create(data: CreateSupplierData): Promise<Supplier> {
    const result = await this.prisma.$transaction(async (tx) => {
      const supplier = await tx.supplier.create({
        data: {
          companyName: data.companyName,
          cnpj: data.cnpj,
          email: data.email,
          website: data.website,
          phone: data.phone,
          accountManager: data.accountManager,
        },
      });

      if (data.addresses?.length) {
        await tx.address.createMany({
          data: data.addresses.map((address) => ({
            zipCode: address.zipCode,
            street: address.street,
            number: address.number,
            complement: address.complement,
            district: address.district,
            city: address.city,
            state: address.state,
            origin: 'SUPPLIER',
            personId: supplier.id,
          })),
        });
      }

      if (data.supplierPaymentTerms?.length) {
        await tx.supplierPaymentTerm.createMany({
          data: data.supplierPaymentTerms.map((item) => ({
            supplierId: supplier.id,
            paymentTermId: item.paymentTermId,
          })),
        });
      }

      const addresses = await tx.address.findMany({
        where: { origin: 'SUPPLIER', personId: supplier.id },
      });

      const supplierPaymentTerms = await tx.supplierPaymentTerm.findMany({
        where: { supplierId: supplier.id },
        select: { paymentTermId: true },
      });

      return {
        supplier,
        addresses,
        supplierPaymentTerms,
      };
    });

    return this.toEntity(
      result.supplier as SupplierRow,
      result.addresses as AddressRow[],
      result.supplierPaymentTerms,
    );
  }

  async findById(id: string): Promise<Supplier | null> {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) return null;

    const [addresses, supplierPaymentTerms] = await Promise.all([
      this.prisma.address.findMany({ where: { origin: 'SUPPLIER', personId: id } }),
      this.prisma.supplierPaymentTerm.findMany({
        where: { supplierId: id },
        select: { paymentTermId: true },
      }),
    ]);

    return this.toEntity(supplier as SupplierRow, addresses as AddressRow[], supplierPaymentTerms);
  }

  async findByCnpj(cnpj: string): Promise<Supplier | null> {
    const supplier = await this.prisma.supplier.findUnique({ where: { cnpj } });
    if (!supplier) return null;

    const [addresses, supplierPaymentTerms] = await Promise.all([
      this.prisma.address.findMany({ where: { origin: 'SUPPLIER', personId: supplier.id } }),
      this.prisma.supplierPaymentTerm.findMany({
        where: { supplierId: supplier.id },
        select: { paymentTermId: true },
      }),
    ]);

    return this.toEntity(supplier as SupplierRow, addresses as AddressRow[], supplierPaymentTerms);
  }

  async update(id: string, data: UpdateSupplierData): Promise<Supplier> {
    const result = await this.prisma.$transaction(async (tx) => {
      const supplier = await tx.supplier.update({
        where: { id },
        data: {
          ...(data.companyName !== undefined ? { companyName: data.companyName } : {}),
          ...(data.cnpj !== undefined ? { cnpj: data.cnpj } : {}),
          ...(data.email !== undefined ? { email: data.email } : {}),
          ...(data.website !== undefined ? { website: data.website } : {}),
          ...(data.phone !== undefined ? { phone: data.phone } : {}),
          ...(data.accountManager !== undefined ? { accountManager: data.accountManager } : {}),
        },
      });

      if (data.addresses) {
        await tx.address.deleteMany({ where: { origin: 'SUPPLIER', personId: id } });

        if (data.addresses.length) {
          await tx.address.createMany({
            data: data.addresses.map((address) => ({
              zipCode: address.zipCode,
              street: address.street,
              number: address.number,
              complement: address.complement,
              district: address.district,
              city: address.city,
              state: address.state,
              origin: 'SUPPLIER',
              personId: id,
            })),
          });
        }
      }

      if (data.supplierPaymentTerms) {
        await tx.supplierPaymentTerm.deleteMany({ where: { supplierId: id } });

        if (data.supplierPaymentTerms.length) {
          await tx.supplierPaymentTerm.createMany({
            data: data.supplierPaymentTerms.map((item) => ({
              supplierId: id,
              paymentTermId: item.paymentTermId,
            })),
          });
        }
      }

      const addresses = await tx.address.findMany({
        where: { origin: 'SUPPLIER', personId: id },
      });
      const supplierPaymentTerms = await tx.supplierPaymentTerm.findMany({
        where: { supplierId: id },
        select: { paymentTermId: true },
      });

      return {
        supplier,
        addresses,
        supplierPaymentTerms,
      };
    });

    return this.toEntity(
      result.supplier as SupplierRow,
      result.addresses as AddressRow[],
      result.supplierPaymentTerms,
    );
  }

  async delete(id: string): Promise<Supplier> {
    const found = await this.findById(id);
    if (!found) {
      throw new Error('Supplier not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.address.deleteMany({ where: { origin: 'SUPPLIER', personId: id } });
      await tx.supplierPaymentTerm.deleteMany({ where: { supplierId: id } });
      await tx.supplier.delete({ where: { id } });
    });

    return found;
  }

  async findAll(query: SupplierPagedQuery): Promise<PagedResponseDto<Supplier>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { companyName: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
            { cnpj: { contains: search } },
          ],
        }
      : undefined;

    const allowedSortBy: Record<string, true> = {
      companyName: true,
      email: true,
      cnpj: true,
      createdAt: true,
      updatedAt: true,
    };

    const sortBy = query.sortBy && allowedSortBy[query.sortBy] ? query.sortBy : 'companyName';
    const sortDir = query.sortDir === 'desc' ? 'desc' : 'asc';

    const [total, rows] = await Promise.all([
      this.prisma.supplier.count({ where }),
      this.prisma.supplier.findMany({
        where,
        orderBy: { [sortBy]: sortDir } as any,
        skip,
        take: limit,
      }),
    ]);

    const supplierIds = rows.map((s) => s.id);
    const [addresses, links] = await Promise.all([
      this.prisma.address.findMany({
        where: { origin: 'SUPPLIER', personId: { in: supplierIds } },
      }),
      this.prisma.supplierPaymentTerm.findMany({
        where: { supplierId: { in: supplierIds } },
        select: { supplierId: true, paymentTermId: true },
      }),
    ]);

    const bySupplierAddresses = new Map<string, AddressRow[]>();
    for (const address of addresses as AddressRow[]) {
      const personId = address.personId ?? '';
      const arr = bySupplierAddresses.get(personId) ?? [];
      arr.push(address);
      bySupplierAddresses.set(personId, arr);
    }

    const bySupplierLinks = new Map<string, { paymentTermId: string }[]>();
    for (const link of links) {
      const arr = bySupplierLinks.get(link.supplierId) ?? [];
      arr.push({ paymentTermId: link.paymentTermId });
      bySupplierLinks.set(link.supplierId, arr);
    }

    const data = rows.map((supplier) =>
      this.toEntity(
        supplier as SupplierRow,
        bySupplierAddresses.get(supplier.id) ?? [],
        bySupplierLinks.get(supplier.id) ?? [],
      ),
    );

    return new PagedResponseDto<Supplier>({
      data,
      meta: new PageMetaDto({ page, limit, total }),
    });
  }
}
