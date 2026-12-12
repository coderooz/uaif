import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ResendEmailAdapter, createResendAdapter } from '../index.js';

const mockSend = vi.fn();

vi.mock('resend', () => {
  return {
    Resend: class {
      emails = { send: mockSend };
    },
  };
});

describe('ResendEmailAdapter', () => {
  const config = {
    apiKey: 're_test_key_123',
    defaultFrom: 'hello@example.com',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createResendAdapter(config);
    expect(adapter).toBeInstanceOf(ResendEmailAdapter);
    expect(adapter.metadata.id).toBe('resend');
    expect(adapter.metadata.segment).toBe('email');
    expect(adapter.portable).toBe(true);
    expect(adapter.getResendClient()).toBeDefined();
  });

  it('sends an email successfully with attachments and tags', async () => {
    mockSend.mockResolvedValueOnce({
      data: { id: 'email_msg_123' },
      error: null,
    });

    const adapter = new ResendEmailAdapter(config);
    const result = await adapter.send({
      to: 'recipient@example.com',
      subject: 'Welcome to UAIF',
      html: '<h1>Hello!</h1>',
      tags: { category: 'welcome' },
      attachments: [{ filename: 'welcome.txt', content: 'Plain text file' }],
    });

    expect(result.success).toBe(true);
    expect(result.id).toBe('email_msg_123');
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'hello@example.com',
        to: ['recipient@example.com'],
        subject: 'Welcome to UAIF',
      }),
    );
  });

  it('sends bulk emails iteratively', async () => {
    mockSend.mockResolvedValue({
      data: { id: 'bulk_msg' },
      error: null,
    });

    const adapter = new ResendEmailAdapter(config);
    const results = await adapter.sendBulk({
      emails: [
        { to: 'user1@example.com', subject: 'Subject 1', text: 'Body 1' },
        { to: 'user2@example.com', subject: 'Subject 2', text: 'Body 2' },
      ],
    });

    expect(results.length).toBe(2);
    expect(results[0].success).toBe(true);
    expect(results[1].success).toBe(true);
  });

  it('returns failure on API error', async () => {
    mockSend.mockResolvedValueOnce({
      data: null,
      error: { name: 'invalid_api_key', message: 'API key is invalid' },
    });

    const adapter = new ResendEmailAdapter(config);
    const result = await adapter.send({
      to: 'user@example.com',
      subject: 'Test',
      text: 'Test',
    });

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('invalid_api_key');
    expect(result.error).toBe('API key is invalid');
  });
});
