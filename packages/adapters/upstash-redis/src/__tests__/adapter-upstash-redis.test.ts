import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UpstashRedisCacheAdapter, createUpstashRedisAdapter } from '../index.js';

const mockGet = vi.fn();
const mockSet = vi.fn();
const mockDel = vi.fn();
const mockExists = vi.fn();
const mockTtl = vi.fn();
const mockScan = vi.fn();
const mockFlushall = vi.fn();

vi.mock('@upstash/redis', () => {
  return {
    Redis: class {
      get = mockGet;
      set = mockSet;
      del = mockDel;
      exists = mockExists;
      ttl = mockTtl;
      scan = mockScan;
      flushall = mockFlushall;
    },
  };
});

describe('UpstashRedisCacheAdapter', () => {
  const config = {
    url: 'https://test-redis.upstash.io',
    token: 'test_token_123',
    prefix: 'app',
    defaultTtl: 300,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createUpstashRedisAdapter(config);
    expect(adapter).toBeInstanceOf(UpstashRedisCacheAdapter);
    expect(adapter.metadata.id).toBe('upstash-redis');
    expect(adapter.metadata.segment).toBe('cache');
    expect(adapter.portable).toBe(true);
    expect(adapter.getRedisClient()).toBeDefined();
  });

  it('sets and gets cache keys with prefix and ttl', async () => {
    mockSet.mockResolvedValueOnce('OK');
    mockGet.mockResolvedValueOnce({ foo: 'bar' });
    mockTtl.mockResolvedValueOnce(250);

    const adapter = new UpstashRedisCacheAdapter(config);

    const setRes = await adapter.set('user:1', { foo: 'bar' }, 60);
    expect(setRes.success).toBe(true);
    expect(mockSet).toHaveBeenCalledWith('app:user:1', { foo: 'bar' }, { ex: 60 });

    const getRes = await adapter.get<{ foo: string }>('user:1');
    expect(getRes.success).toBe(true);
    expect(getRes.hit).toBe(true);
    expect(getRes.value).toEqual({ foo: 'bar' });
    expect(getRes.ttl).toBe(250);
  });

  it('returns hit false when key not found in cache', async () => {
    mockGet.mockResolvedValueOnce(null);

    const adapter = new UpstashRedisCacheAdapter(config);
    const getRes = await adapter.get('nonexistent');
    expect(getRes.success).toBe(true);
    expect(getRes.hit).toBe(false);
  });

  it('deletes, checks existence, and clears prefix keys', async () => {
    mockDel.mockResolvedValueOnce(1);
    mockExists.mockResolvedValueOnce(1);
    mockScan.mockResolvedValueOnce([0, ['app:k1', 'app:k2']]);
    mockFlushall.mockResolvedValueOnce('OK');

    const adapter = new UpstashRedisCacheAdapter(config);

    const delRes = await adapter.delete('k1');
    expect(delRes.success).toBe(true);
    expect(mockDel).toHaveBeenCalledWith('app:k1');

    const exists = await adapter.has('k1');
    expect(exists).toBe(true);

    const keys = await adapter.keys('k*');
    expect(keys).toEqual(['k1', 'k2']);

    const flushed = await adapter.flush();
    expect(flushed).toBe(true);
  });
});
