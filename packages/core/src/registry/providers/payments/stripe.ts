/**
 * [File Info]
 * Name: stripe.ts
 * Purpose: Stripe provider definition — global payments provider
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const stripeProvider: ProviderDefinition = {
  identity: {
    id: 'stripe',
    name: 'Stripe',
    description:
      'Global payment processing platform supporting cards, wallets, and local payment methods',
    website: 'https://stripe.com',
    docs: 'https://stripe.com/docs/api',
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
      packages: ['stripe'],
      config: {
        secretKey: 'string',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['stripe'],
      config: {
        secretKey: 'string (server only)',
        publishableKey: 'string (client)',
      },
    },
    {
      target: 'react',
      versions: ['>=18.0.0'],
      status: 'SUPPORTED',
      packages: ['stripe'],
      config: {
        publishableKey: 'string',
      },
    },
  ],
  capabilities: [
    { id: 'create-checkout-session', name: 'Create Checkout Session', portable: true },
    { id: 'create-payment-intent', name: 'Create Payment Intent', portable: true },
    { id: 'process-payment', name: 'Process Payment', portable: true },
    { id: 'refund', name: 'Refund', portable: true },
    { id: 'fetch-status', name: 'Fetch Payment Status', portable: true },
    { id: 'create-customer', name: 'Create Customer', portable: true },
    { id: 'verify-signature', name: 'Verify Webhook Signature', portable: false },
  ],
  providerSpecificFeatures: [
    'Stripe Checkout',
    'Stripe Elements',
    'Payment Links',
    'Subscriptions',
    'Connect (marketplace)',
  ],
  adapterPackage: '@uaif/adapter-stripe',
  packages: {
    nodejs: ['stripe'],
    nextjs: ['stripe'],
    react: ['stripe'],
    express: ['stripe'],
  },
};

export default stripeProvider;
