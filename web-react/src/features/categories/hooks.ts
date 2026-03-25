import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServices } from "@/services";
import { categoriesApi } from "./api";
import type { CategoryQueryParams, CategoryUpsertInput } from "./types";

export const categoryKeys = {
  all: ["categories"] as const,
  list: (params: CategoryQueryParams) => ["categories", "list", params] as const,
};

export function useCategories(params: CategoryQueryParams) {
  const { categoryService } = useServices();

  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoriesApi.list(categoryService, params),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  const { categoryService } = useServices();

  return useMutation({
    mutationFn: (payload: CategoryUpsertInput) => categoriesApi.create(categoryService, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  const { categoryService } = useServices();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CategoryUpsertInput }) =>
      categoriesApi.update(categoryService, id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  const { categoryService } = useServices();

  return useMutation({
    mutationFn: (id: string) => categoriesApi.remove(categoryService, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}
