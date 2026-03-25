import { z } from "zod";

export const supplierProductSchema = z.object({
  productId: z.string().min(36, "Produto obrigatório"),
  cost: z.number().positive("Custo deve ser maior que zero"),
  leadTimeDays: z.number().int().nonnegative("Prazo inválido"),
  minOrderQty: z.number().int().positive("MOQ deve ser maior que zero"),
  supplierSku: z.string().min(2, "SKU do fornecedor obrigatório"),
  isPreferred: z.boolean(),
});

export type SupplierProductFormValues = z.infer<typeof supplierProductSchema>;
