import type {
  EmailContract,
  EmailInput,
  EmailResult,
  BulkEmailInput,
  EmailAttachment,
  ContractMetadata,
} from '@uaif/core';

import { Resend } from 'resend';

export interface ResendAdapterConfig {
  apiKey: string;
  defaultFrom?: string;
}

export class ResendEmailAdapter implements EmailContract {
  readonly metadata: ContractMetadata = {
    id: 'resend',
    version: '0.1.0',
    segment: 'email',
    description: 'Resend email adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route', 'server-action'],
  };

  readonly portable = true;

  private config: ResendAdapterConfig;
  private resend: Resend;

  constructor(config: ResendAdapterConfig) {
    this.config = config;
    this.resend = new Resend(config.apiKey);
  }

  async send(input: EmailInput): Promise<EmailResult> {
    try {
      const to = Array.isArray(input.to) ? input.to : [input.to];

      const emailData: Record<string, unknown> = {
        from: input.from || this.config.defaultFrom || 'onboarding@resend.dev',
        to,
        subject: input.subject,
      };

      if (input.html) {
        emailData.html = input.html;
      }

      if (input.text) {
        emailData.text = input.text;
      }

      if (input.replyTo) {
        emailData.reply_to = input.replyTo;
      }

      if (input.attachments && input.attachments.length > 0) {
        emailData.attachments = input.attachments.map((att: EmailAttachment) => ({
          filename: att.filename,
          content: Buffer.isBuffer(att.content)
            ? att.content.toString('base64')
            : att.content,
        }));
      }

      if (input.tags && Object.keys(input.tags).length > 0) {
        emailData.tags = Object.entries(input.tags).map(([name, value]) => ({
          name,
          value,
        }));
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await this.resend.emails.send(emailData as any);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to send email',
          errorCode: error.name,
        };
      }

      return {
        success: true,
        id: data?.id,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: err.message,
      };
    }
  }

  async sendBulk(input: BulkEmailInput): Promise<EmailResult[]> {
    const results: EmailResult[] = [];

    for (const email of input.emails) {
      const result = await this.send(email);
      results.push(result);
    }

    return results;
  }

  async getTemplate(_templateId: string): Promise<unknown | null> {
    return null;
  }

  getResendClient(): Resend {
    return this.resend;
  }
}

export function createResendAdapter(config: ResendAdapterConfig): ResendEmailAdapter {
  return new ResendEmailAdapter(config);
}
