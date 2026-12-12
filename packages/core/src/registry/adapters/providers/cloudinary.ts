import type { AdapterLifecycleRecord } from '../types.js';

export const cloudinaryAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-cloudinary',
  providerId: 'cloudinary',
  providerName: 'Cloudinary',
  segment: 'storage',
  adapterVersion: '0.2.0',
  contract: 'storage',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'cloudinary',
    package: 'cloudinary',
    supportedVersions: {
      minimum: '2.0.0',
      maximumTested: '2.5.1',
      recommended: '2.5.1',
      incompatibleVersions: ['<2.0.0'],
    },
    repository: 'https://github.com/cloudinary/cloudinary_npm',
    documentation: 'https://cloudinary.com/documentation/node_integration',
    changelog: 'https://github.com/cloudinary/cloudinary_npm/releases',
    releaseFeed: 'https://registry.npmjs.org/cloudinary',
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
    'file-upload',
    'file-delete',
    'url-generation',
    'image-transformations',
    'asset-metadata',
  ],
  environment: {
    requiredVars: ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'],
    optionalVars: ['CLOUDINARY_URL'],
    descriptions: {
      CLOUDINARY_CLOUD_NAME: 'Cloudinary account cloud name',
      CLOUDINARY_API_KEY: 'Public API key identifier',
      CLOUDINARY_API_SECRET: 'Private API secret for server-side upload signing',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for image and video asset uploads and URL generation',
};
