import { apiClient } from "@/lib/apiClient";
import type { Category, CategoryQueryParams, CategoryUpsertInput } from "@/features/categories/types";
import type { CategoryServiceContract } from "./contracts";

export const categoryService: CategoryServiceContract = {
  list(params: CategoryQueryParams = {}) {
    return apiClient.getPaged<Category>("/v1/categories", params);
  },

  create(payload: CategoryUpsertInput) {
    return apiClient.post<CategoryUpsertInput, Category>("/v1/categories", payload);
  },

  update(id: string, payload: CategoryUpsertInput) {
    return apiClient.put<CategoryUpsertInput, Category>(`/v1/categories/${id}`, payload);
  },

  remove(id: string) {
    return apiClient.remove<Category>(`/v1/categories/${id}`);
  },
};
