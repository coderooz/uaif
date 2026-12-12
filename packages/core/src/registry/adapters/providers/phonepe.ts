import type { AdapterLifecycleRecord } from '../types.js';

export const phonepeAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-phonepe',
  providerId: 'phonepe',
  providerName: 'PhonePe',
  segment: 'payments',
  adapterVersion: '0.2.0',
  contract: 'payments',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'phonepe',
    package: 'phonepe-pg-sdk-nodejs',
    supportedVersions: {
      minimum: '1.0.0',
      maximumTested: '1.1.0',
      recommended: '1.1.0',
      incompatibleVersions: ['<1.0.0'],
    },
    repository: 'https://github.com/PhonePe/phonepe-pg-sdk-nodejs',
    documentation: 'https://developer.phonepe.com/v1/docs',
    changelog: 'https://developer.phonepe.com/v1/docs/changelog',
    releaseFeed: 'https://developer.phonepe.com',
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
    'initiate-payment',
    'check-status',
    'refund-payment',
    'callback-verification',
  ],
  environment: {
    requiredVars: ['PHONEPE_MERCHANT_ID', 'PHONEPE_SALT_KEY', 'PHONEPE_SALT_INDEX'],
    optionalVars: ['PHONEPE_ENV'],
    descriptions: {
      PHONEPE_MERCHANT_ID: 'PhonePe Merchant ID provided during onboarding',
      PHONEPE_SALT_KEY: 'Salt key used for SHA256 checksum calculation',
      PHONEPE_SALT_INDEX: 'Salt key index (e.g. 1)',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [
    'Server-side only; requires Node.js runtime for SHA256 base64 payload hashing',
  ],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for Standard PG, UPI Intent, and Refund APIs',
};
