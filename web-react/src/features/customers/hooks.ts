import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServices } from "@/services";
import { customersApi } from "./api";
import type { CustomerQueryParams, CustomerUpsertInput } from "./types";

export const customerKeys = {
  all: ["customers"] as const,
  list: (params: CustomerQueryParams) => ["customers", "list", params] as const,
};

export function useCustomers(params: CustomerQueryParams) {
  const { customerService } = useServices();

  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customersApi.list(customerService, params),
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  const { customerService } = useServices();

  return useMutation({
    mutationFn: (payload: CustomerUpsertInput) => customersApi.create(customerService, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  const { customerService } = useServices();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CustomerUpsertInput }) =>
      customersApi.update(customerService, id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  const { customerService } = useServices();

  return useMutation({
    mutationFn: (id: string) => customersApi.remove(customerService, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
