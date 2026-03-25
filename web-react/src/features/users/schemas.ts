import { z } from "zod";
import { AUTH_ROLES, type AuthRole } from "@/features/auth/types";

export const userRoles = AUTH_ROLES;

export type UserFormValues = {
  email: string;
  roles: AuthRole[];
  status: "ACTIVE" | "INACTIVE";
  password: string;
};

export const userFormSchema = z.object({
  email: z.email("Informe um e-mail válido"),
  roles: z.array(z.enum(userRoles)).min(1, "Selecione pelo menos uma role"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  password: z.string().min(4, "Senha deve ter pelo menos 4 caracteres").or(z.literal("")),
});
