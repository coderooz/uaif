/**
 * UAIF Next.js Adapter
 *
 * Next.js-specific adapter for UAIF integrations.
 * Provides Server Components, Route Handlers, Server Actions,
 * and Middleware support for App Router and Pages Router.
 *
 * @module @uaif/adapter-next
 */

import type {
  AuthContract,
  DatabaseContract,
  StorageContract,
  PaymentContract,
  UAIFUser,
  UAIFSession,
  LoginInput,
  RegisterInput,
  QueryOptions,
  QueryFilter,
  DBDocument,
  QueryResult,
  FileMetadata,
  FileUploadResult,
  PaymentInput,
  PaymentResult,
  RefundResult,
} from '@uaif/core';

/**
 * Next.js adapter configuration.
 */
export interface NextAdapterConfig {
  /** Next.js version */
  version?: string;
  /** App Router or Pages Router */
  router?: 'app' | 'pages';
  /** Whether to enable middleware support */
  middleware?: boolean;
}

export interface NextMiddlewareOptions {
  /** Paths that require authentication */
  protectedPaths?: string[];
  /** Login path to redirect unauthenticated users */
  loginPath?: string;
  /** Custom auth checker function */
  isAuthorized?: (user: UAIFUser | null, pathname: string) => boolean | Promise<boolean>;
}

// ============================================================================
// Auth Provider for Next.js
// ============================================================================

export interface NextAuthProvider {
  contract: AuthContract;
  getServerSession: () => Promise<UAIFSession | null>;
  getCurrentUser: () => Promise<UAIFUser | null>;
  handleAuthRequest: (req: Request) => Promise<Response>;
}

export function createAuthProvider(contract: AuthContract): NextAuthProvider {
  return {
    contract,
    getServerSession: async () => contract.getSession(),
    getCurrentUser: async () => contract.getCurrentUser(),
    handleAuthRequest: async (req: Request): Promise<Response> => {
      const url = new URL(req.url);
      const action = url.pathname.split('/').pop();

      try {
        if (req.method === 'GET') {
          if (action === 'session') {
            const session = await contract.getSession();
            return Response.json({ session });
          }
          if (action === 'user') {
            const user = await contract.getCurrentUser();
            return Response.json({ user });
          }
          if (action === 'authenticated') {
            const isAuth = await contract.isAuthenticated();
            return Response.json({ authenticated: isAuth });
          }
        } else if (req.method === 'POST') {
          if (action === 'login') {
            const body = (await req.json()) as LoginInput;
            const result = await contract.login(body);
            return Response.json(result, { status: result.success ? 200 : 401 });
          }
          if (action === 'register') {
            const body = (await req.json()) as RegisterInput;
            const result = await contract.register(body);
            return Response.json(result, { status: result.success ? 200 : 400 });
          }
          if (action === 'logout') {
            await contract.logout();
            return Response.json({ success: true });
          }
        }
        return Response.json({ error: 'Endpoint not found' }, { status: 404 });
      } catch (err: unknown) {
        const error = err instanceof Error ? err.message : String(err);
        return Response.json({ error }, { status: 500 });
      }
    },
  };
}

// ============================================================================
// Database Provider for Next.js
// ============================================================================

export interface NextDatabaseProvider<TDocument extends DBDocument = DBDocument> {
  contract: DatabaseContract<TDocument>;
  find: (query?: QueryOptions) => Promise<QueryResult<TDocument>>;
  findById: (id: string) => Promise<TDocument | null>;
  findOne: (filter: QueryFilter[]) => Promise<TDocument | null>;
  create: (data: Partial<TDocument>) => Promise<TDocument>;
  update: (id: string, data: Partial<TDocument>) => Promise<TDocument>;
  delete: (id: string) => Promise<boolean>;
  count: (filter?: QueryFilter[]) => Promise<number>;
}

export function createDatabaseProvider<TDocument extends DBDocument = DBDocument>(
  contract: DatabaseContract<TDocument>,
): NextDatabaseProvider<TDocument> {
  return {
    contract,
    find: (query) => contract.find(query),
    findById: (id) => contract.findById(id),
    findOne: (filter) => contract.findOne(filter),
    create: (data) => contract.create(data),
    update: (id, data) => contract.update(id, data),
    delete: (id) => contract.delete(id),
    count: (filter) => contract.count(filter),
  };
}

// ============================================================================
// Storage Provider for Next.js
// ============================================================================

export interface NextStorageProvider {
  contract: StorageContract;
  delete: (fileId: string) => Promise<boolean>;
  getMetadata: (fileId: string) => Promise<FileMetadata | null>;
  getUrl: (fileId: string, options?: { expiry?: number }) => Promise<string>;
  list: (folder?: string, options?: QueryOptions) => Promise<FileMetadata[]>;
  handleUploadRequest: (req: Request) => Promise<Response>;
}

export function createStorageProvider(contract: StorageContract): NextStorageProvider {
  return {
    contract,
    delete: (fileId) => contract.delete(fileId),
    getMetadata: (fileId) => contract.getMetadata(fileId),
    getUrl: (fileId, options) => contract.getUrl(fileId, options),
    list: (folder, options) => contract.list(folder, options),
    handleUploadRequest: async (req: Request): Promise<Response> => {
      try {
        if (req.method !== 'POST') {
          return Response.json({ error: 'Method not allowed' }, { status: 405 });
        }

        const contentType = req.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const body = (await req.json()) as {
            name: string;
            mimeType: string;
            contentBase64: string;
            folder?: string;
          };
          const bytes = Uint8Array.from(atob(body.contentBase64), (c) => c.charCodeAt(0));
          const blob = new Blob([bytes], { type: body.mimeType });
          const result: FileUploadResult = await contract.upload({
            name: body.name,
            mimeType: body.mimeType,
            content: blob,
            folder: body.folder,
          });
          return Response.json(result, { status: result.success ? 200 : 400 });
        }

        return Response.json({ error: 'Unsupported media type' }, { status: 415 });
      } catch (err: unknown) {
        const error = err instanceof Error ? err.message : String(err);
        return Response.json({ error }, { status: 500 });
      }
    },
  };
}

// ============================================================================
// Payment Provider for Next.js
// ============================================================================

export interface NextPaymentProvider {
  contract: PaymentContract;
  createOrder: (input: PaymentInput) => Promise<PaymentResult>;
  capturePayment: (paymentId: string, amount?: number) => Promise<PaymentResult>;
  refund: (paymentId: string, amount?: number) => Promise<RefundResult>;
  getPaymentStatus: (orderId: string) => Promise<PaymentResult>;
  verifyPayment: (params: Record<string, unknown>) => Promise<boolean>;
  handleWebhook: (req: Request) => Promise<Response>;
}

export function createPaymentProvider(contract: PaymentContract): NextPaymentProvider {
  return {
    contract,
    createOrder: (input) => contract.createOrder(input),
    capturePayment: (paymentId, amount) => contract.capturePayment(paymentId, amount),
    refund: (paymentId, amount) => contract.refund(paymentId, amount),
    getPaymentStatus: (orderId) => contract.getPaymentStatus(orderId),
    verifyPayment: (params) => contract.verifyPayment(params),
    handleWebhook: async (req: Request): Promise<Response> => {
      try {
        if (req.method !== 'POST') {
          return Response.json({ error: 'Method not allowed' }, { status: 405 });
        }
        const body = (await req.json()) as Record<string, unknown>;
        const isValid = await contract.verifyPayment(body);
        if (!isValid) {
          return Response.json({ error: 'Invalid webhook signature' }, { status: 400 });
        }
        return Response.json({ received: true });
      } catch (err: unknown) {
        const error = err instanceof Error ? err.message : String(err);
        return Response.json({ error }, { status: 500 });
      }
    },
  };
}

// ============================================================================
// Middleware for Next.js
// ============================================================================

export function createMiddleware(contract: AuthContract, options: NextMiddlewareOptions = {}) {
  const protectedPaths = options.protectedPaths ?? ['/dashboard', '/account', '/admin'];
  const loginPath = options.loginPath ?? '/login';

  return async (req: Request): Promise<Response | null> => {
    const url = new URL(req.url);
    const pathname = url.pathname;

    const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
    if (!isProtected) {
      return null;
    }

    const isAuth = await contract.isAuthenticated();
    if (isAuth) {
      if (options.isAuthorized) {
        const user = await contract.getCurrentUser();
        const authorized = await options.isAuthorized(user, pathname);
        if (!authorized) {
          return new Response('Forbidden', { status: 403 });
        }
      }
      return null;
    }

    const redirectUrl = new URL(loginPath, url.origin);
    redirectUrl.searchParams.set('redirect', pathname);
    return Response.redirect(redirectUrl.toString(), 307);
  };
}

export async function getServerSession(contract: AuthContract): Promise<UAIFSession | null> {
  return contract.getSession();
}

export async function getCurrentUser(contract: AuthContract): Promise<UAIFUser | null> {
  return contract.getCurrentUser();
}

// ============================================================================
// Next.js Adapter Factory
// ============================================================================

export function createNextAdapter(config?: NextAdapterConfig) {
  return {
    name: 'next',
    version: '0.1.0',
    config,
    createAuthProvider,
    createDatabaseProvider,
    createStorageProvider,
    createPaymentProvider,
    createMiddleware,
  };
}
