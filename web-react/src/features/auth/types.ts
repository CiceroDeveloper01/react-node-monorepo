export const AUTH_ROLES = ["ADMIN", "SUPPLIER", "CUSTOMER"] as const;

export type AuthRole = (typeof AUTH_ROLES)[number];

export type AuthUser = {
  id: string;
  email: string;
  roles: AuthRole[];
  permissions: string[];
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export type AuthLoginInput = {
  email: string;
  password: string;
};

export type AuthRefreshInput = {
  refreshToken: string;
};

export type AuthResponse = {
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpiresIn?: string;
  refreshTokenExpiresIn?: string;
  user?: Partial<AuthUser>;
  [key: string]: unknown;
};
