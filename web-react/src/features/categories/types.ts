import type { BaseQueryParams } from "@/shared/types/pagination";

export type Category = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type CategoryUpsertInput = {
  name: string;
};

export type CategoryQueryParams = BaseQueryParams & {
  sortBy?: "name" | "createdAt" | "updatedAt";
};
