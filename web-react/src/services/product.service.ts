import { apiClient } from "@/lib/apiClient";
import type {
  Product,
  ProductQueryParams,
  ProductUpsertInput,
} from "@/features/products/types";
import type { ProductServiceContract } from "./contracts";

export const productService: ProductServiceContract = {
  list(params: ProductQueryParams = {}) {
    return apiClient.getPaged<Product>("/v1/products", params);
  },

  create(payload: ProductUpsertInput) {
    return apiClient.post<ProductUpsertInput, Product>("/v1/products", payload);
  },

  update(id: string, payload: ProductUpsertInput) {
    return apiClient.put<ProductUpsertInput, Product>(`/v1/products/${id}`, payload);
  },

  remove(id: string) {
    return apiClient.remove<Product>(`/v1/products/${id}`);
  },
};
