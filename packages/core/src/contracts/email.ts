/**
 * [File Info]
 * Name: email.ts
 * Purpose: Framework-independent email contract for UAIF
 * Module: Core Contracts
 *
 * UAIF Email Contract
 *
 * Portable email abstraction covering single sends, bulk sends, and template
 * retrieval. Provider adapters translate these operations into provider-specific
 * SDK calls.
 *
 * Template semantics:
 *   - getTemplate() returns null when the provider does not expose a template
 *     retrieval API. This is documented per-provider.
 *
 * @module @uaif/core/contracts/email
 */

import type { Contract, ContractMetadata } from './index.js';

// ============================================================================
// Email Types
// ============================================================================

/** Email attachment */
export interface EmailAttachment {
  /** Filename including extension */
  filename: string;
  /** File content as Uint8Array or base64-encoded string */
  content: Uint8Array | string;
  /** MIME type (e.g., 'application/pdf') */
  contentType?: string;
}

/** Email input — used for sending emails */
export interface EmailInput {
  /** Recipient email address(es) */
  to: string | string[];
  /** Email subject line */
  subject: string;
  /** HTML body content */
  html?: string;
  /** Plain text body content (fallback for non-HTML clients) */
  text?: string;
  /** Sender address (overrides adapter default) */
  from?: string;
  /** Reply-to address */
  replyTo?: string;
  /** File attachments */
  attachments?: EmailAttachment[];
  /** Provider-specific tags for tracking/categorization */
  tags?: Record<string, string>;
  /** Arbitrary metadata (provider-specific usage) */
  metadata?: Record<string, unknown>;
}

/** Email result */
export interface EmailResult {
  /** Whether the send was successful */
  success: boolean;
  /** Provider message/email identifier */
  id?: string;
  /** Error message (if send failed) */
  error?: string;
  /** Provider-specific error code */
  errorCode?: string;
}

/** Bulk email input */
export interface BulkEmailInput {
  /** Array of emails to send */
  emails: EmailInput[];
}

// ============================================================================
// Email Contract
// ============================================================================

/**
 * Portable email contract.
 *
 * Operations:
 *   - send: Send a single email
 *   - sendBulk: Send multiple emails in a batch
 *   - getTemplate: Retrieve a template by ID (returns null if unsupported)
 *
 * Provider-specific limitations:
 *   - Resend does not expose a template retrieval API; getTemplate returns null
 *   - Bulk send limits vary by provider (Resend: 100 per batch)
 *   - Attachment size limits are provider-dependent
 */
export interface EmailContract extends Contract<EmailInput, EmailResult> {
  /** Send a single email */
  send(input: EmailInput): Promise<EmailResult>;
  /** Send multiple emails as a batch */
  sendBulk(input: BulkEmailInput): Promise<EmailResult[]>;
  /** Retrieve a template by ID (returns null if provider does not support this) */
  getTemplate(templateId: string): Promise<unknown | null>;
}
