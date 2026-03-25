import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  categoryId: z.string().min(1, "Categoria é obrigatória"),
});

export type ProductFormValues = z.infer<typeof productSchema>;
