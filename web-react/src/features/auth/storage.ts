import type { AuthSession } from "./types";

const AUTH_STORAGE_KEY = "web-react.auth.session";

function hasWindow() {
  return typeof window !== "undefined";
}

export const authStorage = {
  getSession(): AuthSession | null {
    if (!hasWindow()) return null;

    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
  },

  setSession(session: AuthSession) {
    if (!hasWindow()) return;
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  },

  clear() {
    if (!hasWindow()) return;
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  },
};
