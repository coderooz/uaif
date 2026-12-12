/**
 * Tests for @uaif/adapter-expo
 */

import { describe, it, expect, vi } from 'vitest';
import {
  createExpoAdapter,
  createAuthProvider,
  createDatabaseProvider,
  createStorageProvider,
  createPaymentProvider,
  type ExpoSecureStorage,
} from '../index.js';
import type {
  AuthContract,
  DatabaseContract,
  StorageContract,
  PaymentContract,
} from '@uaif/core';

describe('@uaif/adapter-expo', () => {
  it('should create expo adapter with factory methods', () => {
    const adapter = createExpoAdapter();
    expect(adapter.name).toBe('expo');
    expect(adapter.version).toBe('0.1.0');
    expect(typeof adapter.createAuthProvider).toBe('function');
    expect(typeof adapter.createDatabaseProvider).toBe('function');
    expect(typeof adapter.createStorageProvider).toBe('function');
    expect(typeof adapter.createPaymentProvider).toBe('function');
  });

  it('createAuthProvider works with custom secure storage', async () => {
    const store = new Map<string, string>();
    const mockStorage: ExpoSecureStorage = {
      getItem: vi.fn((key: string) => store.get(key) ?? null),
      setItem: vi.fn((key: string, val: string) => {
        store.set(key, val);
      }),
      deleteItem: vi.fn((key: string) => {
        store.delete(key);
      }),
    };

    const mockAuthContract: AuthContract = {
      metadata: {
        id: 'auth',
        version: '0.1.0',
        segment: 'auth',
        description: 'Mock',
        contexts: ['client-component'],
      },
      portable: true,
      login: vi.fn().mockResolvedValue({
        success: true,
        user: { id: 'u1', verified: true, createdAt: new Date(), updatedAt: new Date() },
        session: {
          id: 'sess_123',
          active: true,
          createdAt: new Date(),
          expiresAt: new Date(),
          user: { id: 'u1', verified: true, createdAt: new Date(), updatedAt: new Date() },
        },
      }),
      logout: vi.fn().mockResolvedValue(undefined),
      register: vi.fn(),
      getCurrentUser: vi.fn().mockResolvedValue(null),
      isAuthenticated: vi.fn().mockResolvedValue(false),
      getSession: vi.fn().mockResolvedValue(null),
    };

    const auth = createAuthProvider(mockAuthContract, {
      storage: mockStorage,
      sessionKey: 'my_auth_token',
    });

    expect(auth.Provider).toBeDefined();
    expect(typeof auth.useAuth).toBe('function');
    expect(auth.contract).toBe(mockAuthContract);
  });

  it('createDatabaseProvider, Storage, and Payment providers instantiate', () => {
    const mockDb: DatabaseContract = {
      metadata: { id: 'database', version: '0.1.0', segment: 'database', description: '', contexts: ['client-component'] },
      portable: true,
      find: vi.fn(),
      findById: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    };

    const mockStorage: StorageContract = {
      metadata: { id: 'storage', version: '0.1.0', segment: 'storage', description: '', contexts: ['client-component'] },
      portable: true,
      upload: vi.fn(),
      delete: vi.fn(),
      getMetadata: vi.fn(),
      getUrl: vi.fn(),
      list: vi.fn(),
    };

    const mockPayment: PaymentContract = {
      metadata: { id: 'payments', version: '0.1.0', segment: 'payments', description: '', contexts: ['client-component'] },
      portable: true,
      createOrder: vi.fn(),
      capturePayment: vi.fn(),
      refund: vi.fn(),
      getPaymentStatus: vi.fn(),
      verifyPayment: vi.fn(),
    };

    const db = createDatabaseProvider(mockDb);
    expect(db.Provider).toBeDefined();
    expect(typeof db.useDatabase).toBe('function');

    const storage = createStorageProvider(mockStorage);
    expect(storage.Provider).toBeDefined();
    expect(typeof storage.useStorage).toBe('function');

    const payment = createPaymentProvider(mockPayment);
    expect(payment.Provider).toBeDefined();
    expect(typeof payment.usePayment).toBe('function');
  });
});
