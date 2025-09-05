
import { LRUCache } from 'lru-cache';

interface CacheOptions {
  max: number;
  ttl: number;
  updateAgeOnGet?: boolean;
}

export class CacheService {
  private cache: LRUCache<string, any>;

  constructor(options: CacheOptions = { max: 100, ttl: 1000 * 60 * 5 }) {
    this.cache = new LRUCache(options);
  }

  get<T>(key: string): T | undefined {
    return this.cache.get(key);
  }

  set<T>(key: string, value: T, ttl?: number): void {
    this.cache.set(key, value, { ttl });
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  size(): number {
    return this.cache.size;
  }

  // API response caching
  async getCachedApiResponse<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 1000 * 60 * 5
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== undefined) {
      return cached;
    }

    const response = await fetcher();
    this.set(key, response, ttl);
    return response;
  }

  // Static asset caching
  cacheStaticAsset(url: string, data: any): void {
    const key = `static:${url}`;
    this.set(key, data, 1000 * 60 * 60 * 24); // 24 hours
  }

  getCachedStaticAsset(url: string): any {
    const key = `static:${url}`;
    return this.get(key);
  }
}

// Singleton instance
export const cacheService = new CacheService();
