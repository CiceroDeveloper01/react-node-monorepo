import type { SupplierProductServiceContract } from "@/services/contracts";
import type {
  SupplierProductQueryParams,
  SupplierProductUpsertInput,
} from "./types";

export const supplierProductsApi = {
  list(service: SupplierProductServiceContract, supplierId: string, params?: SupplierProductQueryParams) {
    return service.list(supplierId, params);
  },

  create(
    service: SupplierProductServiceContract,
    supplierId: string,
    payload: SupplierProductUpsertInput,
  ) {
    return service.create(supplierId, payload);
  },

  update(
    service: SupplierProductServiceContract,
    supplierId: string,
    productId: string,
    payload: SupplierProductUpsertInput,
  ) {
    return service.update(supplierId, productId, payload);
  },

  markPreferred(service: SupplierProductServiceContract, supplierId: string, productId: string) {
    return service.markPreferred(supplierId, productId);
  },

  remove(service: SupplierProductServiceContract, supplierId: string, productId: string) {
    return service.remove(supplierId, productId);
  },
};
