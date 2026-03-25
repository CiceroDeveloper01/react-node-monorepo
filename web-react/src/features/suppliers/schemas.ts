import { z } from "zod";

const addressSchema = z.object({
  zipCode: z.string().length(8, "CEP deve conter 8 dígitos"),
  street: z.string().min(2, "Rua obrigatória"),
  number: z.string().min(1, "Número obrigatório"),
  complement: z.string().optional().or(z.literal("")),
  district: z.string().min(2, "Bairro obrigatório"),
  city: z.string().min(2, "Cidade obrigatória"),
  state: z.string().min(2, "Estado obrigatório"),
});

const paymentTermSchema = z.object({
  paymentTermId: z.string().min(36, "PaymentTerm obrigatório"),
});

export const supplierSchema = z.object({
  companyName: z.string().min(2, "Razão social obrigatória"),
  cnpj: z.string().regex(/^\d{14}$/, "CNPJ deve conter 14 dígitos"),
  email: z.string().email("Email inválido"),
  website: z.string().url("Website inválido").optional().or(z.literal("")),
  phone: z.string().regex(/^\d{10,11}$/, "Celular deve conter 10 ou 11 dígitos"),
  accountManager: z.string().optional().or(z.literal("")),
  addresses: z.array(addressSchema).min(1, "Informe ao menos um endereço"),
  supplierPaymentTerms: z.array(paymentTermSchema),
});

export type SupplierFormValues = z.infer<typeof supplierSchema>;
