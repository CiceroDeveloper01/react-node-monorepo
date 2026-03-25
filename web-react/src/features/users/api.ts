import type { UserServiceContract } from "@/services/contracts";
import type {
  UserQueryParams,
  UserUpsertInput,
} from "./types";

export const usersApi = {
  list(service: UserServiceContract, params: UserQueryParams) {
    return service.list(params);
  },

  create(service: UserServiceContract, payload: UserUpsertInput) {
    return service.create(payload);
  },

  update(service: UserServiceContract, id: string, payload: UserUpsertInput) {
    return service.update(id, payload);
  },

  remove(service: UserServiceContract, id: string) {
    return service.remove(id);
  },
};
