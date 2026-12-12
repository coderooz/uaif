import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FirebaseAuthAdapter, createFirebaseAuthAdapter } from '../index.js';

describe('FirebaseAuthAdapter', () => {
  const config = {
    apiKey: 'AIzaSyFakeApiKey123',
    authDomain: 'test-app.firebaseapp.com',
    projectId: 'test-app',
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createFirebaseAuthAdapter(config);
    expect(adapter).toBeInstanceOf(FirebaseAuthAdapter);
    expect(adapter.metadata.id).toBe('firebase');
    expect(adapter.metadata.segment).toBe('auth');
    expect(adapter.portable).toBe(true);
  });

  it('logs in successfully using Google Identity Toolkit API', async () => {
    const adapter = new FirebaseAuthAdapter(config);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = url.toString();
      if (urlStr.includes('signInWithPassword')) {
        return new Response(
          JSON.stringify({
            localId: 'fb-user-1',
            email: 'user@example.com',
            displayName: 'Firebase User',
            photoUrl: 'https://avatar.com/u1.png',
            idToken: 'fb_token_123',
            expiresIn: '3600',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (urlStr.includes('lookup')) {
        return new Response(
          JSON.stringify({
            users: [
              {
                localId: 'fb-user-1',
                email: 'user@example.com',
                displayName: 'Firebase User',
                photoUrl: 'https://avatar.com/u1.png',
                createdAt: '1700000000',
                lastLoginAt: '1700005000',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const result = await adapter.login({ email: 'user@example.com', password: 'password123' });
    expect(result.success).toBe(true);
    expect(result.user?.id).toBe('fb-user-1');
    expect(result.user?.email).toBe('user@example.com');
    expect(result.session?.id).toBe('fb_token_123');
    expect(await adapter.isAuthenticated()).toBe(true);
  });

  it('registers a user successfully using Google Identity Toolkit API', async () => {
    const adapter = new FirebaseAuthAdapter(config);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = url.toString();
      if (urlStr.includes('signUp')) {
        return new Response(
          JSON.stringify({
            localId: 'fb-user-2',
            email: 'newuser@example.com',
            displayName: 'New FB User',
            idToken: 'fb_token_456',
            expiresIn: '3600',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const result = await adapter.register({
      email: 'newuser@example.com',
      password: 'newPassword123',
      displayName: 'New FB User',
    });

    expect(result.success).toBe(true);
    expect(result.user?.id).toBe('fb-user-2');
    expect(result.user?.email).toBe('newuser@example.com');
  });

  it('looks up user by token and verifies tokens', async () => {
    const adapter = new FirebaseAuthAdapter(config);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = url.toString();
      if (urlStr.includes('lookup')) {
        return new Response(
          JSON.stringify({
            users: [
              {
                localId: 'fb-user-1',
                email: 'user@example.com',
                displayName: 'Firebase User',
                photoUrl: 'https://avatar.com/u1.png',
                createdAt: '1700000000',
                lastLoginAt: '1700005000',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(null, { status: 404 });
    });

    const user = await adapter.verifyToken('valid_fb_token');
    expect(user?.id).toBe('fb-user-1');
    expect(user?.email).toBe('user@example.com');

    await adapter.logout();
    expect(await adapter.isAuthenticated()).toBe(false);
  });
});
