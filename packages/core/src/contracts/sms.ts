/**
 * [File Info]
 * Name: sms.ts
 * Purpose: Framework-independent SMS contract for UAIF
 * Module: Core Contracts
 *
 * UAIF SMS Contract
 *
 * Portable SMS abstraction covering single sends, bulk sends, and message
 * status checks. Provider adapters translate these operations into
 * provider-specific SDK calls.
 *
 * SMS is a separate segment from notifications (push) because SMS has
 * materially different provider ecosystems, API semantics, delivery
 * mechanisms, and cost models.
 *
 * @module @uaif/core/contracts/sms
 */

import type { Contract, ContractMetadata } from './index.js';

// ============================================================================
// SMS Types
// ============================================================================

/** SMS message status */
export type SmsStatus = 'queued' | 'sent' | 'delivered' | 'failed' | 'undelivered' | 'expired';

/** SMS input — used for sending SMS messages */
export interface SmsInput {
  /** Recipient phone number in E.164 format (e.g., '+14155551234') */
  to: string | string[];
  /** Message body (plain text) */
  body: string;
  /** Sender ID / alphanumeric sender (provider-dependent support) */
  from?: string;
  /** Provider-specific messaging service SID (e.g., Twilio Messaging Service) */
  messagingServiceSid?: string;
  /** Scheduled send time (ISO 8601). If omitted, send immediately. */
  scheduledAt?: string;
  /** Arbitrary metadata */
  metadata?: Record<string, unknown>;
}

/** SMS result */
export interface SmsResult {
  /** Whether the send was accepted by the provider */
  success: boolean;
  /** Provider message identifier(s) */
  messageId?: string;
  /** Normalized delivery status */
  status?: SmsStatus;
  /** Per-recipient results when sending to multiple recipients */
  recipients?: SmsRecipientResult[];
  /** Error message (if send failed) */
  error?: string;
  /** Provider-specific error code */
  errorCode?: string;
  /** Provider-specific raw response */
  raw?: unknown;
}

/** Per-recipient SMS result (for bulk sends) */
export interface SmsRecipientResult {
  /** Recipient phone number */
  to: string;
  /** Provider message identifier for this recipient */
  messageId?: string;
  /** Delivery status for this recipient */
  status: SmsStatus;
  /** Error message (if delivery to this recipient failed) */
  error?: string;
}

/** Bulk SMS input */
export interface BulkSmsInput {
  /** Array of SMS messages to send */
  messages: SmsInput[];
}

// ============================================================================
// SMS Contract
// ============================================================================

/**
 * Portable SMS contract.
 *
 * Operations:
 *   - send: Send a single SMS message
 *   - sendBulk: Send multiple SMS messages as a batch
 *   - getMessageStatus: Check delivery status of a sent message
 *
 * Provider-specific limitations:
 *   - Sender ID (alphanumeric) support varies by country/provider
 *   - Scheduled messaging may not be supported by all providers
 *   - Bulk send limits are provider-dependent
 *   - Delivery reports may have different granularity across providers
 */
export interface SmsContract extends Contract<SmsInput, SmsResult> {
  /** Send a single SMS message */
  send(input: SmsInput): Promise<SmsResult>;
  /** Send multiple SMS messages as a batch */
  sendBulk(input: BulkSmsInput): Promise<SmsResult[]>;
  /** Check delivery status of a sent message */
  getMessageStatus(messageId: string): Promise<SmsResult>;
}
