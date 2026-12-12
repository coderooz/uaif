/**
 * [File Info]
 * Name: meilisearch.ts
 * Purpose: Meilisearch provider definition — open-source search engine provider
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const meilisearchProvider: ProviderDefinition = {
  identity: {
    id: 'meilisearch',
    name: 'Meilisearch',
    description:
      'Open-source, lightning-fast search engine with typo tolerance and instant results',
    website: 'https://meilisearch.com',
    docs: 'https://www.meilisearch.com/docs',
  },
  segment: 'search',
  state: 'stable',
  targets: ['nodejs', 'nextjs', 'react'],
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
      packages: ['meilisearch'],
      config: {
        host: 'string',
        apiKey: 'string',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['meilisearch'],
      config: {
        host: 'string',
        apiKey: 'string',
      },
    },
    {
      target: 'react',
      versions: ['>=18.0.0'],
      status: 'SUPPORTED',
      packages: ['meilisearch'],
      config: {
        host: 'string',
        apiKey: 'string',
      },
    },
  ],
  capabilities: [
    { id: 'search', name: 'Search', portable: true },
    { id: 'index-document', name: 'Index Document', portable: true },
    { id: 'delete-document', name: 'Delete Document', portable: true },
    { id: 'batch', name: 'Batch Operations', portable: true },
  ],
  providerSpecificFeatures: [
    'Typo tolerance',
    'Filterable attributes',
    'Sortable attributes',
    'Faceted search',
    'Multi-index search',
    'Tenant tokens',
  ],
  adapterPackage: '@uaif/adapter-meilisearch',
  packages: {
    nodejs: ['meilisearch'],
    nextjs: ['meilisearch'],
    react: ['meilisearch'],
  },
};

export default meilisearchProvider;
