import type {
  PaymentContract,
  PaymentInput,
  PaymentResult,
  RefundResult,
  ContractMetadata,
} from '@uaif/core';

import Razorpay from 'razorpay';
import { createHmac } from 'node:crypto';

export interface RazorpayAdapterConfig {
  key_id: string;
  key_secret: string;
}

export class RazorpayPaymentAdapter implements PaymentContract {
  readonly metadata: ContractMetadata = {
    id: 'razorpay',
    version: '0.1.0',
    segment: 'payments',
    description: 'Razorpay payment adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route'],
  };

  readonly portable = true;

  private config: RazorpayAdapterConfig;
  private instance: Razorpay;

  constructor(config: RazorpayAdapterConfig) {
    this.config = config;
    this.instance = new Razorpay({
      key_id: config.key_id,
      key_secret: config.key_secret,
    });
  }

  async createOrder(input: PaymentInput): Promise<PaymentResult> {
    try {
      const order = await this.instance.orders.create({
        amount: input.amount,
        currency: input.currency || 'INR',
        receipt: input.receipt,
        notes: input.metadata as Record<string, string> | undefined,
      });

      return {
        success: true,
        orderId: order.id,
        status: this.mapOrderStatus(order.status),
        raw: order,
      };
    } catch (error) {
      const err = error as Error & { code?: string; statusCode?: number };
      return {
        success: false,
        status: 'failed',
        error: err.message,
        errorCode: err.code || String(err.statusCode),
      };
    }
  }

  async capturePayment(paymentId: string, amount?: number): Promise<PaymentResult> {
    try {
      const payment = await this.instance.payments.capture(
        paymentId,
        String(amount || 0),
        'INR',
      );

      return {
        success: true,
        paymentId: payment.id,
        orderId: payment.order_id,
        status: this.mapPaymentStatus(payment.status),
        raw: payment,
      };
    } catch (error) {
      const err = error as Error & { code?: string; statusCode?: number };
      return {
        success: false,
        status: 'failed',
        error: err.message,
        errorCode: err.code || String(err.statusCode),
      };
    }
  }

  async refund(paymentId: string, amount?: number): Promise<RefundResult> {
    try {
      const refund = await this.instance.payments.refund(paymentId, {
        amount,
      });

      return {
        success: true,
        refundId: refund.id,
        status: this.mapRefundStatus(refund.status),
        amount: refund.amount,
        raw: refund,
      };
    } catch (error) {
      const err = error as Error & { code?: string; statusCode?: number };
      return {
        success: false,
        status: 'failed',
        error: err.message,
      };
    }
  }

  async getPaymentStatus(orderId: string): Promise<PaymentResult> {
    try {
      const payment = await this.instance.payments.fetch(orderId);

      return {
        success: true,
        paymentId: payment.id,
        orderId: payment.order_id,
        status: this.mapPaymentStatus(payment.status),
        raw: payment,
      };
    } catch (error) {
      const err = error as Error & { code?: string; statusCode?: number };
      return {
        success: false,
        status: 'failed',
        error: err.message,
        errorCode: err.code || String(err.statusCode),
      };
    }
  }

  async verifyPayment(params: Record<string, unknown>): Promise<boolean> {
    try {
      const razorpayOrderId = params.razorpay_order_id as string;
      const razorpayPaymentId = params.razorpay_payment_id as string;
      const razorpaySignature = params.razorpay_signature as string;

      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return false;
      }

      const body = `${razorpayOrderId}|${razorpayPaymentId}`;

      const expectedSignature = createHmac('sha256', this.config.key_secret)
        .update(body)
        .digest('hex');

      return expectedSignature === razorpaySignature;
    } catch {
      return false;
    }
  }

  private mapOrderStatus(status: string): PaymentResult['status'] {
    const statusMap: Record<string, PaymentResult['status']> = {
      created: 'created',
      authorized: 'authorized',
      captured: 'captured',
      failed: 'failed',
      pending: 'pending',
      expired: 'expired',
    };
    return statusMap[status] || 'pending';
  }

  private mapPaymentStatus(status: string): PaymentResult['status'] {
    const statusMap: Record<string, PaymentResult['status']> = {
      created: 'created',
      authorized: 'authorized',
      captured: 'captured',
      failed: 'failed',
      refunded: 'refunded',
      pending: 'pending',
      processed: 'captured',
      blocked: 'failed',
      refused: 'failed',
    };
    return statusMap[status] || 'pending';
  }

  private mapRefundStatus(status: string): RefundResult['status'] {
    const statusMap: Record<string, RefundResult['status']> = {
      pending: 'pending',
      processed: 'refunded',
      failed: 'failed',
    };
    return statusMap[status] || 'pending';
  }
}

export function createRazorpayAdapter(config: RazorpayAdapterConfig): RazorpayPaymentAdapter {
  return new RazorpayPaymentAdapter(config);
}
