import type { CategoryServiceContract } from "@/services/contracts";
import type { CategoryQueryParams, CategoryUpsertInput } from "./types";

export const categoriesApi = {
  list(service: CategoryServiceContract, params: CategoryQueryParams) {
    return service.list(params);
  },

  create(service: CategoryServiceContract, payload: CategoryUpsertInput) {
    return service.create(payload);
  },

  update(service: CategoryServiceContract, id: string, payload: CategoryUpsertInput) {
    return service.update(id, payload);
  },

  remove(service: CategoryServiceContract, id: string) {
    return service.remove(id);
  },
};
