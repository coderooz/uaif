import type { AdapterLifecycleRecord } from '../types.js';

export const meilisearchAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-meilisearch',
  providerId: 'meilisearch',
  providerName: 'Meilisearch',
  segment: 'search',
  adapterVersion: '0.2.0',
  contract: 'search',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'meilisearch',
    package: 'meilisearch',
    supportedVersions: {
      minimum: '0.35.0',
      maximumTested: '0.43.0',
      recommended: '0.43.0',
      incompatibleVersions: ['<0.35.0'],
    },
    repository: 'https://github.com/meilisearch/meilisearch-js',
    documentation: 'https://www.meilisearch.com/docs/reference/api/overview',
    changelog: 'https://github.com/meilisearch/meilisearch-js/releases',
    releaseFeed: 'https://registry.npmjs.org/meilisearch',
  },
  runtime: {
    node: '>=18.0.0',
    browser: true,
    reactNative: false,
    edge: true,
  },
  frameworks: {
    nextjs: '>=13.0.0',
    react: '>=18.0.0',
    express: '>=4.0.0',
  },
  capabilities: [
    'search-queries',
    'index-document',
    'batch-index',
    'delete-document',
    'clear-index',
    'typo-tolerance',
  ],
  environment: {
    requiredVars: ['MEILISEARCH_HOST', 'MEILISEARCH_API_KEY', 'MEILISEARCH_INDEX'],
    optionalVars: [],
    descriptions: {
      MEILISEARCH_HOST: 'URL of the Meilisearch instance (e.g. http://127.0.0.1:7700)',
      MEILISEARCH_API_KEY: 'API master key or index-specific API key',
      MEILISEARCH_INDEX: 'Target index name',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for full-text search with typo tolerance and instant filtering',
};
