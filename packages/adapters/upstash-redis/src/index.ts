import type {
  CacheContract,
  CacheResult,
  ContractMetadata,
} from '@uaif/core';

import { Redis } from '@upstash/redis';

export interface UpstashRedisAdapterConfig {
  url: string;
  token: string;
  prefix?: string;
  defaultTtl?: number;
}

export class UpstashRedisCacheAdapter implements CacheContract {
  readonly metadata: ContractMetadata = {
    id: 'upstash-redis',
    version: '0.1.0',
    segment: 'cache',
    description: 'Upstash Redis cache adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route', 'server-action', 'middleware'],
  };

  readonly portable = true;

  private config: UpstashRedisAdapterConfig;
  private redis: Redis;

  constructor(config: UpstashRedisAdapterConfig) {
    this.config = config;
    this.redis = new Redis({
      url: config.url,
      token: config.token,
    });
  }

  private prefixedKey(key: string): string {
    return this.config.prefix ? `${this.config.prefix}:${key}` : key;
  }

  async get<T = unknown>(key: string): Promise<CacheResult<T>> {
    try {
      const value = await this.redis.get<T>(this.prefixedKey(key));

      if (value === null) {
        return {
          success: true,
          hit: false,
        };
      }

      const ttlSeconds = await this.redis.ttl(this.prefixedKey(key));

      return {
        success: true,
        value,
        hit: true,
        ttl: ttlSeconds >= 0 ? ttlSeconds : undefined,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        hit: false,
        error: err.message,
      };
    }
  }

  async set(key: string, value: unknown, ttl?: number): Promise<CacheResult> {
    try {
      const effectiveTtl = ttl || this.config.defaultTtl;

      if (effectiveTtl && effectiveTtl > 0) {
        await this.redis.set(this.prefixedKey(key), value, { ex: effectiveTtl });
      } else {
        await this.redis.set(this.prefixedKey(key), value);
      }

      return {
        success: true,
        hit: false,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        hit: false,
        error: err.message,
      };
    }
  }

  async delete(key: string): Promise<CacheResult> {
    try {
      await this.redis.del(this.prefixedKey(key));

      return {
        success: true,
        hit: false,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        hit: false,
        error: err.message,
      };
    }
  }

  async has(key: string): Promise<boolean> {
    try {
      const exists = await this.redis.exists(this.prefixedKey(key));
      return exists === 1;
    } catch {
      return false;
    }
  }

  async ttl(key: string): Promise<number> {
    try {
      const ttlValue = await this.redis.ttl(this.prefixedKey(key));
      return ttlValue;
    } catch {
      return -2;
    }
  }

  async expire(key: string, seconds: number): Promise<boolean> {
    try {
      const result = await this.redis.expire(this.prefixedKey(key), seconds);
      return result === 1;
    } catch {
      return false;
    }
  }

  async keys(pattern?: string): Promise<string[]> {
    try {
      const searchPattern = this.config.prefix
        ? `${this.config.prefix}:${pattern || '*'}`
        : pattern || '*';

      const keys: string[] = [];
      let cursor = 0;

      do {
        const result = await this.redis.scan(cursor, {
          match: searchPattern,
          count: 100,
        });
        cursor = typeof result[0] === 'string' ? parseInt(result[0], 10) || 0 : result[0];
        keys.push(...result[1]);
      } while (cursor !== 0);

      if (this.config.prefix) {
        return keys.map((k) => k.substring(this.config.prefix!.length + 1));
      }

      return keys;
    } catch {
      return [];
    }
  }

  async flush(): Promise<boolean> {
    try {
      await this.redis.flushall();
      return true;
    } catch {
      return false;
    }
  }

  getRedisClient(): Redis {
    return this.redis;
  }
}

export function createUpstashRedisAdapter(
  config: UpstashRedisAdapterConfig,
): UpstashRedisCacheAdapter {
  return new UpstashRedisCacheAdapter(config);
}
