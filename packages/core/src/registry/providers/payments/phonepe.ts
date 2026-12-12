/**
 * [File Info]
 * Name: phonepe.ts
 * Purpose: PhonePe provider definition — payments provider for Indian markets
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const phonepeProvider: ProviderDefinition = {
  identity: {
    id: 'phonepe',
    name: 'PhonePe',
    description:
      'Unified payments interface supporting UPI, cards, and wallets for Indian markets',
    website: 'https://phonepe.com',
    docs: 'https://developer.phonepe.com',
  },
  segment: 'payments',
  state: 'experimental',
  targets: ['nodejs', 'nextjs', 'react'],
  runtime: {
    browser: true,
    node: true,
    'react-native': false,
  },
  requirements: {
    node: '>=18.0.0',
  },
  compatibility: [
    {
      target: 'nodejs',
      versions: ['>=18.0.0'],
      status: 'SUPPORTED',
      packages: ['@phonepe-pg/pg-sdk-node'],
      config: {
        clientId: 'string',
        clientSecret: 'string',
        merchantId: 'string',
        saltKey: 'string',
        saltIndex: 'number',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['@phonepe-pg/pg-sdk-node'],
      config: {
        clientId: 'string',
        clientSecret: 'string',
        merchantId: 'string',
        saltKey: 'string',
        saltIndex: 'number',
      },
    },
  ],
  capabilities: [
    { id: 'create-order', name: 'Create Order', portable: true },
    { id: 'process-payment', name: 'Process Payment', portable: true },
    { id: 'fetch-status', name: 'Fetch Payment Status', portable: true },
    { id: 'verify-signature', name: 'Verify Webhook Signature', portable: false },
  ],
  providerSpecificFeatures: [
    'UPI payments',
    'QR code payments',
    'Payment Links',
    'Subscriptions',
  ],
  adapterPackage: '@uaif/adapter-phonepe',
  packages: {
    nodejs: ['@phonepe-pg/pg-sdk-node'],
    nextjs: ['@phonepe-pg/pg-sdk-node'],
    react: ['@phonepe-pg/pg-sdk-node'],
  },
};

export default phonepeProvider;
