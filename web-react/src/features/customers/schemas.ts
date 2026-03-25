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

export const customerSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  email: z.string().email("Email inválido"),
  phone: z.string().regex(/^\d{10,11}$/, "Celular deve conter 10 ou 11 dígitos"),
  cpf: z.string().regex(/^\d{11}$/, "CPF deve conter 11 dígitos"),
  birthDate: z.string().min(4, "Data de nascimento obrigatória"),
  addresses: z.array(addressSchema).min(1, "Informe ao menos um endereço"),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;
