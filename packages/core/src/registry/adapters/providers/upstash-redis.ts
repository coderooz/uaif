import type { AdapterLifecycleRecord } from '../types.js';

export const upstashRedisAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-upstash-redis',
  providerId: 'upstash-redis',
  providerName: 'Upstash Redis',
  segment: 'cache',
  adapterVersion: '0.2.0',
  contract: 'cache',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'upstash',
    package: '@upstash/redis',
    supportedVersions: {
      minimum: '1.28.0',
      maximumTested: '1.34.3',
      recommended: '1.34.3',
      incompatibleVersions: ['<1.28.0'],
    },
    repository: 'https://github.com/upstash/upstash-redis',
    documentation: 'https://upstash.com/docs/redis/overall/getstarted',
    changelog: 'https://github.com/upstash/upstash-redis/releases',
    releaseFeed: 'https://registry.npmjs.org/@upstash/redis',
  },
  runtime: {
    node: '>=18.0.0',
    browser: true,
    reactNative: true,
    edge: true,
  },
  frameworks: {
    nextjs: '>=13.0.0',
    react: '>=18.0.0',
    expo: '>=48.0.0',
    remix: '>=2.0.0',
  },
  capabilities: [
    'get-set',
    'ttl-expiration',
    'delete-key',
    'has-key',
    'clear-cache',
    'serverless-http-transport',
  ],
  environment: {
    requiredVars: ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    optionalVars: [],
    descriptions: {
      UPSTASH_REDIS_REST_URL: 'REST API endpoint URL for Upstash Redis cluster',
      UPSTASH_REDIS_REST_TOKEN: 'Bearer access token for authentication',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for serverless HTTP caching with sub-millisecond edge latency',
};
