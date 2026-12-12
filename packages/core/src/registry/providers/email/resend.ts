/**
 * [File Info]
 * Name: resend.ts
 * Purpose: Resend provider definition — transactional email provider
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const resendProvider: ProviderDefinition = {
  identity: {
    id: 'resend',
    name: 'Resend',
    description:
      'Modern email API for developers with React Email support and excellent deliverability',
    website: 'https://resend.com',
    docs: 'https://resend.com/docs',
  },
  segment: 'email',
  state: 'stable',
  targets: ['nodejs', 'nextjs', 'react'],
  runtime: {
    browser: false,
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
      packages: ['resend'],
      config: {
        apiKey: 'string',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['resend'],
      config: {
        apiKey: 'string',
      },
    },
  ],
  capabilities: [
    { id: 'send-email', name: 'Send Email', portable: true },
    { id: 'send-bulk', name: 'Send Bulk Email', portable: true },
    { id: 'list-emails', name: 'List Emails', portable: true },
    { id: 'get-email', name: 'Get Email', portable: true },
  ],
  providerSpecificFeatures: [
    'React Email support',
    'Email analytics',
    'Custom domains',
    'API keys with scopes',
  ],
  adapterPackage: '@uaif/adapter-resend',
  packages: {
    nodejs: ['resend'],
    nextjs: ['resend'],
    react: ['resend'],
  },
};

export default resendProvider;
