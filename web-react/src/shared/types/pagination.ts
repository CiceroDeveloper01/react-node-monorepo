export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PagedResponse<T> = {
  data: T[];
  meta: PageMeta;
};

export type BaseQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
};
