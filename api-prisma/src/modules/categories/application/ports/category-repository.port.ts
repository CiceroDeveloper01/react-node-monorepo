import { RepositoryPort } from '../../../../shared/contracts/repository.port';
import { Category } from '../../domain/entities/category.entity';

export type CategoryPagedQuery = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortDir?: 'asc' | 'desc';
};

export interface CategoryRepositoryPort
  extends RepositoryPort<Category, { name: string }, { name?: string }, CategoryPagedQuery> {
  findByName(name: string): Promise<Category | null>;
}
