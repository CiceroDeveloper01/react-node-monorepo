import type { PagedResponse } from "@/shared/types/pagination";
import type {
  Category,
  CategoryQueryParams,
  CategoryUpsertInput,
} from "@/features/categories/types";
import type {
  Customer,
  CustomerQueryParams,
  CustomerUpsertInput,
} from "@/features/customers/types";
import type {
  Product,
  ProductQueryParams,
  ProductUpsertInput,
} from "@/features/products/types";
import type {
  Supplier,
  SupplierQueryParams,
  SupplierUpsertInput,
} from "@/features/suppliers/types";
import type {
  SupplierProduct,
  SupplierProductQueryParams,
  SupplierProductUpsertInput,
} from "@/features/supplierProducts/types";
import type {
  AddressLookupItem,
  AddressLookupSearchInput,
} from "@/features/address-lookup/types";
import type { DashboardSummary } from "@/features/dashboard/types";
import type {
  AuthLoginInput,
  AuthRefreshInput,
  AuthSession,
} from "@/features/auth/types";
import type {
  User,
  UserQueryParams,
  UserUpsertInput,
} from "@/features/users/types";

export interface CategoryServiceContract {
  list(params?: CategoryQueryParams): Promise<PagedResponse<Category>>;
  create(payload: CategoryUpsertInput): Promise<Category>;
  update(id: string, payload: CategoryUpsertInput): Promise<Category>;
  remove(id: string): Promise<Category>;
}

export interface CustomerServiceContract {
  list(params?: CustomerQueryParams): Promise<PagedResponse<Customer>>;
  create(payload: CustomerUpsertInput): Promise<Customer>;
  update(id: string, payload: CustomerUpsertInput): Promise<Customer>;
  remove(id: string): Promise<Customer>;
}

export interface SupplierServiceContract {
  list(params?: SupplierQueryParams): Promise<PagedResponse<Supplier>>;
  create(payload: SupplierUpsertInput): Promise<Supplier>;
  update(id: string, payload: SupplierUpsertInput): Promise<Supplier>;
  remove(id: string): Promise<Supplier>;
}

export interface ProductServiceContract {
  list(params?: ProductQueryParams): Promise<PagedResponse<Product>>;
  create(payload: ProductUpsertInput): Promise<Product>;
  update(id: string, payload: ProductUpsertInput): Promise<Product>;
  remove(id: string): Promise<Product>;
}

export interface SupplierProductServiceContract {
  list(supplierId: string, params?: SupplierProductQueryParams): Promise<SupplierProduct[]>;
  create(supplierId: string, payload: SupplierProductUpsertInput): Promise<SupplierProduct>;
  update(
    supplierId: string,
    productId: string,
    payload: SupplierProductUpsertInput,
  ): Promise<SupplierProduct>;
  markPreferred(supplierId: string, productId: string): Promise<SupplierProduct>;
  remove(supplierId: string, productId: string): Promise<SupplierProduct>;
}

export interface AddressLookupServiceContract {
  search(payload: AddressLookupSearchInput): Promise<AddressLookupItem[]>;
}

export interface DashboardServiceContract {
  getSummary(): Promise<DashboardSummary>;
}

export interface AuthServiceContract {
  login(payload: AuthLoginInput): Promise<AuthSession>;
  refresh(payload: AuthRefreshInput): Promise<AuthSession>;
}

export interface UserServiceContract {
  list(params?: UserQueryParams): Promise<PagedResponse<User>>;
  create(payload: UserUpsertInput): Promise<User>;
  update(id: string, payload: UserUpsertInput): Promise<User>;
  remove(id: string): Promise<User>;
}

export interface ServicesContainer {
  categoryService: CategoryServiceContract;
  customerService: CustomerServiceContract;
  supplierService: SupplierServiceContract;
  productService: ProductServiceContract;
  supplierProductService: SupplierProductServiceContract;
  addressLookupService: AddressLookupServiceContract;
  dashboardService: DashboardServiceContract;
  authService: AuthServiceContract;
  userService: UserServiceContract;
}
