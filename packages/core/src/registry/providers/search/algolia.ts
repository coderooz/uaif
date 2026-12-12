/**
 * [File Info]
 * Name: algolia.ts
 * Purpose: Algolia provider definition — hosted search provider
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const algoliaProvider: ProviderDefinition = {
  identity: {
    id: 'algolia',
    name: 'Algolia',
    description:
      'Hosted search and discovery platform with typo-tolerant, instant results',
    website: 'https://algolia.com',
    docs: 'https://www.algolia.com/doc/',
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
      packages: ['algoliasearch'],
      config: {
        appId: 'string',
        apiKey: 'string',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['algoliasearch'],
      config: {
        appId: 'string',
        apiKey: 'string',
      },
    },
    {
      target: 'react',
      versions: ['>=18.0.0'],
      status: 'SUPPORTED',
      packages: ['algoliasearch'],
      config: {
        appId: 'string',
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
    'Instant search',
    'Typo tolerance',
    'Faceted search',
    'Analytics',
    'A/B testing',
  ],
  adapterPackage: '@uaif/adapter-algolia',
  packages: {
    nodejs: ['algoliasearch'],
    nextjs: ['algoliasearch'],
    react: ['algoliasearch'],
  },
};

export default algoliaProvider;
