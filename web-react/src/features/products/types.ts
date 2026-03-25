import type { BaseQueryParams } from "@/shared/types/pagination";

export type Product = {
  id: string;
  name: string;
  category: {
    categoryId: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
};

export type ProductUpsertInput = {
  name: string;
  categoryId: string;
};

export type ProductQueryParams = BaseQueryParams & {
  sortBy?: "name" | "createdAt" | "updatedAt";
};

export type ProductCategoryOption = {
  value: string;
  label: string;
};
