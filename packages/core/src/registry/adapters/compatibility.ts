/**
 * [File Info]
 * Name: compatibility.ts
 * Purpose: Adapter Upstream and Framework Compatibility Evaluation Engine
 * Module: Core Registry — Adapters
 */

import type { AdapterLifecycleRecord, AdapterVerificationStatus } from './types.js';

export interface UpstreamCompatibilityCheckResult {
  compatible: boolean;
  status: AdapterVerificationStatus;
  message: string;
  recommendedVersion?: string;
}

export interface FrameworkCompatibilityCheckResult {
  compatible: boolean;
  message: string;
}

/** Simple semver comparison helper: returns 1 if a > b, -1 if a < b, 0 if equal */
export function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^[^0-9]*/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^[^0-9]*/, '').split('.').map((n) => parseInt(n, 10) || 0);

  for (let i = 0; i < 3; i++) {
    const na = pa[i] ?? 0;
    const nb = pb[i] ?? 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

/**
 * Check whether a specific upstream SDK version is compatible with an adapter record.
 */
export function checkUpstreamCompatibility(
  record: AdapterLifecycleRecord,
  sdkVersion: string,
): UpstreamCompatibilityCheckResult {
  const { minimum, maximumTested, recommended, incompatibleVersions } = record.upstream.supportedVersions;

  // Check known incompatible versions
  if (incompatibleVersions && incompatibleVersions.length > 0) {
    for (const incomp of incompatibleVersions) {
      if (incomp.startsWith('<')) {
        const threshold = incomp.slice(1);
        if (compareSemver(sdkVersion, threshold) < 0) {
          return {
            compatible: false,
            status: 'INCOMPATIBLE',
            message: `SDK version ${sdkVersion} is below minimum required ${threshold}.`,
            recommendedVersion: recommended || maximumTested,
          };
        }
      }
    }
  }

  // Check minimum
  if (compareSemver(sdkVersion, minimum) < 0) {
    return {
      compatible: false,
      status: 'INCOMPATIBLE',
      message: `SDK version ${sdkVersion} is older than minimum supported version ${minimum}.`,
      recommendedVersion: recommended || maximumTested,
    };
  }

  // Check if exceeds maximum tested
  if (compareSemver(sdkVersion, maximumTested) > 0) {
    return {
      compatible: true,
      status: 'COMPATIBLE',
      message: `SDK version ${sdkVersion} is newer than maximum tested version (${maximumTested}). May work but requires validation.`,
      recommendedVersion: recommended || maximumTested,
    };
  }

  return {
    compatible: true,
    status: 'VERIFIED',
    message: `SDK version ${sdkVersion} is within certified range (${minimum} - ${maximumTested}).`,
    recommendedVersion: recommended || maximumTested,
  };
}

/**
 * Check whether a target framework and version is supported by the adapter.
 */
export function checkFrameworkCompatibility(
  record: AdapterLifecycleRecord,
  framework: keyof AdapterLifecycleRecord['frameworks'],
  version: string,
): FrameworkCompatibilityCheckResult {
  const supportedRange = record.frameworks[framework];
  if (!supportedRange) {
    return {
      compatible: false,
      message: `Adapter "${record.packageName}" does not declare support for framework "${framework}".`,
    };
  }

  const minVersion = supportedRange.replace(/^[^0-9]*/, '');
  if (compareSemver(version, minVersion) < 0) {
    return {
      compatible: false,
      message: `Framework version ${version} is lower than required range ${supportedRange}.`,
    };
  }

  return {
    compatible: true,
    message: `Framework "${framework}" @ ${version} satisfies ${supportedRange}.`,
  };
}
