import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ClerkAuthAdapter, createClerkAdapter } from '../index.js';

describe('ClerkAuthAdapter', () => {
  const config = {
    publishableKey: 'pk_test_123',
    secretKey: 'sk_test_456',
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createClerkAdapter(config);
    expect(adapter).toBeInstanceOf(ClerkAuthAdapter);
    expect(adapter.metadata.id).toBe('clerk');
    expect(adapter.metadata.segment).toBe('auth');
    expect(adapter.portable).toBe(true);
  });

  it('requires secretKey for login if missing', async () => {
    const adapter = new ClerkAuthAdapter({ publishableKey: 'pk_test_123' });
    const result = await adapter.login({ email: 'test@example.com', password: 'password123' });
    expect(result.success).toBe(false);
    expect(result.error).toContain('Secret key required');
  });

  it('performs login successfully when credentials are valid', async () => {
    const adapter = new ClerkAuthAdapter(config);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = url.toString();
      if (urlStr.includes('/client/sessions')) {
        return new Response(
          JSON.stringify({
            id: 'sess_1',
            token: 'jwt_token_1',
            user_id: 'user_1',
            expire_at: Date.now() + 3600000,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (urlStr.includes('/client')) {
        return new Response(
          JSON.stringify({
            sessions: [{ user_id: 'user_1' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (urlStr.includes('/users/user_1')) {
        return new Response(
          JSON.stringify({
            id: 'user_1',
            email_addresses: [{ email_address: 'test@example.com', verification: { status: 'verified' } }],
            first_name: 'John',
            last_name: 'Doe',
            image_url: 'https://img.clerk.com/user1',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const result = await adapter.login({ email: 'test@example.com', password: 'password123' });
    expect(result.success).toBe(true);
    expect(result.user?.id).toBe('user_1');
    expect(result.user?.email).toBe('test@example.com');
    expect(result.user?.displayName).toBe('John Doe');
    expect(result.session?.id).toBe('sess_1');
    expect(await adapter.isAuthenticated()).toBe(true);
  });

  it('registers a new user successfully', async () => {
    const adapter = new ClerkAuthAdapter(config);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = url.toString();
      if (urlStr.includes('/users')) {
        return new Response(
          JSON.stringify({
            id: 'user_new',
            email_addresses: [{ email_address: 'new@example.com' }],
            first_name: 'Jane',
            last_name: 'Doe',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const res = await adapter.register({
      email: 'new@example.com',
      password: 'secretPassword',
      displayName: 'Jane Doe',
    });

    expect(res.success).toBe(true);
    expect(res.user?.id).toBe('user_new');
    expect(res.user?.displayName).toBe('Jane Doe');
  });

  it('handles logout and token verification', async () => {
    const adapter = new ClerkAuthAdapter(config);

    let sessionDeleted = false;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = url.toString();
      if (urlStr.includes('/client/sessions/current')) {
        sessionDeleted = true;
        return new Response(null, { status: 200 });
      }
      if (urlStr.includes('/client')) {
        return new Response(
          JSON.stringify({
            sessions: [{ user_id: 'user_1' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (urlStr.includes('/users/user_1')) {
        return new Response(
          JSON.stringify({
            id: 'user_1',
            email_addresses: [{ email_address: 'test@example.com' }],
            first_name: 'John',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const verifiedUser = await adapter.verifyToken('valid_token');
    expect(verifiedUser?.id).toBe('user_1');

    await adapter.logout();
    expect(await adapter.isAuthenticated()).toBe(false);
  });
});
