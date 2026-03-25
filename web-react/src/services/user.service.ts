import { apiClient } from "@/lib/apiClient";
import type {
  User,
  UserQueryParams,
  UserUpsertInput,
} from "@/features/users/types";
import type { UserServiceContract } from "./contracts";

export const userService: UserServiceContract = {
  list(params: UserQueryParams = {}) {
    return apiClient.getPaged<User>("/v1/users", params);
  },

  create(payload: UserUpsertInput) {
    return apiClient.post<UserUpsertInput, User>("/v1/users", payload);
  },

  update(id: string, payload: UserUpsertInput) {
    return apiClient.put<UserUpsertInput, User>(`/v1/users/${id}`, payload);
  },

  remove(id: string) {
    return apiClient.remove<User>(`/v1/users/${id}`);
  },
};
