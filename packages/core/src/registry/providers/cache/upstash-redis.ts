/**
 * [File Info]
 * Name: upstash-redis.ts
 * Purpose: Upstash Redis provider definition — serverless Redis cache provider
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const upstashRedisProvider: ProviderDefinition = {
  identity: {
    id: 'upstash-redis',
    name: 'Upstash Redis',
    description:
      'Serverless Redis with per-request pricing, perfect for edge and serverless environments',
    website: 'https://upstash.com',
    docs: 'https://upstash.com/docs/redis',
  },
  segment: 'cache',
  state: 'stable',
  targets: ['nodejs', 'nextjs', 'react', 'edge'],
  runtime: {
    browser: true,
    node: true,
    'react-native': true,
  },
  requirements: {
    node: '>=18.0.0',
  },
  compatibility: [
    {
      target: 'nodejs',
      versions: ['>=18.0.0'],
      status: 'SUPPORTED',
      packages: ['@upstash/redis'],
      config: {
        url: 'string',
        token: 'string',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['@upstash/redis'],
      config: {
        url: 'string',
        token: 'string',
      },
    },
    {
      target: 'edge',
      versions: ['>=1.0.0'],
      status: 'SUPPORTED',
      packages: ['@upstash/redis'],
      config: {
        url: 'string',
        token: 'string',
      },
    },
  ],
  capabilities: [
    { id: 'get', name: 'Get', portable: true },
    { id: 'set', name: 'Set', portable: true },
    { id: 'delete', name: 'Delete', portable: true },
    { id: 'exists', name: 'Exists', portable: true },
    { id: 'expire', name: 'Expire', portable: true },
    { id: 'ttl', name: 'TTL', portable: true },
    { id: 'increment', name: 'Increment', portable: true },
    { id: 'decrement', name: 'Decrement', portable: true },
  ],
  providerSpecificFeatures: [
    'HTTP/REST based Redis client',
    'Serverless-first design',
    'Global replication',
    'Built-in rate limiting',
  ],
  adapterPackage: '@uaif/adapter-upstash-redis',
  packages: {
    nodejs: ['@upstash/redis'],
    nextjs: ['@upstash/redis'],
    react: ['@upstash/redis'],
    edge: ['@upstash/redis'],
  },
};

export default upstashRedisProvider;
