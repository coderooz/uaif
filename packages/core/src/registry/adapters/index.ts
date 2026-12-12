/**
 * [File Info]
 * Name: index.ts
 * Purpose: Central Adapter Lifecycle Registry API and Barrel Export
 * Module: Core Registry — Adapters
 */

import type { AdapterLifecycleRecord } from './types.js';
import type { IntegrationSegment } from '../../types/index.js';
import { validateAdapterRecord } from './schema.js';

import { stripeAdapterRecord } from './providers/stripe.js';
import { clerkAdapterRecord } from './providers/clerk.js';
import { razorpayAdapterRecord } from './providers/razorpay.js';
import { phonepeAdapterRecord } from './providers/phonepe.js';
import { mongodbAdapterRecord } from './providers/mongodb.js';
import { cloudinaryAdapterRecord } from './providers/cloudinary.js';
import { resendAdapterRecord } from './providers/resend.js';
import { twilioAdapterRecord } from './providers/twilio.js';
import { algoliaAdapterRecord } from './providers/algolia.js';
import { meilisearchAdapterRecord } from './providers/meilisearch.js';
import { upstashRedisAdapterRecord } from './providers/upstash-redis.js';
import { firebaseAuthAdapterRecord } from './providers/firebase-auth.js';

export * from './types.js';
export * from './schema.js';
export * from './compatibility.js';
export * from './upstream-detector.js';

export const allAdapterRecords: AdapterLifecycleRecord[] = [
  stripeAdapterRecord,
  clerkAdapterRecord,
  razorpayAdapterRecord,
  phonepeAdapterRecord,
  mongodbAdapterRecord,
  cloudinaryAdapterRecord,
  resendAdapterRecord,
  twilioAdapterRecord,
  algoliaAdapterRecord,
  meilisearchAdapterRecord,
  upstashRedisAdapterRecord,
  firebaseAuthAdapterRecord,
];

const adapterMap = new Map<string, AdapterLifecycleRecord>();
for (const rec of allAdapterRecords) {
  adapterMap.set(rec.packageName, rec);
  adapterMap.set(rec.providerId, rec);
}

/**
 * Retrieve all registered adapter lifecycle records.
 */
export function getAllAdapterRecords(): AdapterLifecycleRecord[] {
  return [...allAdapterRecords];
}

/**
 * Get an adapter lifecycle record by package name or provider ID.
 */
export function getAdapterRecord(identifier: string): AdapterLifecycleRecord | undefined {
  return adapterMap.get(identifier);
}

/**
 * Get all adapter records belonging to a specific integration segment.
 */
export function getAdapterRecordsBySegment(segment: IntegrationSegment): AdapterLifecycleRecord[] {
  return allAdapterRecords.filter((r) => r.segment === segment);
}

/**
 * Validate that all registered adapter records conform to the metadata schema.
 */
export function validateAllAdapterRecords(): { valid: boolean; errors: Record<string, string[]> } {
  const result: Record<string, string[]> = {};
  let allValid = true;

  for (const rec of allAdapterRecords) {
    const val = validateAdapterRecord(rec);
    if (!val.valid) {
      allValid = false;
      result[rec.packageName] = val.errors;
    }
  }

  return {
    valid: allValid,
    errors: result,
  };
}
