import type { BaseQueryParams } from "@/shared/types/pagination";

export type SupplierAddress = {
  id?: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  origin?: "SUPPLIER";
};

export type SupplierPaymentTerm = {
  paymentTermId: string;
};

export type Supplier = {
  id: string;
  companyName: string;
  cnpj: string;
  email: string;
  website?: string;
  phone: string;
  accountManager?: string;
  addresses: SupplierAddress[];
  supplierPaymentTerms: SupplierPaymentTerm[];
  createdAt: string;
  updatedAt: string;
};

export type SupplierUpsertInput = {
  companyName: string;
  cnpj: string;
  email: string;
  website?: string;
  phone: string;
  accountManager?: string;
  addresses: Omit<SupplierAddress, "id" | "origin">[];
  supplierPaymentTerms: SupplierPaymentTerm[];
};

export type SupplierQueryParams = BaseQueryParams & {
  sortBy?: "companyName" | "createdAt" | "updatedAt";
};
