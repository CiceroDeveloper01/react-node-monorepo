import { apiClient } from "@/lib/apiClient";
import type {
  AuthLoginInput,
  AuthRefreshInput,
  AuthResponse,
  AuthSession,
  AuthUser,
} from "@/features/auth/types";
import type { AuthServiceContract } from "./contracts";

function normalizeUser(raw: unknown, fallbackUser?: AuthUser): AuthUser {
  if (raw && typeof raw === "object") {
    const candidate = raw as Record<string, unknown>;
    const rawRoles = Array.isArray(candidate.roles) ? candidate.roles : fallbackUser?.roles ?? ["CUSTOMER"];
    const rawPermissions = Array.isArray(candidate.permissions)
      ? candidate.permissions
      : fallbackUser?.permissions ?? [];

    return {
      id: String(candidate.id ?? fallbackUser?.id ?? ""),
      email: String(candidate.email ?? fallbackUser?.email ?? ""),
      roles: rawRoles.map((role) => String(role).toUpperCase() as AuthUser["roles"][number]),
      permissions: rawPermissions.map((permission) => String(permission)),
    };
  }

  if (fallbackUser) {
    return fallbackUser;
  }

  throw new Error("Auth response did not include user data");
}

function normalizeSession(response: AuthResponse, fallbackUser?: AuthUser): AuthSession {
  const data = response as Record<string, unknown>;
  const accessToken = String(data.accessToken ?? "");
  const refreshToken = String(data.refreshToken ?? "");
  const user = normalizeUser(data.user, fallbackUser);

  if (!accessToken || !refreshToken) {
    throw new Error("Auth response did not include tokens");
  }

  return {
    accessToken,
    refreshToken,
    user,
  };
}

export const authService: AuthServiceContract = {
  async login(payload: AuthLoginInput) {
    const response = await apiClient.post<AuthLoginInput, AuthResponse>("/auth/login", payload);
    return normalizeSession(response);
  },

  async refresh(payload: AuthRefreshInput) {
    const response = await apiClient.post<AuthRefreshInput, AuthResponse>("/auth/refresh", payload);
    return normalizeSession(response);
  },
};
