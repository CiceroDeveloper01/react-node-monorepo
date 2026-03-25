import { PageMetaDto } from './page-meta.dto';

export class PagedResponseDto<T> {
  data: T[];
  meta: PageMetaDto;

  constructor(args: { data: T[]; meta: PageMetaDto }) {
    this.data = args.data;
    this.meta = args.meta;
  }
}