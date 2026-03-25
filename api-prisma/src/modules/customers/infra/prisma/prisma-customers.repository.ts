import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma-service';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import { Traceable } from '../../../../../observability';
import { Address } from '../../domain/entities/address.entity';
import { Customer } from '../../domain/entities/customer.entity';
import {
  CreateCustomerData,
  CustomerPagedQuery,
  CustomerRepositoryPort,
  UpdateCustomerData,
} from '../../application/ports/customer-repository.port';

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone: string | null;
  birthDate: Date;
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
@Traceable({
  include: [
    'create',
    'findAll',
    'findById',
    'findByEmail',
    'findByCpf',
    'update',
    'delete',
  ],
})
export class CustomerPrismaRepository implements CustomerRepositoryPort {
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

  private toEntity(row: CustomerRow, addresses: AddressRow[]): Customer {
    return Customer.rehydrate({
      id: row.id,
      name: row.name,
      cpf: row.cpf,
      email: row.email,
      phone: row.phone,
      birthDate: row.birthDate,
      addresses: addresses.map((a) => this.toAddressEntity(a)),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async create(data: CreateCustomerData): Promise<Customer> {
    const created = await this.prisma.$transaction(async (tx) => {
      const customer = await tx.customer.create({
        data: {
          name: data.name,
          email: data.email,
          cpf: data.cpf,
          phone: data.phone,
          birthDate: data.birthDate,
        },
      });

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
            origin: 'CUSTOMER',
            personId: customer.id,
          })),
        });
      }

      const addresses = await tx.address.findMany({
        where: { origin: 'CUSTOMER', personId: customer.id },
      });

      return { customer, addresses };
    });

    return this.toEntity(
      created.customer as CustomerRow,
      created.addresses as AddressRow[],
    );
  }

  async findById(id: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) return null;

    const addresses = await this.prisma.address.findMany({
      where: { origin: 'CUSTOMER', personId: id },
    });

    return this.toEntity(customer as CustomerRow, addresses as AddressRow[]);
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findFirst({
      where: { email: email.trim().toLowerCase() },
    });
    if (!customer) return null;

    const addresses = await this.prisma.address.findMany({
      where: { origin: 'CUSTOMER', personId: customer.id },
    });

    return this.toEntity(customer as CustomerRow, addresses as AddressRow[]);
  }

  async findByCpf(cpf: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { cpf },
    });
    if (!customer) return null;

    const addresses = await this.prisma.address.findMany({
      where: { origin: 'CUSTOMER', personId: customer.id },
    });

    return this.toEntity(customer as CustomerRow, addresses as AddressRow[]);
  }

  async update(id: string, data: UpdateCustomerData): Promise<Customer> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const customer = await tx.customer.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.email !== undefined ? { email: data.email } : {}),
          ...(data.cpf !== undefined ? { cpf: data.cpf } : {}),
          ...(data.phone !== undefined ? { phone: data.phone } : {}),
          ...(data.birthDate !== undefined
            ? { birthDate: data.birthDate }
            : {}),
        },
      });

      if (data.addresses) {
        await tx.address.deleteMany({
          where: { origin: 'CUSTOMER', personId: id },
        });

        if (data.addresses.length) {
          await tx.address.createMany({
            data: data.addresses.map((address) => ({
              zipCode: address.zipCode!,
              street: address.street!,
              number: address.number!,
              complement: address.complement,
              district: address.district!,
              city: address.city!,
              state: address.state!,
              origin: 'CUSTOMER',
              personId: id,
            })),
          });
        }
      }

      const addresses = await tx.address.findMany({
        where: { origin: 'CUSTOMER', personId: id },
      });

      return { customer, addresses };
    });

    return this.toEntity(
      updated.customer as CustomerRow,
      updated.addresses as AddressRow[],
    );
  }

  async delete(id: string): Promise<Customer> {
    const found = await this.findById(id);
    if (!found) {
      throw new Error('Customer not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.address.deleteMany({
        where: { origin: 'CUSTOMER', personId: id },
      });
      await tx.customer.delete({ where: { id } });
    });

    return found;
  }

  async findAll(
    query: CustomerPagedQuery,
  ): Promise<PagedResponseDto<Customer>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
            { cpf: { contains: search } },
          ],
        }
      : undefined;

    const allowedSortBy: Record<string, true> = {
      name: true,
      email: true,
      birthDate: true,
      createdAt: true,
      updatedAt: true,
    };

    const sortBy =
      query.sortBy && allowedSortBy[query.sortBy] ? query.sortBy : 'name';
    const sortDir = query.sortDir === 'desc' ? 'desc' : 'asc';
    const orderBy: Prisma.CustomerOrderByWithRelationInput = {
      [sortBy]: sortDir,
    };

    const [total, rows] = await Promise.all([
      this.prisma.customer.count({ where }),
      this.prisma.customer.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    const customerIds = rows.map((c) => c.id);
    const addresses = await this.prisma.address.findMany({
      where: { origin: 'CUSTOMER', personId: { in: customerIds } },
    });

    const byCustomer = new Map<string, AddressRow[]>();
    for (const address of addresses as AddressRow[]) {
      const personId = address.personId ?? '';
      const list = byCustomer.get(personId) ?? [];
      list.push(address);
      byCustomer.set(personId, list);
    }

    return new PagedResponseDto<Customer>({
      data: rows.map((row) =>
        this.toEntity(row as CustomerRow, byCustomer.get(row.id) ?? []),
      ),
      meta: new PageMetaDto({ page, limit, total }),
    });
  }
}
