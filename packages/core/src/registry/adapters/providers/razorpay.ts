import type { AdapterLifecycleRecord } from '../types.js';

export const razorpayAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-razorpay',
  providerId: 'razorpay',
  providerName: 'Razorpay',
  segment: 'payments',
  adapterVersion: '0.2.0',
  contract: 'payments',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'razorpay',
    package: 'razorpay',
    supportedVersions: {
      minimum: '2.9.0',
      maximumTested: '2.9.5',
      recommended: '2.9.5',
      incompatibleVersions: ['<2.9.0'],
    },
    repository: 'https://github.com/razorpay/razorpay-node',
    documentation: 'https://razorpay.com/docs/api',
    changelog: 'https://github.com/razorpay/razorpay-node/releases',
    releaseFeed: 'https://registry.npmjs.org/razorpay',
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
    'create-order',
    'verify-payment-signature',
    'refund-payment',
    'fetch-payment',
  ],
  environment: {
    requiredVars: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'],
    optionalVars: ['RAZORPAY_WEBHOOK_SECRET'],
    descriptions: {
      RAZORPAY_KEY_ID: 'Razorpay API key identifier',
      RAZORPAY_KEY_SECRET: 'Razorpay secret key for server API authorization',
      RAZORPAY_WEBHOOK_SECRET: 'Webhook signature validation secret',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [
    'Server-side only; requires Node.js runtime for HMAC-SHA256 signature verification',
  ],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for Indian payment ecosystem, UPI, cards, and netbanking',
};
