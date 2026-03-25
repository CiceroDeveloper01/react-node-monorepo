import { PagedResponseDto } from '../pagination/paged-response.dto';

export interface ICrudService<TCreate, TUpdate, TQuery, TResult, TId = string> {
  create(dto: TCreate): Promise<TResult>;
  findAll(query: TQuery): Promise<PagedResponseDto<TResult>>;
  findOne(id: TId): Promise<TResult>;
  update(id: TId, dto: TUpdate): Promise<TResult>;
  remove(id: TId): Promise<TResult>;
}