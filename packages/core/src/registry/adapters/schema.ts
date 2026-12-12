/**
 * [File Info]
 * Name: schema.ts
 * Purpose: Validation schema and validator for Adapter Lifecycle Metadata
 * Module: Core Registry — Adapters
 */

import type { AdapterLifecycleRecord, AdapterVerificationStatus } from './types.js';
import type { IntegrationSegment } from '../../types/index.js';

const VALID_SEGMENTS: IntegrationSegment[] = [
  'auth',
  'database',
  'storage',
  'payments',
  'email',
  'sms',
  'cache',
  'search',
];

const VALID_STATUSES: AdapterVerificationStatus[] = [
  'VERIFIED',
  'COMPATIBLE',
  'DEPRECATED',
  'INCOMPATIBLE',
  'UNKNOWN',
  'BLOCKED',
];

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateAdapterRecord(data: unknown): ValidationResult {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Record must be a non-null object'] };
  }

  const rec = data as Record<string, any>;

  // Required top-level string fields
  if (!rec.packageName || typeof rec.packageName !== 'string' || !rec.packageName.startsWith('@uaif/adapter-')) {
    errors.push('packageName must be a string starting with "@uaif/adapter-"');
  }
  if (!rec.providerId || typeof rec.providerId !== 'string') {
    errors.push('providerId must be a non-empty string');
  }
  if (!rec.providerName || typeof rec.providerName !== 'string') {
    errors.push('providerName must be a non-empty string');
  }
  if (!VALID_SEGMENTS.includes(rec.segment)) {
    errors.push(`segment must be one of: ${VALID_SEGMENTS.join(', ')}`);
  }
  if (!rec.adapterVersion || typeof rec.adapterVersion !== 'string') {
    errors.push('adapterVersion must be a valid semver string');
  }
  if (!rec.contract || typeof rec.contract !== 'string') {
    errors.push('contract must be a non-empty string');
  }
  if (!rec.contractVersion || typeof rec.contractVersion !== 'string') {
    errors.push('contractVersion must be a semver range string');
  }
  if (!rec.adapterApiVersion || typeof rec.adapterApiVersion !== 'string') {
    errors.push('adapterApiVersion must be a non-empty string');
  }
  if (!VALID_STATUSES.includes(rec.verificationStatus)) {
    errors.push(`verificationStatus must be one of: ${VALID_STATUSES.join(', ')}`);
  }
  if (!rec.lastVerifiedDate || typeof rec.lastVerifiedDate !== 'string') {
    errors.push('lastVerifiedDate must be an ISO date string');
  }

  // Upstream
  if (!rec.upstream || typeof rec.upstream !== 'object') {
    errors.push('upstream must be a non-null object');
  } else {
    const up = rec.upstream;
    if (!up.provider || typeof up.provider !== 'string') errors.push('upstream.provider is required');
    if (!up.package || typeof up.package !== 'string') errors.push('upstream.package is required');
    if (!up.repository || typeof up.repository !== 'string' || !up.repository.startsWith('http')) {
      errors.push('upstream.repository must be a valid HTTP(S) URL');
    }
    if (!up.documentation || typeof up.documentation !== 'string' || !up.documentation.startsWith('http')) {
      errors.push('upstream.documentation must be a valid HTTP(S) URL');
    }
    if (!up.changelog || typeof up.changelog !== 'string' || !up.changelog.startsWith('http')) {
      errors.push('upstream.changelog must be a valid HTTP(S) URL');
    }
    if (!up.supportedVersions || typeof up.supportedVersions !== 'object') {
      errors.push('upstream.supportedVersions must be an object');
    } else {
      if (!up.supportedVersions.minimum || typeof up.supportedVersions.minimum !== 'string') {
        errors.push('upstream.supportedVersions.minimum is required');
      }
      if (!up.supportedVersions.maximumTested || typeof up.supportedVersions.maximumTested !== 'string') {
        errors.push('upstream.supportedVersions.maximumTested is required');
      }
    }
  }

  // Runtime
  if (!rec.runtime || typeof rec.runtime !== 'object') {
    errors.push('runtime must be a non-null object');
  }

  // Frameworks
  if (!rec.frameworks || typeof rec.frameworks !== 'object') {
    errors.push('frameworks must be a non-null object');
  }

  // Capabilities
  if (!Array.isArray(rec.capabilities)) {
    errors.push('capabilities must be an array of strings');
  }

  // Environment
  if (!rec.environment || typeof rec.environment !== 'object' || !Array.isArray(rec.environment.requiredVars)) {
    errors.push('environment.requiredVars must be an array of variable names');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
