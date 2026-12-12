/**
 * [File Info]
 * Name: payments.ts
 * Purpose: Framework-independent payment contract for UAIF
 * Module: Core Contracts
 *
 * UAIF Payment Contract
 *
 * Portable payment abstraction covering order creation, payment capture,
 * refunds, status checks, and signature verification. Provider adapters
 * translate these operations into provider-specific SDK calls.
 *
 * TTL and amount semantics:
 *   - Amounts are always in the smallest currency unit (paise for INR, cents for USD)
 *   - Currency defaults to provider/country sensible value if omitted
 *
 * @module @uaif/core/contracts/payments
 */

import type { Contract, ContractMetadata } from './index.js';

// ============================================================================
// Payment Types
// ============================================================================

/** Payment status values */
export type PaymentStatus =
  | 'created'
  | 'authorized'
  | 'captured'
  | 'failed'
  | 'refunded'
  | 'pending'
  | 'expired'
  | 'processing';

/** Payment input — used for creating orders */
export interface PaymentInput {
  /** Amount in smallest currency unit (paise/cents) */
  amount: number;
  /** ISO 4217 currency code (default: provider-specific) */
  currency?: string;
  /** Human-readable description */
  description?: string;
  /** Arbitrary metadata attached to the payment */
  metadata?: Record<string, unknown>;
  /** Provider-specific receipt/order reference */
  receipt?: string;
  /** Redirect URL after payment completion (for redirect flows) */
  redirectUrl?: string;
  /** Customer email for provider-side receipts */
  customerEmail?: string;
  /** Customer identifier at the provider */
  customerId?: string;
}

/** Payment result — returned by all payment operations */
export interface PaymentResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Provider order/checkout session ID */
  orderId?: string;
  /** Provider payment/transaction ID */
  paymentId?: string;
  /** Normalized payment status */
  status: PaymentStatus;
  /** Redirect URL (for redirect-based flows like Stripe Checkout, PhonePe) */
  redirectUrl?: string;
  /** Short-lived client secret for frontend SDKs (e.g., Stripe PaymentIntent) */
  clientSecret?: string;
  /** Provider-specific raw response (not portable) */
  raw?: unknown;
  /** Error message (if operation failed) */
  error?: string;
  /** Provider-specific error code */
  errorCode?: string;
}

/** Refund result */
export interface RefundResult {
  /** Whether the refund was initiated successfully */
  success: boolean;
  /** Provider refund identifier */
  refundId?: string;
  /** Normalized refund status */
  status: PaymentStatus;
  /** Refund amount in smallest currency unit */
  amount?: number;
  /** Provider-specific raw response */
  raw?: unknown;
  /** Error message (if refund failed) */
  error?: string;
}

/** Webhook event — normalized from provider-specific webhook payloads */
export interface PaymentWebhookEvent {
  /** Event type (e.g., 'payment.captured', 'payment.failed') */
  type: string;
  /** Provider payment ID associated with this event */
  paymentId?: string;
  /** Provider order ID associated with this event */
  orderId?: string;
  /** Normalized status */
  status?: PaymentStatus;
  /** Raw webhook payload */
  raw?: unknown;
}

// ============================================================================
// Payment Contract
// ============================================================================

/**
 * Portable payment contract.
 *
 * Operations:
 *   - createOrder: Create a payment order/session
 *   - capturePayment: Capture a previously authorized payment
 *   - refund: Initiate a full or partial refund
 *   - getPaymentStatus: Check current status of a payment
 *   - verifyPayment: Verify payment authenticity (signature/webhook)
 *
 * Provider-specific limitations:
 *   - PhonePe uses auto-capture; capturePayment may throw or be a no-op
 *   - Some providers may not support partial refunds
 *   - verifyPayment semantics vary by provider (HMAC, asymmetric, etc.)
 */
export interface PaymentContract extends Contract<PaymentInput, PaymentResult> {
  /** Create a payment order or checkout session */
  createOrder(input: PaymentInput): Promise<PaymentResult>;
  /** Capture a previously authorized payment (may be no-op for auto-capture providers) */
  capturePayment(paymentId: string, amount?: number): Promise<PaymentResult>;
  /** Initiate a full or partial refund */
  refund(paymentId: string, amount?: number): Promise<RefundResult>;
  /** Get current payment/order status */
  getPaymentStatus(orderId: string): Promise<PaymentResult>;
  /** Verify payment authenticity (signature check, webhook validation, etc.) */
  verifyPayment(params: Record<string, unknown>): Promise<boolean>;
}
