import type { ProductServiceContract } from "@/services/contracts";
import type { ProductQueryParams, ProductUpsertInput } from "./types";

export const productsApi = {
  list(service: ProductServiceContract, params: ProductQueryParams) {
    return service.list(params);
  },

  create(service: ProductServiceContract, payload: ProductUpsertInput) {
    return service.create(payload);
  },

  update(service: ProductServiceContract, id: string, payload: ProductUpsertInput) {
    return service.update(id, payload);
  },

  remove(service: ProductServiceContract, id: string) {
    return service.remove(id);
  },
};
