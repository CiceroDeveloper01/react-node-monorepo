export interface CacheServicePort {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  delMany(keys: string[]): Promise<void>;
  delByPrefix(prefix: string): Promise<void>;
  increment(key: string, ttlSeconds: number): Promise<number>;
}
