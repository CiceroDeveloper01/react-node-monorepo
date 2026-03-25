import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServices } from "@/services";
import { productsApi } from "./api";
import type { ProductQueryParams, ProductUpsertInput } from "./types";

export const productKeys = {
  all: ["products"] as const,
  list: (params: ProductQueryParams) => ["products", "list", params] as const,
  categoryOptions: ["products", "category-options"] as const,
};

export function useProducts(params: ProductQueryParams) {
  const { productService } = useServices();

  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsApi.list(productService, params),
  });
}

export function useCategoryOptions() {
  const { categoryService } = useServices();

  const query = useQuery({
    queryKey: productKeys.categoryOptions,
    queryFn: async () => {
      const response = await categoryService.list({
        page: 1,
        limit: 100,
        sortBy: "name",
        sortDir: "asc",
      });
      return response.data.map((category) => ({
        value: category.id,
        label: category.name,
      }));
    },
  });

  return {
    options: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  const { productService } = useServices();

  return useMutation({
    mutationFn: (payload: ProductUpsertInput) => productsApi.create(productService, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  const { productService } = useServices();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ProductUpsertInput }) =>
      productsApi.update(productService, id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  const { productService } = useServices();

  return useMutation({
    mutationFn: (id: string) => productsApi.remove(productService, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}
