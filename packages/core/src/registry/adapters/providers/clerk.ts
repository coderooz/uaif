import type { AdapterLifecycleRecord } from '../types.js';

export const clerkAdapterRecord: AdapterLifecycleRecord = {
  packageName: '@uaif/adapter-clerk',
  providerId: 'clerk',
  providerName: 'Clerk',
  segment: 'auth',
  adapterVersion: '0.2.0',
  contract: 'auth',
  contractVersion: '^0.2.0',
  adapterApiVersion: '1',
  upstream: {
    provider: 'clerk',
    package: '@clerk/backend',
    supportedVersions: {
      minimum: '1.0.0',
      maximumTested: '1.23.0',
      recommended: '1.23.0',
      incompatibleVersions: ['<1.0.0'],
    },
    repository: 'https://github.com/clerk/javascript',
    documentation: 'https://clerk.com/docs',
    changelog: 'https://github.com/clerk/javascript/releases',
    releaseFeed: 'https://registry.npmjs.org/@clerk/backend',
  },
  runtime: {
    node: '>=18.0.0',
    browser: true,
    reactNative: true,
    edge: true,
  },
  frameworks: {
    nextjs: '>=13.0.0',
    react: '>=18.0.0',
    expo: '>=48.0.0',
    remix: '>=2.0.0',
  },
  capabilities: [
    'session-management',
    'user-profile',
    'oauth-providers',
    'jwt-validation',
    'multi-factor-auth',
  ],
  environment: {
    requiredVars: ['CLERK_SECRET_KEY'],
    optionalVars: ['CLERK_PUBLISHABLE_KEY', 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY'],
    descriptions: {
      CLERK_SECRET_KEY: 'Backend API key used for server-side auth validation',
      CLERK_PUBLISHABLE_KEY: 'Frontend publishable key for client-side Clerk session mounting',
    },
  },
  deprecatedApis: [],
  knownIncompatibilities: [],
  lastVerifiedDate: '2026-11-10T12:00:00.000Z',
  verificationStatus: 'VERIFIED',
  notes: 'Verified across React, Next.js App Router, and Expo mobile bridges',
};
