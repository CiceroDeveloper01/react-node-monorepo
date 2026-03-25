import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import { api } from "@/lib/axios";
import { queryClient } from "@/lib/queryClient";
import { useServices } from "@/services";
import { authStorage } from "./storage";
import type { AuthLoginInput, AuthRole, AuthSession, AuthUser } from "./types";

type AuthContextValue = {
  session: AuthSession | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isRefreshing: boolean;
  login: (payload: AuthLoginInput) => Promise<AuthSession>;
  logout: () => void;
  hasAnyRole: (roles: AuthRole[]) => boolean;
};

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isAuthRequest(url?: string) {
  return Boolean(url && /\/auth\/(login|refresh)/.test(url));
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (window.location.pathname === "/login") return;
  window.location.replace("/login");
}

export function AuthProvider({ children }: PropsWithChildren) {
  const { authService } = useServices();
  const [session, setSession] = useState<AuthSession | null>(() => authStorage.getSession());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const sessionRef = useRef(session);
  const refreshPromiseRef = useRef<Promise<AuthSession | null> | null>(null);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  function applySession(nextSession: AuthSession | null) {
    setSession(nextSession);

    if (nextSession) {
      authStorage.setSession(nextSession);
      return;
    }

    authStorage.clear();
    queryClient.clear();
  }

  async function refreshSession() {
    const currentSession = sessionRef.current;
    if (!currentSession?.refreshToken) {
      applySession(null);
      redirectToLogin();
      return null;
    }

    if (!refreshPromiseRef.current) {
      setIsRefreshing(true);

      refreshPromiseRef.current = authService
        .refresh({ refreshToken: currentSession.refreshToken })
        .then((nextSession) => {
          const mergedSession: AuthSession = {
            ...nextSession,
            user: nextSession.user ?? currentSession.user,
          };

          applySession(mergedSession);
          return mergedSession;
        })
        .catch((error) => {
          applySession(null);
          redirectToLogin();
          throw error;
        })
        .finally(() => {
          refreshPromiseRef.current = null;
          setIsRefreshing(false);
        });
    }

    return refreshPromiseRef.current;
  }

  async function login(payload: AuthLoginInput) {
    const nextSession = await authService.login(payload);
    applySession(nextSession);
    return nextSession;
  }

  function logout() {
    applySession(null);
    redirectToLogin();
  }

  function hasAnyRole(roles: AuthRole[]) {
    if (!sessionRef.current?.user) return false;
    return sessionRef.current.user.roles.some((role) => roles.includes(role));
  }

  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use((config) => {
      const accessToken = sessionRef.current?.accessToken;

      if (accessToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }

      return config;
    });

    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const axiosError = error as AxiosError;
        const originalRequest = axiosError.config as RetryableRequestConfig | undefined;

        if (!originalRequest || originalRequest._retry || isAuthRequest(originalRequest.url)) {
          return Promise.reject(error);
        }

        if (axiosError.response?.status !== 401 || !sessionRef.current?.refreshToken) {
          return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
          const nextSession = await refreshSession();

          if (!nextSession?.accessToken) {
            return Promise.reject(error);
          }

          originalRequest.headers.Authorization = `Bearer ${nextSession.accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          return Promise.reject(refreshError);
        }
      },
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, [authService]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.accessToken),
      isRefreshing,
      login,
      logout,
      hasAnyRole,
    }),
    [isRefreshing, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
