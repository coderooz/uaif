import type { AdapterLifecycleRecord } from '../types.js';

export const stripeAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-stripe',
  providerId: 'stripe',
  providerName: 'Stripe',
  segment: 'payments',
  adapterVersion: '0.2.0',
  contract: 'payments',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'stripe',
    package: 'stripe',
    supportedVersions: {
      minimum: '14.0.0',
      maximumTested: '17.5.0',
      recommended: '17.5.0',
      incompatibleVersions: ['<14.0.0'],
    },
    apiVersion: '2024-06-20',
    repository: 'https://github.com/stripe/stripe-node',
    documentation: 'https://stripe.com/docs/api',
    changelog: 'https://github.com/stripe/stripe-node/releases',
    releaseFeed: 'https://registry.npmjs.org/stripe',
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
    remix: '>=2.0.0',
  },
  capabilities: [
    'create-payment-intent',
    'confirm-payment',
    'refund-payment',
    'webhook-verification',
    'customer-management',
  ],
  environment: {
    requiredVars: ['STRIPE_SECRET_KEY'],
    optionalVars: ['STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET'],
    descriptions: {
      STRIPE_SECRET_KEY: 'Secret API key used on the server for Stripe API calls',
      STRIPE_PUBLISHABLE_KEY: 'Publishable key for client-side Stripe Elements',
      STRIPE_WEBHOOK_SECRET: 'Webhook signing secret for verifying Stripe event signatures',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [
    'Requires Node.js crypto module or Web Crypto API for webhook signature verification',
  ],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified in Next.js Server Components, Route Handlers, and Express webhooks',
};
