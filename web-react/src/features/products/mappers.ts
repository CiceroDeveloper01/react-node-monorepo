import type { Product } from "./types";
import type { ProductFormValues } from "./schemas";

export function mapProductToFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    categoryId: product.category.categoryId,
  };
}
