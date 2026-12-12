import type {
  PaymentContract,
  PaymentInput,
  PaymentResult,
  RefundResult,
  ContractMetadata,
} from '@uaif/core';

import { createHash, randomUUID } from 'node:crypto';

export interface PhonePeAdapterConfig {
  clientId: string;
  clientSecret: string;
  merchantId: string;
  saltKey: string;
  saltIndex: number;
}

export class PhonePePaymentAdapter implements PaymentContract {
  readonly metadata: ContractMetadata = {
    id: 'phonepe',
    version: '0.1.0',
    segment: 'payments',
    description: 'PhonePe payment adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route'],
  };

  readonly portable = false;

  private config: PhonePeAdapterConfig;
  private baseUrl: string;

  constructor(config: PhonePeAdapterConfig) {
    this.config = config;
    this.baseUrl = 'https://api-prephonepe.sandbox.edc1.com/pg/v1';
  }

  async createOrder(input: PaymentInput): Promise<PaymentResult> {
    try {
      const transactionId = `txn_${randomUUID().replace(/-/g, '').slice(0, 16)}`;

      const payload = {
        merchantId: this.config.merchantId,
        transactionId,
        amount: input.amount,
        merchantUserId: input.customerId || 'UAIF_USER',
        redirectUrl: input.redirectUrl || '/payment/callback',
        redirectMode: 'REDIRECT',
        paymentInstrument: {
          type: 'PAY_PAGE',
        },
      };

      const body = Buffer.from(JSON.stringify(payload)).toString('base64');
      const checksum = this.generateChecksum('/pg/v1/pay', body);

      const response = await fetch(`${this.baseUrl}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'X-MERCHANT-ID': this.config.merchantId,
        },
        body: JSON.stringify({ request: body }),
      });

      const data = (await response.json()) as {
        success: boolean;
        code: string;
        data?: { instrumentResponse?: { redirectInfo?: { url: string } } };
        message?: string;
      };

      if (!data.success) {
        return {
          success: false,
          status: 'failed',
          orderId: transactionId,
          error: data.message || 'PhonePe order creation failed',
          errorCode: data.code,
        };
      }

      return {
        success: true,
        orderId: transactionId,
        status: 'created',
        redirectUrl: data.data?.instrumentResponse?.redirectInfo?.url,
        raw: data,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        status: 'failed',
        error: err.message,
      };
    }
  }

  async capturePayment(paymentId: string, _amount?: number): Promise<PaymentResult> {
    try {
      const status = await this.getPaymentStatus(paymentId);
      return {
        ...status,
        success: status.status === 'captured',
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        status: 'failed',
        error: err.message,
      };
    }
  }

  async refund(paymentId: string, amount?: number): Promise<RefundResult> {
    try {
      const transactionId = `refund_${randomUUID().replace(/-/g, '').slice(0, 16)}`;

      const payload = {
        merchantId: this.config.merchantId,
        transactionId,
        originalTransactionId: paymentId,
        amount: amount || 0,
      };

      const body = Buffer.from(JSON.stringify(payload)).toString('base64');
      const checksum = this.generateChecksum('/pg/v1/refund', body);

      const response = await fetch(`${this.baseUrl}/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'X-MERCHANT-ID': this.config.merchantId,
        },
        body: JSON.stringify({ request: body }),
      });

      const data = (await response.json()) as {
        success: boolean;
        code: string;
        data?: { refundId: string };
        message?: string;
      };

      if (!data.success) {
        return {
          success: false,
          status: 'failed',
          error: data.message || 'PhonePe refund failed',
        };
      }

      return {
        success: true,
        refundId: data.data?.refundId || transactionId,
        status: 'pending',
        amount,
        raw: data,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        status: 'failed',
        error: err.message,
      };
    }
  }

  async getPaymentStatus(orderId: string): Promise<PaymentResult> {
    try {
      const endpoint = `/pg/v1/status/${this.config.merchantId}/${orderId}`;
      const checksum = this.generateChecksum(endpoint);

      const response = await fetch(`${this.baseUrl}/status/${this.config.merchantId}/${orderId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'X-MERCHANT-ID': this.config.merchantId,
        },
      });

      const data = (await response.json()) as {
        success: boolean;
        code: string;
        data?: {
          merchantId: string;
          transactionId: string;
          amount: number;
          state: string;
          responseCode: string;
        };
        message?: string;
      };

      if (!data.success) {
        return {
          success: false,
          status: 'failed',
          orderId,
          error: data.message || 'Failed to fetch payment status',
          errorCode: data.code,
        };
      }

      return {
        success: true,
        orderId: data.data?.transactionId || orderId,
        status: this.mapPhonePeStatus(data.data?.state || ''),
        raw: data,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        status: 'failed',
        orderId,
        error: err.message,
      };
    }
  }

  async verifyPayment(params: Record<string, unknown>): Promise<boolean> {
    try {
      const xVerify = params.xVerify as string;
      const merchantId = params.merchantId as string;
      const transactionId = params.transactionId as string;

      if (!xVerify || !merchantId || !transactionId) {
        return false;
      }

      const endpoint = `/pg/v1/status/${merchantId}/${transactionId}`;
      const expectedChecksum = this.generateChecksum(endpoint);

      return xVerify === expectedChecksum;
    } catch {
      return false;
    }
  }

  private generateChecksum(endpoint: string, body?: string): string {
    const payload = body ? endpoint + body + this.config.saltKey : endpoint + this.config.saltKey;
    const hash = createHash('sha256').update(payload).digest('hex');
    return `${hash}###${this.config.saltIndex}`;
  }

  private mapPhonePeStatus(state: string): PaymentResult['status'] {
    const statusMap: Record<string, PaymentResult['status']> = {
      CREATED: 'created',
      INITIATED: 'pending',
      PENDING: 'pending',
      COMPLETED: 'captured',
      FAILED: 'failed',
      REFUNDED: 'refunded',
      PARTIAL_REFUNDED: 'refunded',
    };
    return statusMap[state] || 'pending';
  }
}

export function createPhonePeAdapter(config: PhonePeAdapterConfig): PhonePePaymentAdapter {
  return new PhonePePaymentAdapter(config);
}
