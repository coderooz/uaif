/**
 * Tests for @uaif/adapter-next
 */

import { describe, it, expect, vi } from 'vitest';
import {
  createNextAdapter,
  createAuthProvider,
  createDatabaseProvider,
  createStorageProvider,
  createPaymentProvider,
  createMiddleware,
} from '../index.js';
import type {
  AuthContract,
  DatabaseContract,
  StorageContract,
  PaymentContract,
} from '@uaif/core';

describe('@uaif/adapter-next', () => {
  it('should create next adapter with factory methods', () => {
    const adapter = createNextAdapter();
    expect(adapter.name).toBe('next');
    expect(adapter.version).toBe('0.1.0');
    expect(typeof adapter.createAuthProvider).toBe('function');
    expect(typeof adapter.createDatabaseProvider).toBe('function');
    expect(typeof adapter.createStorageProvider).toBe('function');
    expect(typeof adapter.createPaymentProvider).toBe('function');
    expect(typeof adapter.createMiddleware).toBe('function');
  });

  it('handleAuthRequest dispatches GET /session', async () => {
    const mockAuthContract: AuthContract = {
      metadata: {
        id: 'auth',
        version: '0.1.0',
        segment: 'auth',
        description: 'Mock',
        contexts: ['route-handler'],
      },
      portable: true,
      login: vi.fn(),
      logout: vi.fn(),
      register: vi.fn(),
      getCurrentUser: vi.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }),
      isAuthenticated: vi.fn().mockResolvedValue(true),
      getSession: vi.fn().mockResolvedValue({ id: 's1', active: true }),
    };

    const auth = createAuthProvider(mockAuthContract);
    const req = new Request('http://localhost/api/auth/session', { method: 'GET' });
    const res = await auth.handleAuthRequest(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { session: { id: string } };
    expect(data.session.id).toBe('s1');
  });

  it('createMiddleware redirects unauthenticated requests for protected paths', async () => {
    const mockAuthContract: AuthContract = {
      metadata: {
        id: 'auth',
        version: '0.1.0',
        segment: 'auth',
        description: 'Mock',
        contexts: ['middleware'],
      },
      portable: true,
      login: vi.fn(),
      logout: vi.fn(),
      register: vi.fn(),
      getCurrentUser: vi.fn().mockResolvedValue(null),
      isAuthenticated: vi.fn().mockResolvedValue(false),
      getSession: vi.fn().mockResolvedValue(null),
    };

    const middleware = createMiddleware(mockAuthContract, {
      protectedPaths: ['/dashboard'],
      loginPath: '/auth/login',
    });

    const protectedReq = new Request('http://localhost/dashboard/settings');
    const redirectRes = await middleware(protectedReq);
    expect(redirectRes).not.toBeNull();
    expect(redirectRes?.status).toBe(307);
    expect(redirectRes?.headers.get('location')).toBe('http://localhost/auth/login?redirect=%2Fdashboard%2Fsettings');

    const publicReq = new Request('http://localhost/about');
    const publicRes = await middleware(publicReq);
    expect(publicRes).toBeNull();
  });

  it('createPaymentProvider handles webhooks', async () => {
    const mockPaymentContract: PaymentContract = {
      metadata: {
        id: 'payments',
        version: '0.1.0',
        segment: 'payments',
        description: 'Mock Payments',
        contexts: ['route-handler'],
      },
      portable: true,
      createOrder: vi.fn(),
      capturePayment: vi.fn(),
      refund: vi.fn(),
      getPaymentStatus: vi.fn(),
      verifyPayment: vi.fn().mockResolvedValue(true),
    };

    const payments = createPaymentProvider(mockPaymentContract);
    const req = new Request('http://localhost/api/payments/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'payment.captured' }),
    });

    const res = await payments.handleWebhook(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { received: boolean };
    expect(body.received).toBe(true);
  });
});
