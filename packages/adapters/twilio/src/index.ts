import type {
  SmsContract,
  SmsInput,
  SmsResult,
  SmsRecipientResult,
  BulkSmsInput,
  ContractMetadata,
} from '@uaif/core';

import twilio from 'twilio';

export interface TwilioAdapterConfig {
  accountSid: string;
  authToken: string;
  fromNumber?: string;
  messagingServiceSid?: string;
}

export class TwilioSmsAdapter implements SmsContract {
  readonly metadata: ContractMetadata = {
    id: 'twilio',
    version: '0.1.0',
    segment: 'sms',
    description: 'Twilio SMS adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route', 'server-action'],
  };

  readonly portable = true;

  private config: TwilioAdapterConfig;
  private client: ReturnType<typeof twilio>;

  constructor(config: TwilioAdapterConfig) {
    this.config = config;
    this.client = twilio(config.accountSid, config.authToken);
  }

  async send(input: SmsInput): Promise<SmsResult> {
    try {
      const to = Array.isArray(input.to) ? input.to : [input.to];
      const recipients: SmsRecipientResult[] = [];

      for (const recipient of to) {
        try {
          const messageData: Record<string, unknown> = {
            body: input.body,
            to: recipient,
          };

          if (input.messagingServiceSid || this.config.messagingServiceSid) {
            messageData.messagingServiceSid =
              input.messagingServiceSid || this.config.messagingServiceSid;
          } else if (input.from || this.config.fromNumber) {
            messageData.from = input.from || this.config.fromNumber;
          } else {
            throw new Error('Either fromNumber or messagingServiceSid must be configured');
          }

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const message = await this.client.messages.create(messageData as any);

          recipients.push({
            to: recipient,
            messageId: message.sid,
            status: this.mapTwilioStatus(message.status || 'unknown'),
          } as SmsRecipientResult);
        } catch (err) {
          const error = err as Error;
          recipients.push({
            to: recipient,
            status: 'failed',
            error: error.message,
          });
        }
      }

      const allFailed = recipients.every((r) => r.status === 'failed');
      const firstSuccess = recipients.find((r) => r.status !== 'failed');

      return {
        success: !allFailed,
        messageId: firstSuccess?.messageId,
        status: firstSuccess?.status || 'failed',
        recipients,
        raw: recipients,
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

  async sendBulk(input: BulkSmsInput): Promise<SmsResult[]> {
    const results: SmsResult[] = [];

    for (const message of input.messages) {
      const result = await this.send(message);
      results.push(result);
    }

    return results;
  }

  async getMessageStatus(messageId: string): Promise<SmsResult> {
    try {
      const message = await this.client.messages(messageId).fetch();

      return {
        success: true,
        messageId: message.sid,
        status: this.mapTwilioStatus(message.status),
        raw: message,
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

  getTwilioClient(): ReturnType<typeof twilio> {
    return this.client;
  }

  private mapTwilioStatus(status: string): SmsResult['status'] {
    const statusMap: Record<string, SmsResult['status']> = {
      queued: 'queued',
      sent: 'sent',
      delivered: 'delivered',
      undelivered: 'undelivered',
      failed: 'failed',
      busy: 'failed',
      'no-answer': 'failed',
      canceled: 'failed',
      pending: 'queued',
      accepting: 'queued',
      scheduling: 'queued',
      scheduled: 'queued',
      reading: 'queued',
      preparing: 'queued',
      initiated: 'queued',
    };
    return statusMap[status] || 'queued';
  }
}

export function createTwilioAdapter(config: TwilioAdapterConfig): TwilioSmsAdapter {
  return new TwilioSmsAdapter(config);
}
