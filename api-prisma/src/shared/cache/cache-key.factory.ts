type CachePrimitive = string | number | boolean | Date | null | undefined;
type CacheValue = CachePrimitive | CachePrimitive[] | Record<string, unknown>;

function normalizeValue(value: CacheValue): string | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    const normalized = value
      .map((item) => normalizeValue(item))
      .filter((item): item is string => Boolean(item));

    return normalized.length > 0 ? normalized.join(',') : null;
  }

  if (typeof value === 'object') {
    return buildQueryCacheKey('', value).replace(/^:/, '') || null;
  }

  return String(value);
}

export function buildQueryCacheKey(
  prefix: string,
  query: Record<string, unknown> | undefined,
): string {
  const params = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => {
      const normalized = normalizeValue(value as CacheValue);
      return normalized ? `${key}=${encodeURIComponent(normalized)}` : null;
    })
    .filter((part): part is string => Boolean(part));

  return params.length > 0 ? `${prefix}${params.join(':')}` : prefix.slice(0, -1);
}
