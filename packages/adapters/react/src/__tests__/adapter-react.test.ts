/**
 * Tests for @uaif/adapter-react
 */

import { describe, it, expect, vi } from 'vitest';
import {
  createReactAdapter,
  createAuthProvider,
  createDatabaseProvider,
  createStorageProvider,
  createPaymentProvider,
} from '../index.js';
import type {
  AuthContract,
  DatabaseContract,
  StorageContract,
  PaymentContract,
} from '@uaif/core';

describe('@uaif/adapter-react', () => {
  it('should create react adapter with factory methods', () => {
    const adapter = createReactAdapter();
    expect(adapter.name).toBe('react');
    expect(adapter.version).toBe('0.1.0');
    expect(typeof adapter.createAuthProvider).toBe('function');
    expect(typeof adapter.createDatabaseProvider).toBe('function');
    expect(typeof adapter.createStorageProvider).toBe('function');
    expect(typeof adapter.createPaymentProvider).toBe('function');
  });

  it('createAuthProvider returns Provider component and useAuth hook', () => {
    const mockAuthContract: AuthContract = {
      metadata: {
        id: 'auth',
        version: '0.1.0',
        segment: 'auth',
        description: 'Mock',
        contexts: ['client-component'],
      },
      portable: true,
      login: vi.fn(),
      logout: vi.fn(),
      register: vi.fn(),
      getCurrentUser: vi.fn().mockResolvedValue(null),
      isAuthenticated: vi.fn().mockResolvedValue(false),
      getSession: vi.fn().mockResolvedValue(null),
    };

    const auth = createAuthProvider(mockAuthContract);
    expect(auth.Provider).toBeDefined();
    expect(typeof auth.useAuth).toBe('function');
    expect(auth.contract).toBe(mockAuthContract);
  });

  it('createDatabaseProvider returns Provider and useDatabase hook', () => {
    const mockDbContract: DatabaseContract = {
      metadata: {
        id: 'database',
        version: '0.1.0',
        segment: 'database',
        description: 'Mock DB',
        contexts: ['server-component'],
      },
      portable: true,
      find: vi.fn(),
      findById: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    };

    const db = createDatabaseProvider(mockDbContract);
    expect(db.Provider).toBeDefined();
    expect(typeof db.useDatabase).toBe('function');
    expect(db.contract).toBe(mockDbContract);
  });

  it('createStorageProvider returns Provider and useStorage hook', () => {
    const mockStorageContract: StorageContract = {
      metadata: {
        id: 'storage',
        version: '0.1.0',
        segment: 'storage',
        description: 'Mock Storage',
        contexts: ['client-component'],
      },
      portable: true,
      upload: vi.fn(),
      delete: vi.fn(),
      getMetadata: vi.fn(),
      getUrl: vi.fn(),
      list: vi.fn(),
    };

    const storage = createStorageProvider(mockStorageContract);
    expect(storage.Provider).toBeDefined();
    expect(typeof storage.useStorage).toBe('function');
    expect(storage.contract).toBe(mockStorageContract);
  });

  it('createPaymentProvider returns Provider and usePayment hook', () => {
    const mockPaymentContract: PaymentContract = {
      metadata: {
        id: 'payments',
        version: '0.1.0',
        segment: 'payments',
        description: 'Mock Payments',
        contexts: ['server-component'],
      },
      portable: true,
      createOrder: vi.fn(),
      capturePayment: vi.fn(),
      refund: vi.fn(),
      getPaymentStatus: vi.fn(),
      verifyPayment: vi.fn(),
    };

    const payment = createPaymentProvider(mockPaymentContract);
    expect(payment.Provider).toBeDefined();
    expect(typeof payment.usePayment).toBe('function');
    expect(payment.contract).toBe(mockPaymentContract);
  });
});
