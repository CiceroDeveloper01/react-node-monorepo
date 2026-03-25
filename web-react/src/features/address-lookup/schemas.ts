import { z } from "zod";

export const addressLookupSchema = z.object({
  state: z.string().length(2, "Estado é obrigatório"),
  city: z.string().min(1, "Cidade é obrigatória"),
  street: z.string().min(2, "Rua deve ter pelo menos 2 caracteres"),
});

export type AddressLookupFormValues = z.infer<typeof addressLookupSchema>;
