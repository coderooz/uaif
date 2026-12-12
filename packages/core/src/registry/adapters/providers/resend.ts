import type { AdapterLifecycleRecord } from '../types.js';

export const resendAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-resend',
  providerId: 'resend',
  providerName: 'Resend',
  segment: 'email',
  adapterVersion: '0.2.0',
  contract: 'email',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'resend',
    package: 'resend',
    supportedVersions: {
      minimum: '3.0.0',
      maximumTested: '4.1.1',
      recommended: '4.1.1',
      incompatibleVersions: ['<3.0.0'],
    },
    repository: 'https://github.com/resend/resend-node',
    documentation: 'https://resend.com/docs/api-reference/introduction',
    changelog: 'https://github.com/resend/resend-node/releases',
    releaseFeed: 'https://registry.npmjs.org/resend',
  },
  runtime: {
    node: '>=18.0.0',
    browser: false,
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
    'send-email',
    'send-batch',
    'html-and-text',
    'attachments',
    'custom-headers',
    'tags',
  ],
  environment: {
    requiredVars: ['RESEND_API_KEY'],
    optionalVars: ['RESEND_FROM_EMAIL'],
    descriptions: {
      RESEND_API_KEY: 'Resend API authentication key',
      RESEND_FROM_EMAIL: 'Default sender email address',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for single and batch email dispatch in Node.js and Edge runtimes',
};
