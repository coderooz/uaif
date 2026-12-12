import type { AdapterLifecycleRecord } from '../types.js';

export const mongodbAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-mongodb',
  providerId: 'mongodb',
  providerName: 'MongoDB',
  segment: 'database',
  adapterVersion: '0.2.0',
  contract: 'database',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'mongodb',
    package: 'mongodb',
    supportedVersions: {
      minimum: '6.0.0',
      maximumTested: '6.12.0',
      recommended: '6.12.0',
      incompatibleVersions: ['<6.0.0'],
    },
    repository: 'https://github.com/mongodb/node-mongodb-native',
    documentation: 'https://www.mongodb.com/docs/drivers/node/current/',
    changelog: 'https://github.com/mongodb/node-mongodb-native/releases',
    releaseFeed: 'https://registry.npmjs.org/mongodb',
  },
  runtime: {
    node: '>=18.0.0',
    browser: false,
    reactNative: false,
    edge: false,
  },
  frameworks: {
    nextjs: '>=13.0.0',
    express: '>=4.0.0',
  },
  capabilities: [
    'crud-operations',
    'filter-queries',
    'pagination',
    'sorting',
    'counting',
    'connection-pooling',
  ],
  environment: {
    requiredVars: ['MONGODB_URI'],
    optionalVars: ['MONGODB_DB_NAME'],
    descriptions: {
      MONGODB_URI: 'MongoDB connection string (e.g. mongodb+srv://...)',
      MONGODB_DB_NAME: 'Default database name to connect to',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [
    'Server-side only; requires TCP socket support, incompatible with pure edge runtimes',
  ],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for document CRUD and query filter conversion',
};
