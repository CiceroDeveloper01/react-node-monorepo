import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServices } from "@/services";
import { usersApi } from "./api";
import type { UserQueryParams, UserUpsertInput } from "./types";

export const userKeys = {
  all: ["users"] as const,
  list: (params: UserQueryParams) => ["users", "list", params] as const,
};

export function useUsers(params: UserQueryParams) {
  const { userService } = useServices();

  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => usersApi.list(userService, params),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  const { userService } = useServices();

  return useMutation({
    mutationFn: (payload: UserUpsertInput) => usersApi.create(userService, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  const { userService } = useServices();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UserUpsertInput }) =>
      usersApi.update(userService, id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  const { userService } = useServices();

  return useMutation({
    mutationFn: (id: string) => usersApi.remove(userService, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}
