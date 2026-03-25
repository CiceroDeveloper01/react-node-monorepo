import { apiClient } from "@/lib/apiClient";
import type {
  SupplierProduct,
  SupplierProductQueryParams,
  SupplierProductUpsertInput,
} from "@/features/supplierProducts/types";
import type { SupplierProductServiceContract } from "./contracts";

export const supplierProductService: SupplierProductServiceContract = {
  list(supplierId: string, params: SupplierProductQueryParams = {}) {
    return apiClient.getById<SupplierProduct[]>(`/v1/suppliers/${supplierId}/products?${new URLSearchParams(params).toString()}`);
  },

  create(supplierId: string, payload: SupplierProductUpsertInput) {
    return apiClient.post<SupplierProductUpsertInput, SupplierProduct>(
      `/v1/suppliers/${supplierId}/products`,
      payload,
    );
  },

  update(supplierId: string, productId: string, payload: SupplierProductUpsertInput) {
    return apiClient.put<SupplierProductUpsertInput, SupplierProduct>(
      `/v1/suppliers/${supplierId}/products/${productId}`,
      payload,
    );
  },

  markPreferred(supplierId: string, productId: string) {
    return apiClient.patch<Record<string, never>, SupplierProduct>(
      `/v1/suppliers/${supplierId}/products/${productId}/preferred`,
      {},
    );
  },

  remove(supplierId: string, productId: string) {
    return apiClient.remove<SupplierProduct>(`/v1/suppliers/${supplierId}/products/${productId}`);
  },
};
