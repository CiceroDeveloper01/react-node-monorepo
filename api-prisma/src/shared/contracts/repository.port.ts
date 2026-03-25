import { PagedResponseDto } from '../pagination/paged-response.dto';

export interface RepositoryPort<TEntity, TCreate, TUpdate, TQuery> {
  create(data: TCreate): Promise<TEntity>;
  findAll(query: TQuery): Promise<PagedResponseDto<TEntity>>;
  findById(id: string): Promise<TEntity | null>;
  update(id: string, data: TUpdate): Promise<TEntity>;
  delete(id: string): Promise<TEntity>;
}
