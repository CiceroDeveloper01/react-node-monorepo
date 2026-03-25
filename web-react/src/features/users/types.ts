import type { BaseQueryParams } from "@/shared/types/pagination";
import type { AuthRole } from "@/features/auth/types";

export type User = {
  id: string;
  email: string;
  status: "ACTIVE" | "INACTIVE";
  roles: AuthRole[];
  permissions: string[];
  createdAt: string;
  updatedAt: string;
};

export type UserUpsertInput = {
  email?: string;
  roles?: AuthRole[];
  status?: "ACTIVE" | "INACTIVE";
  password?: string;
};

export type UserQueryParams = BaseQueryParams & {
  status?: "ACTIVE" | "INACTIVE";
};
