import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { getDefaultRouteForUser } from "./access";

export function RoleHomeRedirect() {
  const { user } = useAuth();

  return <Navigate to={getDefaultRouteForUser(user)} replace />;
}
