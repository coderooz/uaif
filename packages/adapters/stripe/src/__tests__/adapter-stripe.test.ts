import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StripePaymentAdapter, createStripeAdapter } from '../index.js';

const mockCheckoutSessionsCreate = vi.fn();
const mockPaymentIntentsCreate = vi.fn();
const mockRefundsCreate = vi.fn();
const mockPaymentIntentsRetrieve = vi.fn();
const mockWebhooksConstructEvent = vi.fn();

vi.mock('stripe', () => {
  return {
    default: class {
      checkout = {
        sessions: {
          create: mockCheckoutSessionsCreate,
        },
      };
      paymentIntents = {
        create: mockPaymentIntentsCreate,
        retrieve: mockPaymentIntentsRetrieve,
      };
      refunds = {
        create: mockRefundsCreate,
      };
      webhooks = {
        constructEvent: mockWebhooksConstructEvent,
      };
    },
  };
});

describe('StripePaymentAdapter', () => {
  const config = {
    secretKey: 'sk_test_fake_stripe_key',
    webhookSecret: 'whsec_test_secret',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createStripeAdapter(config);
    expect(adapter).toBeInstanceOf(StripePaymentAdapter);
    expect(adapter.metadata.id).toBe('stripe');
    expect(adapter.metadata.segment).toBe('payments');
    expect(adapter.portable).toBe(true);
  });

  it('creates a checkout session order successfully', async () => {
    mockCheckoutSessionsCreate.mockResolvedValueOnce({
      id: 'cs_test_123',
      url: 'https://checkout.stripe.com/pay/cs_test_123',
    });

    const adapter = new StripePaymentAdapter(config);
    const result = await adapter.createOrder({
      amount: 2500,
      currency: 'usd',
      description: 'Pro Subscription',
      redirectUrl: 'http://localhost:3000/billing',
    });

    expect(result.success).toBe(true);
    expect(result.orderId).toBe('cs_test_123');
    expect(result.status).toBe('created');
    expect(result.redirectUrl).toBe('https://checkout.stripe.com/pay/cs_test_123');
  });

  it('captures a payment intent successfully', async () => {
    mockPaymentIntentsCreate.mockResolvedValueOnce({
      id: 'pi_test_123',
      status: 'succeeded',
      client_secret: 'pi_test_secret_123',
    });

    const adapter = new StripePaymentAdapter(config);
    const result = await adapter.capturePayment('pm_card_visa', 2500);

    expect(result.success).toBe(true);
    expect(result.paymentId).toBe('pi_test_123');
    expect(result.status).toBe('captured');
    expect(result.clientSecret).toBe('pi_test_secret_123');
  });

  it('processes refund and checks payment status', async () => {
    mockRefundsCreate.mockResolvedValueOnce({
      id: 're_123',
      status: 'succeeded',
    });
    mockPaymentIntentsRetrieve.mockResolvedValueOnce({
      id: 'pi_test_123',
      status: 'succeeded',
    });

    const adapter = new StripePaymentAdapter(config);

    const ref = await adapter.refund('pi_test_123', 1000);
    expect(ref.success).toBe(true);
    expect(ref.refundId).toBe('re_123');
    expect(ref.status).toBe('refunded');

    const status = await adapter.getPaymentStatus('pi_test_123');
    expect(status.success).toBe(true);
    expect(status.status).toBe('captured');
  });

  it('verifies webhook signature', async () => {
    mockWebhooksConstructEvent.mockReturnValueOnce({ id: 'evt_123' });
    const adapter = new StripePaymentAdapter(config);
    const isValid = await adapter.verifyPayment({
      sig: 'sig_header',
      body: '{"event":"charge.succeeded"}',
    });
    expect(isValid).toBe(true);
  });
});
