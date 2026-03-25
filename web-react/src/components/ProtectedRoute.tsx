import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import type { AuthRole } from "@/features/auth/types";

type ProtectedRouteProps = {
  allowedRoles?: AuthRole[];
};

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated, hasAnyRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !hasAnyRole(["ADMIN"]) && !hasAnyRole(allowedRoles)) {
    return <Navigate to="/access-denied" replace />;
  }

  return <Outlet />;
}
