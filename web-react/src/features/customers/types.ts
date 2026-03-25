import type { BaseQueryParams } from "@/shared/types/pagination";

export type CustomerAddress = {
  id?: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  origin?: "CUSTOMER";
  createdAt?: string;
  updatedAt?: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf: string;
  birthDate: string;
  addresses: CustomerAddress[];
  createdAt: string;
  updatedAt: string;
};

export type CustomerUpsertInput = {
  name: string;
  email: string;
  phone: string;
  cpf: string;
  birthDate: string;
  addresses: Omit<CustomerAddress, "id" | "origin" | "createdAt" | "updatedAt">[];
};

export type CustomerQueryParams = BaseQueryParams & {
  sortBy?: "name" | "email" | "createdAt" | "updatedAt";
};
