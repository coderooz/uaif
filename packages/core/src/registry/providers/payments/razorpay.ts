/**
 * [File Info]
 * Name: razorpay.ts
 * Purpose: Razorpay provider definition — payments provider for Node.js/React/Next.js
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const razorpayProvider: ProviderDefinition = {
  identity: {
    id: 'razorpay',
    name: 'Razorpay',
    description:
      'Full-stack payments platform supporting UPI, cards, wallets, and net banking for Indian markets',
    website: 'https://razorpay.com',
    docs: 'https://razorpay.com/docs/api',
  },
  segment: 'payments',
  state: 'stable',
  targets: ['nodejs', 'react', 'nextjs', 'express'],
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
      packages: ['razorpay'],
      config: {
        key_id: 'string',
        key_secret: 'string',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['razorpay'],
      config: {
        key_id: 'string',
        key_secret: 'string',
      },
    },
    {
      target: 'react',
      versions: ['>=18.0.0'],
      status: 'SUPPORTED',
      packages: ['razorpay'],
      config: {
        key_id: 'string (server only)',
      },
    },
  ],
  capabilities: [
    { id: 'create-order', name: 'Create Order', portable: true },
    { id: 'capture-payment', name: 'Capture Payment', portable: true },
    { id: 'process-payment', name: 'Process Payment', portable: true },
    { id: 'refund', name: 'Refund', portable: true },
    { id: 'fetch-status', name: 'Fetch Payment Status', portable: true },
    { id: 'verify-signature', name: 'Verify Webhook Signature', portable: false },
  ],
  providerSpecificFeatures: [
    'UPI payments',
    'Card tokenization',
    'Subscription management',
    'Payment Links',
    'Smart Collect (virtual accounts)',
  ],
  adapterPackage: '@uaif/adapter-razorpay',
  packages: {
    nodejs: ['razorpay'],
    nextjs: ['razorpay'],
    react: ['razorpay'],
    express: ['razorpay'],
  },
};

export default razorpayProvider;
