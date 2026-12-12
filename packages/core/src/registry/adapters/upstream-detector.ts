/**
 * [File Info]
 * Name: upstream-detector.ts
 * Purpose: Automated Upstream SDK Release Detection and Update Proposal Engine
 * Module: Core Registry — Adapters
 */

import { getAllAdapterRecords, getAdapterRecord } from './index.js';
import { compareSemver } from './compatibility.js';
import type { AdapterLifecycleRecord } from './types.js';

export interface UpstreamUpdateProposal {
  providerId: string;
  packageName: string;
  upstreamPackage: string;
  currentTestedVersion: string;
  latestUpstreamVersion: string;
  isOutdated: boolean;
  updateType: 'MAJOR' | 'MINOR' | 'PATCH' | 'UP_TO_DATE';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  proposal: string;
  changelogUrl: string;
}

export interface UpstreamAuditReport {
  timestamp: string;
  totalChecked: number;
  outdatedCount: number;
  proposals: UpstreamUpdateProposal[];
}

/**
 * Determine the semver update difference type between current and latest.
 */
export function categorizeUpdateType(current: string, latest: string): UpstreamUpdateProposal['updateType'] {
  const comp = compareSemver(latest, current);
  if (comp <= 0) return 'UP_TO_DATE';

  const [cMaj, cMin] = current.replace(/^[^0-9]*/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const [lMaj, lMin] = latest.replace(/^[^0-9]*/, '').split('.').map((n) => parseInt(n, 10) || 0);

  if (lMaj > cMaj) return 'MAJOR';
  if (lMin > cMin) return 'MINOR';
  return 'PATCH';
}

/**
 * Generate an update proposal for a single adapter record given the latest upstream version.
 */
export function evaluateUpstreamVersion(
  record: AdapterLifecycleRecord,
  latestVersion: string,
): UpstreamUpdateProposal {
  const current = record.upstream.supportedVersions.maximumTested;
  const updateType = categorizeUpdateType(current, latestVersion);
  const isOutdated = updateType !== 'UP_TO_DATE';

  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  let proposal = `Adapter ${record.packageName} is fully up to date with upstream ${record.upstream.package}@${current}.`;

  if (updateType === 'MAJOR') {
    riskLevel = 'HIGH';
    proposal = `MAJOR UPSTREAM RELEASE DETECTED (${latestVersion} > ${current}). Requires manual API review, breaking change analysis, and sandbox testing before updating supported range.`;
  } else if (updateType === 'MINOR') {
    riskLevel = 'MEDIUM';
    proposal = `Minor upstream release (${latestVersion} > ${current}). Safe to test in automated CI test matrix. Update maximumTested to ${latestVersion} if contract tests pass.`;
  } else if (updateType === 'PATCH') {
    riskLevel = 'LOW';
    proposal = `Patch update (${latestVersion} > ${current}). Low risk bugfix/patch release. Fast-track update to ${latestVersion} after regression run.`;
  }

  return {
    providerId: record.providerId,
    packageName: record.packageName,
    upstreamPackage: record.upstream.package,
    currentTestedVersion: current,
    latestUpstreamVersion: latestVersion,
    isOutdated,
    updateType,
    riskLevel,
    proposal,
    changelogUrl: record.upstream.changelog,
  };
}

/**
 * Query npm registry metadata for an upstream package version.
 * Falls back gracefully to offline current version if offline or registry is unreachable.
 */
export async function fetchLatestNpmVersion(packageName: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(packageName)}/latest`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = (await res.json()) as { version?: string };
    return data.version || null;
  } catch {
    return null;
  }
}

/**
 * Audit all registered adapters against latest upstream releases.
 */
export async function auditAllUpstreamAdapters(
  versionResolver?: (pkg: string) => Promise<string | null>,
): Promise<UpstreamAuditReport> {
  const records = getAllAdapterRecords();
  const proposals: UpstreamUpdateProposal[] = [];
  const resolver = versionResolver || fetchLatestNpmVersion;

  for (const record of records) {
    const latest = await resolver(record.upstream.package);
    const effectiveLatest = latest || record.upstream.supportedVersions.maximumTested;
    const proposal = evaluateUpstreamVersion(record, effectiveLatest);
    proposals.push(proposal);
  }

  const outdatedCount = proposals.filter((p) => p.isOutdated).length;

  return {
    timestamp: new Date().toISOString(),
    totalChecked: records.length,
    outdatedCount,
    proposals,
  };
}
