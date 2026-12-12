import type {
  PaymentContract,
  PaymentInput,
  PaymentResult,
  RefundResult,
  ContractMetadata,
} from '@uaif/core';

import Stripe from 'stripe';

export interface StripeAdapterConfig {
  secretKey: string;
  webhookSecret?: string;
}

export class StripePaymentAdapter implements PaymentContract {
  readonly metadata: ContractMetadata = {
    id: 'stripe',
    version: '0.1.0',
    segment: 'payments',
    description: 'Stripe payment adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route'],
  };

  readonly portable = true;

  private config: StripeAdapterConfig;
  private stripe: Stripe;

  constructor(config: StripeAdapterConfig) {
    this.config = config;
    this.stripe = new Stripe(config.secretKey);
  }

  async createOrder(input: PaymentInput): Promise<PaymentResult> {
    try {
      const session = await this.stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: input.currency || 'usd',
              product_data: {
                name: input.description || 'Payment',
              },
              unit_amount: input.amount,
            },
            quantity: 1,
          },
        ],
        success_url: input.redirectUrl || '/success?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: input.redirectUrl
          ? `${input.redirectUrl}?canceled=true`
          : '/cancel',
        metadata: input.metadata as Record<string, string>,
        customer_email: input.customerEmail,
        customer: input.customerId,
      });

      return {
        success: true,
        orderId: session.id,
        status: 'created',
        redirectUrl: session.url || undefined,
        raw: session,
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
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: amount || 0,
        currency: 'usd',
        payment_method: paymentId,
        capture_method: 'automatic',
      });

      return {
        success: true,
        paymentId: paymentIntent.id,
        orderId: paymentIntent.id,
        status: this.mapStripeStatus(paymentIntent.status),
        clientSecret: paymentIntent.client_secret || undefined,
        raw: paymentIntent,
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
      const refund = await this.stripe.refunds.create({
        payment_intent: paymentId,
        amount,
      });

      return {
        success: true,
        refundId: refund.id,
        status: this.mapRefundStatus(refund.status || 'pending'),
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
      const paymentIntent = await this.stripe.paymentIntents.retrieve(orderId);

      return {
        success: true,
        paymentId: paymentIntent.id,
        orderId: paymentIntent.id,
        status: this.mapStripeStatus(paymentIntent.status),
        clientSecret: paymentIntent.client_secret || undefined,
        raw: paymentIntent,
      };
    } catch (error) {
      const err = error as Error & { code?: string; statusCode?: number };
      return {
        success: false,
        status: 'failed',
        orderId,
        error: err.message,
        errorCode: err.code || String(err.statusCode),
      };
    }
  }

  async verifyPayment(params: Record<string, unknown>): Promise<boolean> {
    try {
      if (!this.config.webhookSecret) {
        return false;
      }

      const sig = params.sig as string;
      const body = params.body as string | Buffer;

      if (!sig || !body) {
        return false;
      }

      this.stripe.webhooks.constructEvent(body, sig, this.config.webhookSecret);
      return true;
    } catch {
      return false;
    }
  }

  getStripeClient(): Stripe {
    return this.stripe;
  }

  private mapStripeStatus(status: string): PaymentResult['status'] {
    const statusMap: Record<string, PaymentResult['status']> = {
      requires_payment_method: 'created',
      requires_confirmation: 'authorized',
      requires_action: 'pending',
      processing: 'processing',
      requires_capture: 'authorized',
      canceled: 'expired',
      succeeded: 'captured',
      failed: 'failed',
    };
    return statusMap[status] || 'pending';
  }

  private mapRefundStatus(status: string): RefundResult['status'] {
    const statusMap: Record<string, RefundResult['status']> = {
      pending: 'pending',
      succeeded: 'refunded',
      failed: 'failed',
      canceled: 'expired',
    };
    return statusMap[status] || 'pending';
  }
}

export function createStripeAdapter(config: StripeAdapterConfig): StripePaymentAdapter {
  return new StripePaymentAdapter(config);
}
