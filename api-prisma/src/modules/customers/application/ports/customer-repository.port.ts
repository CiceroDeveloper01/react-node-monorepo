import { RepositoryPort } from '../../../../shared/contracts/repository.port';
import { AddressOrigin } from '../../domain/entities/address.entity';
import { Customer } from '../../domain/entities/customer.entity';

export type AddressData = {
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  origin: AddressOrigin;
};

export type CreateCustomerData = {
  name: string;
  cpf: string;
  email: string;
  phone?: string;
  birthDate: Date;
  addresses: AddressData[];
};

export type UpdateCustomerData = {
  name?: string;
  cpf?: string;
  email?: string;
  phone?: string;
  birthDate?: Date;
  addresses?: Partial<AddressData>[];
};

export type CustomerPagedQuery = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'name' | 'email' | 'birthDate' | 'createdAt' | 'updatedAt';
  sortDir?: 'asc' | 'desc';
};

export interface CustomerRepositoryPort
  extends RepositoryPort<Customer, CreateCustomerData, UpdateCustomerData, CustomerPagedQuery> {
  findByEmail(email: string): Promise<Customer | null>;
  findByCpf(cpf: string): Promise<Customer | null>;
}
