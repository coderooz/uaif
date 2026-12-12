/**
 * [File Info]
 * Name: cache.ts
 * Purpose: Framework-independent cache contract for UAIF
 * Module: Core Contracts
 *
 * UAIF Cache Contract
 *
 * Portable cache abstraction covering key-value operations, TTL management,
 * and bulk operations. Provider adapters translate these operations into
 * provider-specific SDK calls.
 *
 * TTL semantics:
 *   - All TTL values in this contract are in seconds
 *   - Adapters performing ms-to-seconds conversion must document this
 *   - A TTL of 0 means "no expiry" unless the provider interprets otherwise
 *
 * Safety notes:
 *   - keys() and flush() may be unavailable or dangerous in managed cache
 *     environments (e.g., Upstash Redis). Adapters must document limitations.
 *   - Destructive operations (flush, delete) must not be called unexpectedly.
 *
 * @module @uaif/core/contracts/cache
 */

import type { Contract, ContractMetadata } from './index.js';

// ============================================================================
// Cache Types
// ============================================================================

/** Cache input — used for set operations */
export interface CacheInput {
  /** Cache key */
  key: string;
  /** Value to store (will be serialized by the adapter) */
  value?: unknown;
  /** Time-to-live in seconds (0 = no expiry, omitted = provider default) */
  ttl?: number;
}

/** Cache result */
export interface CacheResult<T = unknown> {
  /** Whether the operation was successful */
  success: boolean;
  /** Retrieved value (for get operations) */
  value?: T;
  /** Whether the key existed (for get operations) */
  hit: boolean;
  /** Remaining TTL in seconds (when available) */
  ttl?: number;
  /** Error message (if operation failed) */
  error?: string;
}

/** Cache options — used when creating a cache adapter */
export interface CacheOptions {
  /** Key prefix for namespacing (prepended to all keys) */
  prefix?: string;
  /** Default TTL in seconds for set operations without explicit TTL */
  defaultTtl?: number;
}

// ============================================================================
// Cache Contract
// ============================================================================

/**
 * Portable cache contract.
 *
 * Operations:
 *   - get: Retrieve a value by key
 *   - set: Store a key-value pair with optional TTL
 *   - delete: Remove a key
 *   - has: Check if a key exists
 *   - ttl: Get remaining TTL for a key
 *   - expire: Set TTL on an existing key
 *   - keys: List keys matching a pattern (may be unavailable in managed environments)
 *   - flush: Clear all keys (dangerous — use with caution)
 *
 * Provider-specific limitations:
 *   - Upstash Redis: keys() uses SCAN under the hood; flush() uses FLUSHALL
 *   - Memcached: keys() not natively supported; flush() clears entire namespace
 *   - Some managed providers may not support keys() or flush()
 */
export interface CacheContract extends Contract<CacheInput, CacheResult> {
  /** Retrieve a value by key */
  get<T = unknown>(key: string): Promise<CacheResult<T>>;
  /** Store a key-value pair with optional TTL (seconds) */
  set(key: string, value: unknown, ttl?: number): Promise<CacheResult>;
  /** Remove a key */
  delete(key: string): Promise<CacheResult>;
  /** Check if a key exists */
  has(key: string): Promise<boolean>;
  /** Get remaining TTL in seconds (-1 = no expiry, -2 = key not found) */
  ttl(key: string): Promise<number>;
  /** Set TTL on an existing key */
  expire(key: string, seconds: number): Promise<boolean>;
  /** List keys matching a pattern (may be unavailable or expensive) */
  keys(pattern?: string): Promise<string[]>;
  /** Clear all keys (dangerous — use with caution) */
  flush(): Promise<boolean>;
}
