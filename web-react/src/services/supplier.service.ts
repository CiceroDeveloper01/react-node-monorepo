import { apiClient } from "@/lib/apiClient";
import type {
  Supplier,
  SupplierQueryParams,
  SupplierUpsertInput,
} from "@/features/suppliers/types";
import type { SupplierServiceContract } from "./contracts";

export const supplierService: SupplierServiceContract = {
  list(params: SupplierQueryParams = {}) {
    return apiClient.getPaged<Supplier>("/v1/suppliers", params);
  },

  create(payload: SupplierUpsertInput) {
    return apiClient.post<SupplierUpsertInput, Supplier>("/v1/suppliers", payload);
  },

  update(id: string, payload: SupplierUpsertInput) {
    return apiClient.put<SupplierUpsertInput, Supplier>(`/v1/suppliers/${id}`, payload);
  },

  remove(id: string) {
    return apiClient.remove<Supplier>(`/v1/suppliers/${id}`);
  },
};
