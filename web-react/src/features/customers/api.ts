import type { CustomerServiceContract } from "@/services/contracts";
import type { CustomerQueryParams, CustomerUpsertInput } from "./types";

export const customersApi = {
  list(service: CustomerServiceContract, params: CustomerQueryParams) {
    return service.list(params);
  },

  create(service: CustomerServiceContract, payload: CustomerUpsertInput) {
    return service.create(payload);
  },

  update(service: CustomerServiceContract, id: string, payload: CustomerUpsertInput) {
    return service.update(id, payload);
  },

  remove(service: CustomerServiceContract, id: string) {
    return service.remove(id);
  },
};
