import { apiClient } from "@/lib/apiClient";
import type {
  Customer,
  CustomerQueryParams,
  CustomerUpsertInput,
} from "@/features/customers/types";
import type { CustomerServiceContract } from "./contracts";

export const customerService: CustomerServiceContract = {
  async list(params: CustomerQueryParams = {}) {
    try {
      return await apiClient.getPaged<Customer>("/v1/customers", params);
    } catch (error) {
      const { sortBy, sortDir, ...fallbackParams } = params;

      // Backward compatibility for APIs that do not accept sort params on customers.
      if (sortBy || sortDir) {
        return apiClient.getPaged<Customer>("/v1/customers", fallbackParams);
      }

      throw error;
    }
  },

  create(payload: CustomerUpsertInput) {
    return apiClient.post<CustomerUpsertInput, Customer>("/v1/customers", payload);
  },

  update(id: string, payload: CustomerUpsertInput) {
    return apiClient.put<CustomerUpsertInput, Customer>(`/v1/customers/${id}`, payload);
  },

  remove(id: string) {
    return apiClient.remove<Customer>(`/v1/customers/${id}`);
  },
};
