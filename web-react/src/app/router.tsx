import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { CategoriesPage } from "../features/categories/CategoriesPage";
import { CustomersPage } from "../features/customers/CustomersPage";
import { SuppliersPage } from "../features/suppliers/SuppliersPage";
import { ProductsPage } from "../features/products/ProductsPage";
import { SupplierProductsPage } from "../features/supplierProducts/SupplierProductsPage";
import { LoginPage } from "../features/auth/LoginPage";
import { AccessDeniedPage } from "../features/auth/AccessDeniedPage";
import { RoleHomeRedirect } from "../features/auth/RoleHomeRedirect";
import { UsersPage } from "../features/users/UsersPage";
import { ProtectedRoute } from "../components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/access-denied",
    element: <AccessDeniedPage />,
  },
  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <RoleHomeRedirect /> },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
            children: [
              { path: "dashboard", element: <DashboardPage /> },
              { path: "categories", element: <CategoriesPage /> },
              { path: "users", element: <UsersPage /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "CUSTOMER"]} />,
            children: [{ path: "customers", element: <CustomersPage /> }],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "SUPPLIER"]} />,
            children: [
              { path: "suppliers", element: <SuppliersPage /> },
              { path: "products", element: <ProductsPage /> },
              { path: "suppliers/:supplierId/products", element: <SupplierProductsPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
