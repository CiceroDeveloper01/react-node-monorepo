import type { SupplierServiceContract } from "@/services/contracts";
import type { SupplierQueryParams, SupplierUpsertInput } from "./types";

export const suppliersApi = {
  list(service: SupplierServiceContract, params: SupplierQueryParams) {
    return service.list(params);
  },

  create(service: SupplierServiceContract, payload: SupplierUpsertInput) {
    return service.create(payload);
  },

  update(service: SupplierServiceContract, id: string, payload: SupplierUpsertInput) {
    return service.update(id, payload);
  },

  remove(service: SupplierServiceContract, id: string) {
    return service.remove(id);
  },
};
