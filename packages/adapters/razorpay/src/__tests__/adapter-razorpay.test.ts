import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RazorpayPaymentAdapter, createRazorpayAdapter } from '../index.js';
import { createHmac } from 'node:crypto';

const mockOrdersCreate = vi.fn();
const mockPaymentsCapture = vi.fn();
const mockPaymentsRefund = vi.fn();
const mockPaymentsFetch = vi.fn();

vi.mock('razorpay', () => {
  return {
    default: class {
      orders = { create: mockOrdersCreate };
      payments = {
        capture: mockPaymentsCapture,
        refund: mockPaymentsRefund,
        fetch: mockPaymentsFetch,
      };
    },
  };
});

describe('RazorpayPaymentAdapter', () => {
  const config = {
    key_id: 'rzp_test_123',
    key_secret: 'rzp_secret_456',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createRazorpayAdapter(config);
    expect(adapter).toBeInstanceOf(RazorpayPaymentAdapter);
    expect(adapter.metadata.id).toBe('razorpay');
    expect(adapter.metadata.segment).toBe('payments');
    expect(adapter.portable).toBe(true);
  });

  it('creates an order successfully', async () => {
    mockOrdersCreate.mockResolvedValueOnce({
      id: 'order_123',
      status: 'created',
      amount: 10000,
    });

    const adapter = new RazorpayPaymentAdapter(config);
    const result = await adapter.createOrder({
      amount: 10000,
      currency: 'INR',
      receipt: 'rcpt_1',
    });

    expect(result.success).toBe(true);
    expect(result.orderId).toBe('order_123');
    expect(result.status).toBe('created');
  });

  it('captures a payment and refunds successfully', async () => {
    mockPaymentsCapture.mockResolvedValueOnce({
      id: 'pay_123',
      order_id: 'order_123',
      status: 'captured',
    });
    mockPaymentsRefund.mockResolvedValueOnce({
      id: 'rfnd_123',
      status: 'processed',
    });

    const adapter = new RazorpayPaymentAdapter(config);

    const cap = await adapter.capturePayment('pay_123', 10000);
    expect(cap.success).toBe(true);
    expect(cap.paymentId).toBe('pay_123');
    expect(cap.status).toBe('captured');

    const ref = await adapter.refund('pay_123', 5000);
    expect(ref.success).toBe(true);
    expect(ref.refundId).toBe('rfnd_123');
    expect(ref.status).toBe('refunded');
  });

  it('verifies payment signature using HMAC SHA256', async () => {
    const adapter = new RazorpayPaymentAdapter(config);
    const orderId = 'order_test_123';
    const paymentId = 'pay_test_456';
    const validSignature = createHmac('sha256', config.key_secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const isValid = await adapter.verifyPayment({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: validSignature,
    });
    expect(isValid).toBe(true);

    const isInvalid = await adapter.verifyPayment({
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: 'invalid_signature',
    });
    expect(isInvalid).toBe(false);
  });
});
