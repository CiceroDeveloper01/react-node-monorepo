import type { AuthRole, AuthUser } from "./types";

export function getDefaultRouteForRoles(roles: AuthRole[]) {
  if (roles.includes("ADMIN")) return "/dashboard";
  if (roles.includes("SUPPLIER")) return "/suppliers";
  if (roles.includes("CUSTOMER")) return "/customers";
  return "/access-denied";
}

export function getDefaultRouteForUser(user: AuthUser | null) {
  if (!user) return "/login";
  return getDefaultRouteForRoles(user.roles);
}
