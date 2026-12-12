/**
 * [File Info]
 * Name: contracts.test.ts
 * Purpose: Tests for UAIF capability contracts registry
 * Module: Core Contracts Tests
 */

import { describe, it, expect } from 'vitest';
import { getRegisteredContracts } from './index.js';

describe('Contracts Registry', () => {
  it('should return all 8 core capability contracts', () => {
    const contracts = getRegisteredContracts();
    expect(contracts).toHaveLength(8);

    const segments = contracts.map((c) => c.segment);
    expect(segments).toEqual([
      'auth',
      'database',
      'storage',
      'payments',
      'email',
      'sms',
      'cache',
      'search',
    ]);
  });

  it('should have valid metadata and portable flag for each contract', () => {
    const contracts = getRegisteredContracts();
    for (const entry of contracts) {
      expect(entry.contractType).toBeTruthy();
      expect(entry.metadata.id).toBe(entry.segment);
      expect(entry.metadata.version).toBe('0.1.0');
      expect(entry.metadata.contexts.length).toBeGreaterThan(0);
      expect(entry.contract.portable).toBe(true);
    }
  });
});
