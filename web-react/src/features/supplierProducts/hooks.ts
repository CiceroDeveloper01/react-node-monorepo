import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServices } from "@/services";
import { supplierProductsApi } from "./api";
import type {
  SupplierProductQueryParams,
  SupplierProductUpsertInput,
} from "./types";

export const supplierProductKeys = {
  all: ["supplier-products"] as const,
  list: (supplierId: string, params?: SupplierProductQueryParams) =>
    ["supplier-products", "list", supplierId, params] as const,
};

export function useSupplierProducts(supplierId: string, params?: SupplierProductQueryParams) {
  const { supplierProductService } = useServices();

  return useQuery({
    queryKey: supplierProductKeys.list(supplierId, params),
    queryFn: () => supplierProductsApi.list(supplierProductService, supplierId, params),
    enabled: Boolean(supplierId),
  });
}

export function useCreateSupplierProduct(supplierId: string) {
  const queryClient = useQueryClient();
  const { supplierProductService } = useServices();

  return useMutation({
    mutationFn: (payload: SupplierProductUpsertInput) =>
      supplierProductsApi.create(supplierProductService, supplierId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierProductKeys.all }),
  });
}

export function useUpdateSupplierProduct(supplierId: string) {
  const queryClient = useQueryClient();
  const { supplierProductService } = useServices();

  return useMutation({
    mutationFn: ({ productId, payload }: { productId: string; payload: SupplierProductUpsertInput }) =>
      supplierProductsApi.update(supplierProductService, supplierId, productId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierProductKeys.all }),
  });
}

export function useMarkPreferredSupplierProduct(supplierId: string) {
  const queryClient = useQueryClient();
  const { supplierProductService } = useServices();

  return useMutation({
    mutationFn: (productId: string) =>
      supplierProductsApi.markPreferred(supplierProductService, supplierId, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierProductKeys.all }),
  });
}

export function useDeleteSupplierProduct(supplierId: string) {
  const queryClient = useQueryClient();
  const { supplierProductService } = useServices();

  return useMutation({
    mutationFn: (productId: string) =>
      supplierProductsApi.remove(supplierProductService, supplierId, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierProductKeys.all }),
  });
}
