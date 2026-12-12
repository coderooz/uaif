/**
 * [File Info]
 * Name: types.ts
 * Purpose: TypeScript types for UAIF Adapter Lifecycle and Versioning Metadata
 * Module: Core Registry — Adapters
 */

import type { IntegrationSegment } from '../../types/index.js';

export type AdapterVerificationStatus =
  | 'VERIFIED'
  | 'COMPATIBLE'
  | 'DEPRECATED'
  | 'INCOMPATIBLE'
  | 'UNKNOWN'
  | 'BLOCKED';

export interface UpstreamVersionConstraints {
  /** Minimum supported SDK version */
  minimum: string;
  /** Maximum SDK version tested and verified */
  maximumTested: string;
  /** Recommended SDK version */
  recommended?: string;
  /** Known breaking SDK versions */
  incompatibleVersions?: string[];
}

export interface UpstreamSourceInfo {
  /** Upstream provider identifier */
  provider: string;
  /** Upstream package name on npm */
  package: string;
  /** Supported SDK versions */
  supportedVersions: UpstreamVersionConstraints;
  /** Official upstream provider API version if applicable (e.g. Stripe API date version) */
  apiVersion?: string;
  /** Official SDK repository URL */
  repository: string;
  /** Official API documentation URL */
  documentation: string;
  /** Official changelog / releases URL */
  changelog: string;
  /** Release feed or API URL (e.g. npm registry URL or GitHub releases endpoint) */
  releaseFeed?: string;
}

export interface RuntimeCompatibilityMatrix {
  /** Node.js version range, e.g. ">=18.0.0" */
  node?: string;
  /** Browser runtime support */
  browser?: boolean;
  /** React Native / Hermes support */
  reactNative?: boolean;
  /** Edge runtime support (Cloudflare Workers, Vercel Edge) */
  edge?: boolean;
}

export interface FrameworkCompatibilityMatrix {
  /** Next.js version range, e.g. ">=13.0.0" */
  nextjs?: string;
  /** React version range, e.g. ">=18.0.0" */
  react?: string;
  /** Expo SDK version range, e.g. ">=48.0.0" */
  expo?: string;
  /** Express version range, e.g. ">=4.0.0" */
  express?: string;
  /** Remix version range, e.g. ">=2.0.0" */
  remix?: string;
}

export interface EnvironmentVariableConfig {
  /** Required environment variable names */
  requiredVars: string[];
  /** Optional environment variable names */
  optionalVars?: string[];
  /** Detailed descriptions per variable */
  descriptions?: Record<string, string>;
}

export interface AdapterLifecycleRecord {
  /** Full npm package name, e.g. "@uaif/adapter-stripe" */
  packageName: string;
  /** Short provider identifier, e.g. "stripe" */
  providerId: string;
  /** Human-readable provider name, e.g. "Stripe" */
  providerName: string;
  /** Integration segment */
  segment: IntegrationSegment;
  /** UAIF adapter package version, e.g. "0.2.0" */
  adapterVersion: string;
  /** UAIF capability contract name, e.g. "payments" */
  contract: string;
  /** Supported UAIF core contract semver range, e.g. "^0.2.0" */
  contractVersion: string;
  /** Internal adapter API specification version, e.g. "1" */
  adapterApiVersion: string;
  /** Upstream provider and SDK source details */
  upstream: UpstreamSourceInfo;
  /** Supported runtimes */
  runtime: RuntimeCompatibilityMatrix;
  /** Supported frameworks */
  frameworks: FrameworkCompatibilityMatrix;
  /** Supported capability identifiers */
  capabilities: string[];
  /** Required and optional environment configuration */
  environment: EnvironmentVariableConfig;
  /** Deprecated methods or options */
  deprecatedApis?: string[];
  /** Known incompatible combinations or runtime limits */
  knownIncompatibilities?: string[];
  /** ISO Date of last successful verification */
  lastVerifiedDate: string;
  /** Current verification status */
  verificationStatus: AdapterVerificationStatus;
  /** Additional notes or audit remarks */
  notes?: string;
}
