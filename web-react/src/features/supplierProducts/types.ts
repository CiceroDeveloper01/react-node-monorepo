export type SupplierProduct = {
  supplierId: string;
  productId: string;
  productName?: string;
  cost: number;
  leadTimeDays: number;
  minOrderQty: number;
  supplierSku: string;
  isPreferred: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type SupplierProductUpsertInput = {
  productId: string;
  cost: number;
  leadTimeDays: number;
  minOrderQty: number;
  supplierSku: string;
  isPreferred?: boolean;
};

export type SupplierProductQueryParams = {
  preferredOnly?: "true" | "false";
};
