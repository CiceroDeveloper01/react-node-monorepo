import { RepositoryPort } from '../../../../shared/contracts/repository.port';
import { Supplier } from '../../domain/entities/supplier.entity';

export type SupplierAddressData = {
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  origin: 'SUPPLIER';
  personId?: string;
};

export type SupplierPaymentTermData = { paymentTermId: string };

export type CreateSupplierData = {
  companyName: string;
  cnpj: string;
  email: string;
  website?: string;
  phone: string;
  accountManager: string;
  addresses?: SupplierAddressData[];
  supplierPaymentTerms?: SupplierPaymentTermData[];
};

export type UpdateSupplierData = {
  companyName?: string;
  cnpj?: string;
  email?: string;
  website?: string;
  phone?: string;
  accountManager?: string;
  addresses?: SupplierAddressData[];
  supplierPaymentTerms?: SupplierPaymentTermData[];
};

export type SupplierPagedQuery = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'companyName' | 'email' | 'cnpj' | 'createdAt' | 'updatedAt';
  sortDir?: 'asc' | 'desc';
};

export interface SupplierRepositoryPort
  extends RepositoryPort<Supplier, CreateSupplierData, UpdateSupplierData, SupplierPagedQuery> {
  findByCnpj(cnpj: string): Promise<Supplier | null>;
}
