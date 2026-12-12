import type { AdapterLifecycleRecord } from '../types.js';

export const twilioAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-twilio',
  providerId: 'twilio',
  providerName: 'Twilio',
  segment: 'sms',
  adapterVersion: '0.2.0',
  contract: 'sms',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'twilio',
    package: 'twilio',
    supportedVersions: {
      minimum: '4.20.0',
      maximumTested: '5.4.3',
      recommended: '5.4.3',
      incompatibleVersions: ['<4.20.0'],
    },
    apiVersion: '2010-04-01',
    repository: 'https://github.com/twilio/twilio-node',
    documentation: 'https://www.twilio.com/docs/libraries/node',
    changelog: 'https://github.com/twilio/twilio-node/releases',
    releaseFeed: 'https://registry.npmjs.org/twilio',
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
    'send-sms',
    'send-bulk-sms',
    'delivery-status',
    'media-url-mms',
  ],
  environment: {
    requiredVars: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'],
    optionalVars: ['TWILIO_MESSAGING_SERVICE_SID'],
    descriptions: {
      TWILIO_ACCOUNT_SID: 'Twilio Account identifier SID',
      TWILIO_AUTH_TOKEN: 'Twilio secret auth token for REST API calls',
      TWILIO_FROM_NUMBER: 'Configured sender phone number in E.164 format',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for SMS delivery and recipient tracking',
};
