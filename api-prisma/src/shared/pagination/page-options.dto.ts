export class PageOptionsDto {
  page?: number = 1;

  limit?: number = 10;

  search?: string;

  sortBy?: string;

  sortDir?: 'asc' | 'desc' = 'asc';
}
