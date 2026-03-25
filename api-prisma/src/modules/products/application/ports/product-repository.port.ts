import { RepositoryPort } from '../../../../shared/contracts/repository.port';

export type CreateProductData = {
  name: string;
  categoryId: string;
};

export type UpdateProductData = {
  name?: string;
  categoryId?: string;
};

export type ProductPagedQuery = {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortDir?: 'asc' | 'desc';
};

export type ProductWithCategory = {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  createdAt: Date;
  updatedAt: Date;
};

export interface ProductRepositoryPort
  extends RepositoryPort<
    ProductWithCategory,
    CreateProductData,
    UpdateProductData,
    ProductPagedQuery
  > {
  findByName(name: string): Promise<ProductWithCategory | null>;
}
