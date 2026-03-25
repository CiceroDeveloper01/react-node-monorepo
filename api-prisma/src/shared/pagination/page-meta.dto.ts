export class PageMetaDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;

  constructor(args: { page: number; limit: number; total: number }) {
    this.page = args.page;
    this.limit = args.limit;
    this.total = args.total;
    this.totalPages = Math.max(1, Math.ceil(args.total / args.limit));
  }
}