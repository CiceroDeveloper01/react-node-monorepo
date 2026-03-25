import { getRequiredNumberEnv } from '../config/env';

export function getRateLimitWindowSeconds(): number {
  return getRequiredNumberEnv('RATE_LIMIT_WINDOW_SECONDS');
}

export function getRateLimitAuthUser(): number {
  return getRequiredNumberEnv('RATE_LIMIT_AUTH_USER');
}

export function getRateLimitAdmin(): number {
  return getRequiredNumberEnv('RATE_LIMIT_ADMIN');
}

export function getRateLimitLogin(): number {
  return getRequiredNumberEnv('RATE_LIMIT_LOGIN');
}

export function getRateLimitAnon(): number {
  return getRequiredNumberEnv('RATE_LIMIT_ANON');
}
