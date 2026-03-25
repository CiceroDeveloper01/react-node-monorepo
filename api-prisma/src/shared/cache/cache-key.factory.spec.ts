import { buildQueryCacheKey } from './cache-key.factory';

describe('buildQueryCacheKey', () => {
  it('should build deterministic cache key from query params', () => {
    const key = buildQueryCacheKey('customers:list:', {
      sortDir: 'asc',
      page: 1,
      search: 'joao',
      limit: 10,
      sortBy: 'name',
    });

    expect(key).toBe('customers:list:limit=10:page=1:search=joao:sortBy=name:sortDir=asc');
  });

  it('should ignore undefined and empty query params', () => {
    const key = buildQueryCacheKey('products:list:', {
      page: 1,
      limit: 10,
      search: '',
      categoryId: undefined,
    });

    expect(key).toBe('products:list:limit=10:page=1');
  });
});
