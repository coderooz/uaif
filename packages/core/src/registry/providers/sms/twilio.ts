/**
 * [File Info]
 * Name: twilio.ts
 * Purpose: Twilio provider definition — SMS and communications provider
 * Module: Core Registry — Provider Data
 */

import type { ProviderDefinition } from '../../../types/index.js';

export const twilioProvider: ProviderDefinition = {
  identity: {
    id: 'twilio',
    name: 'Twilio',
    description:
      'Cloud communications platform for SMS, voice, and messaging APIs',
    website: 'https://twilio.com',
    docs: 'https://www.twilio.com/docs/usage/api',
  },
  segment: 'sms',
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
      packages: ['twilio'],
      config: {
        accountSid: 'string',
        authToken: 'string',
      },
    },
    {
      target: 'nextjs',
      versions: ['>=13.0.0'],
      status: 'SUPPORTED',
      packages: ['twilio'],
      config: {
        accountSid: 'string',
        authToken: 'string',
      },
    },
  ],
  capabilities: [
    { id: 'send-sms', name: 'Send SMS', portable: true },
    { id: 'send-bulk', name: 'Send Bulk SMS', portable: true },
    { id: 'fetch-status', name: 'Fetch Message Status', portable: true },
    { id: 'verify-signature', name: 'Verify Webhook Signature', portable: false },
  ],
  providerSpecificFeatures: [
    'Global SMS delivery',
    'WhatsApp support',
    'Voice calls',
    'Verify API (2FA)',
  ],
  adapterPackage: '@uaif/adapter-twilio',
  packages: {
    nodejs: ['twilio'],
    nextjs: ['twilio'],
    react: ['twilio'],
  },
};

export default twilioProvider;
