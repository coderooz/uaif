import type { AdapterLifecycleRecord } from '../types.js';

export const firebaseAuthAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-firebase-auth',
  providerId: 'firebase-auth',
  providerName: 'Firebase Auth',
  segment: 'auth',
  adapterVersion: '0.2.0',
  contract: 'auth',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'firebase',
    package: 'firebase-admin',
    supportedVersions: {
      minimum: '11.11.0',
      maximumTested: '12.7.0',
      recommended: '12.7.0',
      incompatibleVersions: ['<11.11.0'],
    },
    repository: 'https://github.com/firebase/firebase-admin-node',
    documentation: 'https://firebase.google.com/docs/auth/admin',
    changelog: 'https://github.com/firebase/firebase-admin-node/releases',
    releaseFeed: 'https://registry.npmjs.org/firebase-admin',
  },
  runtime: {
    node: '>=18.0.0',
    browser: true,
    reactNative: true,
    edge: false,
  },
  frameworks: {
    nextjs: '>=13.0.0',
    react: '>=18.0.0',
    expo: '>=48.0.0',
    express: '>=4.0.0',
  },
  capabilities: [
    'user-authentication',
    'token-verification',
    'custom-claims',
    'user-management',
    'session-cookies',
  ],
  environment: {
    requiredVars: ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY'],
    optionalVars: ['FIREBASE_DATABASE_URL'],
    descriptions: {
      FIREBASE_PROJECT_ID: 'GCP/Firebase project identifier',
      FIREBASE_CLIENT_EMAIL: 'Service account email address',
      FIREBASE_PRIVATE_KEY: 'Service account RSA private key',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified for Firebase Admin token validation and user profile management',
};
