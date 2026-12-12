import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PhonePePaymentAdapter, createPhonePeAdapter } from '../index.js';

describe('PhonePePaymentAdapter', () => {
  const config = {
    clientId: 'CLIENT_123',
    clientSecret: 'SECRET_123',
    merchantId: 'MERCHANT_UAT',
    saltKey: 'mock-salt-key-9999',
    saltIndex: 1,
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createPhonePeAdapter(config);
    expect(adapter).toBeInstanceOf(PhonePePaymentAdapter);
    expect(adapter.metadata.id).toBe('phonepe');
    expect(adapter.metadata.segment).toBe('payments');
    expect(adapter.portable).toBe(false);
  });

  it('creates an order successfully with redirectUrl', async () => {
    const adapter = new PhonePePaymentAdapter(config);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      if (url.toString().includes('/pay')) {
        return new Response(
          JSON.stringify({
            success: true,
            code: 'PAYMENT_INITIATED',
            data: {
              instrumentResponse: {
                redirectInfo: {
                  url: 'https://mercury-uat.phonepe.com/transact?token=tok_123',
                },
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const result = await adapter.createOrder({
      amount: 50000,
      currency: 'INR',
      redirectUrl: 'http://localhost:3000/callback',
    });

    expect(result.success).toBe(true);
    expect(result.status).toBe('created');
    expect(result.redirectUrl).toContain('phonepe.com/transact');
  });

  it('checks payment status successfully', async () => {
    const adapter = new PhonePePaymentAdapter(config);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      if (url.toString().includes('/status/')) {
        return new Response(
          JSON.stringify({
            success: true,
            code: 'PAYMENT_SUCCESS',
            data: {
              transactionId: 'txn_123',
              amount: 50000,
              state: 'COMPLETED',
              responseCode: 'SUCCESS',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const status = await adapter.getPaymentStatus('txn_123');
    expect(status.success).toBe(true);
    expect(status.status).toBe('captured');
    expect(status.orderId).toBe('txn_123');
  });

  it('verifies signature checksum correctly', async () => {
    const adapter = new PhonePePaymentAdapter(config);

    const isValid = await adapter.verifyPayment({
      xVerify: 'invalid-checksum',
      merchantId: config.merchantId,
      transactionId: 'txn_123',
    });
    expect(isValid).toBe(false);
  });
});
