/**
 * [File Info]
 * Name: adapters.test.ts
 * Purpose: Tests for Adapter Lifecycle Metadata, Schema Validation, and Compatibility Engine
 * Module: Core Registry — Adapters Tests
 */

import { describe, it, expect } from 'vitest';
import {
  getAllAdapterRecords,
  getAdapterRecord,
  getAdapterRecordsBySegment,
  validateAllAdapterRecords,
  validateAdapterRecord,
  checkUpstreamCompatibility,
  checkFrameworkCompatibility,
  compareSemver,
} from './index.js';

describe('Adapter Lifecycle Registry', () => {
  it('should load all 12 provider adapter records', () => {
    const records = getAllAdapterRecords();
    expect(records.length).toBe(12);

    const ids = records.map((r) => r.providerId);
    expect(ids).toContain('stripe');
    expect(ids).toContain('clerk');
    expect(ids).toContain('razorpay');
    expect(ids).toContain('phonepe');
    expect(ids).toContain('mongodb');
    expect(ids).toContain('cloudinary');
    expect(ids).toContain('resend');
    expect(ids).toContain('twilio');
    expect(ids).toContain('algolia');
    expect(ids).toContain('meilisearch');
    expect(ids).toContain('upstash-redis');
    expect(ids).toContain('firebase-auth');
  });

  it('should validate all 12 provider adapter records against the schema with 0 errors', () => {
    const validation = validateAllAdapterRecords();
    if (!validation.valid) {
      console.error('Validation errors:', validation.errors);
    }
    expect(validation.valid).toBe(true);
    expect(Object.keys(validation.errors).length).toBe(0);
  });

  it('should find records by providerId and by packageName', () => {
    const byId = getAdapterRecord('stripe');
    expect(byId).toBeDefined();
    expect(byId?.packageName).toBe('@uaif/adapter-stripe');

    const byPkg = getAdapterRecord('@uaif/adapter-stripe');
    expect(byPkg).toBeDefined();
    expect(byPkg?.providerId).toBe('stripe');
  });

  it('should filter records by segment', () => {
    const payments = getAdapterRecordsBySegment('payments');
    expect(payments.length).toBe(3); // stripe, razorpay, phonepe
    const paymentIds = payments.map((p) => p.providerId);
    expect(paymentIds).toContain('stripe');
    expect(paymentIds).toContain('razorpay');
    expect(paymentIds).toContain('phonepe');

    const auth = getAdapterRecordsBySegment('auth');
    expect(auth.length).toBe(2); // clerk, firebase-auth
  });

  it('should reject invalid adapter record objects', () => {
    const invalid: any = {
      packageName: 'invalid-name',
      providerId: 'bad',
    };
    const res = validateAdapterRecord(invalid);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThan(0);
  });
});

describe('Upstream Compatibility Engine', () => {
  it('should compare semver correctly', () => {
    expect(compareSemver('1.2.3', '1.2.3')).toBe(0);
    expect(compareSemver('2.0.0', '1.9.9')).toBe(1);
    expect(compareSemver('1.5.0', '1.10.0')).toBe(-1);
    expect(compareSemver('>=18.0.0', '18.0.0')).toBe(0);
  });

  it('should verify upstream SDK when within certified range', () => {
    const stripe = getAdapterRecord('stripe')!;
    const res = checkUpstreamCompatibility(stripe, '17.0.0');
    expect(res.compatible).toBe(true);
    expect(res.status).toBe('VERIFIED');
  });

  it('should flag upstream SDK as COMPATIBLE with notice when newer than maximum tested', () => {
    const stripe = getAdapterRecord('stripe')!;
    const res = checkUpstreamCompatibility(stripe, '18.2.0');
    expect(res.compatible).toBe(true);
    expect(res.status).toBe('COMPATIBLE');
    expect(res.message).toContain('newer than maximum tested');
  });

  it('should reject upstream SDK when below minimum supported version', () => {
    const stripe = getAdapterRecord('stripe')!;
    const res = checkUpstreamCompatibility(stripe, '13.9.0');
    expect(res.compatible).toBe(false);
    expect(res.status).toBe('INCOMPATIBLE');
  });
});

describe('Framework Compatibility Engine', () => {
  it('should verify supported framework version', () => {
    const stripe = getAdapterRecord('stripe')!;
    const res = checkFrameworkCompatibility(stripe, 'nextjs', '14.2.0');
    expect(res.compatible).toBe(true);
  });

  it('should reject outdated framework version', () => {
    const stripe = getAdapterRecord('stripe')!;
    const res = checkFrameworkCompatibility(stripe, 'nextjs', '12.0.0');
    expect(res.compatible).toBe(false);
  });

  it('should report error for undeclared framework', () => {
    const razorpay = getAdapterRecord('razorpay')!;
    const res = checkFrameworkCompatibility(razorpay, 'expo', '51.0.0');
    expect(res.compatible).toBe(false);
  });
});
