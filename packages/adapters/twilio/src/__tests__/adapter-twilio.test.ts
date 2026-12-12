import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TwilioSmsAdapter, createTwilioAdapter } from '../index.js';

const mockMessagesCreate = vi.fn();

vi.mock('twilio', () => ({
  default: vi.fn(() => ({
    messages: {
      create: mockMessagesCreate,
    },
  })),
}));

describe('TwilioSmsAdapter', () => {
  const config = {
    accountSid: 'AC_test_account_sid_123',
    authToken: 'auth_token_456',
    fromNumber: '+15550001111',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createTwilioAdapter(config);
    expect(adapter).toBeInstanceOf(TwilioSmsAdapter);
    expect(adapter.metadata.id).toBe('twilio');
    expect(adapter.metadata.segment).toBe('sms');
    expect(adapter.portable).toBe(true);
  });

  it('sends an SMS successfully', async () => {
    mockMessagesCreate.mockResolvedValueOnce({
      sid: 'SM_msg_123',
      status: 'sent',
    });

    const adapter = new TwilioSmsAdapter(config);
    const result = await adapter.send({
      to: '+15559998888',
      body: 'Your verification code is 123456',
    });

    expect(result.success).toBe(true);
    expect(result.messageId).toBe('SM_msg_123');
    expect(result.status).toBe('sent');
    expect(result.recipients?.length).toBe(1);
    expect(result.recipients?.[0].to).toBe('+15559998888');
  });

  it('sends bulk SMS messages', async () => {
    mockMessagesCreate.mockResolvedValue({
      sid: 'SM_bulk',
      status: 'delivered',
    });

    const adapter = new TwilioSmsAdapter(config);
    const results = await adapter.sendBulk({
      messages: [
        { to: '+1555111', body: 'Msg 1' },
        { to: '+1555222', body: 'Msg 2' },
      ],
    });

    expect(results.length).toBe(2);
    expect(results[0].success).toBe(true);
    expect(results[1].success).toBe(true);
  });

  it('handles partial failures and missing from configuration', async () => {
    const noFromAdapter = new TwilioSmsAdapter({
      accountSid: 'AC_1',
      authToken: 'tok_1',
    });

    const result = await noFromAdapter.send({
      to: '+1555000',
      body: 'No sender configured',
    });

    expect(result.success).toBe(false);
    expect(result.status).toBe('failed');
  });
});
