import { createContext, useContext, type PropsWithChildren } from "react";

import type { ServicesContainer } from "./contracts";
import { categoryService } from "./category.service";
import { customerService } from "./customer.service";
import { supplierService } from "./supplier.service";
import { productService } from "./product.service";
import { supplierProductService } from "./supplierProduct.service";
import { addressLookupService } from "./addressLookup.service";
import { dashboardService } from "./dashboard.service";
import { authService } from "./auth.service";
import { userService } from "./user.service";

export const defaultServices: ServicesContainer = {
  categoryService,
  customerService,
  supplierService,
  productService,
  supplierProductService,
  addressLookupService,
  dashboardService,
  authService,
  userService,
};

const ServicesContext = createContext<ServicesContainer>(defaultServices);

type ServicesProviderProps = PropsWithChildren<{
  services?: ServicesContainer;
}>;

export function ServicesProvider({
  children,
  services = defaultServices,
}: ServicesProviderProps) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices() {
  return useContext(ServicesContext);
}
