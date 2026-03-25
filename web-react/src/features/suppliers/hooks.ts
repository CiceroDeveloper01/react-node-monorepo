import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServices } from "@/services";
import { suppliersApi } from "./api";
import type { SupplierQueryParams, SupplierUpsertInput } from "./types";

export const supplierKeys = {
  all: ["suppliers"] as const,
  list: (params: SupplierQueryParams) => ["suppliers", "list", params] as const,
};

export function useSuppliers(params: SupplierQueryParams) {
  const { supplierService } = useServices();

  return useQuery({
    queryKey: supplierKeys.list(params),
    queryFn: () => suppliersApi.list(supplierService, params),
  });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  const { supplierService } = useServices();

  return useMutation({
    mutationFn: (payload: SupplierUpsertInput) => suppliersApi.create(supplierService, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierKeys.all }),
  });
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient();
  const { supplierService } = useServices();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SupplierUpsertInput }) =>
      suppliersApi.update(supplierService, id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierKeys.all }),
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();
  const { supplierService } = useServices();

  return useMutation({
    mutationFn: (id: string) => suppliersApi.remove(supplierService, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierKeys.all }),
  });
}
