/**
 * UAIF React Adapter
 *
 * React-specific adapter for UAIF integrations.
 * Provides React hooks and context for provider integrations.
 *
 * @module @uaif/adapter-react
 */

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type {
  AuthContract,
  DatabaseContract,
  StorageContract,
  PaymentContract,
  UAIFUser,
  UAIFSession,
  LoginInput,
  RegisterInput,
  AuthResult,
  QueryOptions,
  QueryFilter,
  DBDocument,
  QueryResult,
  FileUploadInput,
  FileUploadResult,
  FileMetadata,
  PaymentInput,
  PaymentResult,
  RefundResult,
} from '@uaif/core';

/** React adapter configuration */
export interface ReactAdapterConfig {
  devTools?: boolean;
  errorBoundary?: boolean;
}

// ============================================================================
// Auth Provider & Hook
// ============================================================================

export interface AuthContextValue {
  user: UAIFUser | null;
  session: UAIFSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (input: LoginInput) => Promise<AuthResult>;
  logout: () => Promise<void>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  refresh: () => Promise<void>;
  contract: AuthContract;
}

export function createAuthProvider(contract: AuthContract) {
  const AuthContext = createContext<AuthContextValue | null>(null);

  function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UAIFUser | null>(null);
    const [session, setSession] = useState<UAIFSession | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [currentUser, currentSession] = await Promise.all([
          contract.getCurrentUser(),
          contract.getSession(),
        ]);
        setUser(currentUser);
        setSession(currentSession);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    }, []);

    useEffect(() => {
      void refresh();
    }, [refresh]);

    const login = useCallback(
      async (input: LoginInput): Promise<AuthResult> => {
        setIsLoading(true);
        setError(null);
        try {
          const res = await contract.login(input);
          if (res.success) {
            setUser(res.user ?? null);
            setSession(res.session ?? null);
          } else {
            setError(res.error ?? 'Authentication failed');
          }
          return res;
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : String(err);
          setError(errMsg);
          return { success: false, error: errMsg };
        } finally {
          setIsLoading(false);
        }
      },
      [],
    );

    const logout = useCallback(async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        await contract.logout();
        setUser(null);
        setSession(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    }, []);

    const register = useCallback(
      async (input: RegisterInput): Promise<AuthResult> => {
        setIsLoading(true);
        setError(null);
        try {
          const res = await contract.register(input);
          if (res.success) {
            setUser(res.user ?? null);
            setSession(res.session ?? null);
          } else {
            setError(res.error ?? 'Registration failed');
          }
          return res;
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : String(err);
          setError(errMsg);
          return { success: false, error: errMsg };
        } finally {
          setIsLoading(false);
        }
      },
      [],
    );

    const value = useMemo<AuthContextValue>(
      () => ({
        user,
        session,
        isAuthenticated: !!user,
        isLoading,
        error,
        login,
        logout,
        register,
        refresh,
        contract,
      }),
      [user, session, isLoading, error, login, logout, register, refresh],
    );

    return React.createElement(AuthContext.Provider, { value }, children);
  }

  function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) {
      throw new Error('useAuth must be used within an AuthProvider');
    }
    return ctx;
  }

  return {
    Provider: AuthProvider,
    useAuth,
    contract,
  };
}

// ============================================================================
// Database Provider & Hook
// ============================================================================

export interface DatabaseContextValue<TDocument extends DBDocument = DBDocument> {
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
) {
  const DatabaseContext = createContext<DatabaseContextValue<TDocument> | null>(null);

  function DatabaseProvider({ children }: { children: React.ReactNode }) {
    const value = useMemo<DatabaseContextValue<TDocument>>(
      () => ({
        contract,
        find: (query) => contract.find(query),
        findById: (id) => contract.findById(id),
        findOne: (filter) => contract.findOne(filter),
        create: (data) => contract.create(data),
        update: (id, data) => contract.update(id, data),
        delete: (id) => contract.delete(id),
        count: (filter) => contract.count(filter),
      }),
      [],
    );

    return React.createElement(DatabaseContext.Provider, { value }, children);
  }

  function useDatabase(): DatabaseContextValue<TDocument> {
    const ctx = useContext(DatabaseContext);
    if (!ctx) {
      throw new Error('useDatabase must be used within a DatabaseProvider');
    }
    return ctx;
  }

  return {
    Provider: DatabaseProvider,
    useDatabase,
    contract,
  };
}

// ============================================================================
// Storage Provider & Hook
// ============================================================================

export interface StorageContextValue {
  contract: StorageContract;
  upload: (input: FileUploadInput) => Promise<FileUploadResult>;
  delete: (fileId: string) => Promise<boolean>;
  getMetadata: (fileId: string) => Promise<FileMetadata | null>;
  getUrl: (fileId: string, options?: { expiry?: number }) => Promise<string>;
  list: (folder?: string, options?: QueryOptions) => Promise<FileMetadata[]>;
}

export function createStorageProvider(contract: StorageContract) {
  const StorageContext = createContext<StorageContextValue | null>(null);

  function StorageProvider({ children }: { children: React.ReactNode }) {
    const value = useMemo<StorageContextValue>(
      () => ({
        contract,
        upload: (input) => contract.upload(input),
        delete: (fileId) => contract.delete(fileId),
        getMetadata: (fileId) => contract.getMetadata(fileId),
        getUrl: (fileId, options) => contract.getUrl(fileId, options),
        list: (folder, options) => contract.list(folder, options),
      }),
      [],
    );

    return React.createElement(StorageContext.Provider, { value }, children);
  }

  function useStorage(): StorageContextValue {
    const ctx = useContext(StorageContext);
    if (!ctx) {
      throw new Error('useStorage must be used within a StorageProvider');
    }
    return ctx;
  }

  return {
    Provider: StorageProvider,
    useStorage,
    contract,
  };
}

// ============================================================================
// Payment Provider & Hook
// ============================================================================

export interface PaymentContextValue {
  contract: PaymentContract;
  createOrder: (input: PaymentInput) => Promise<PaymentResult>;
  capturePayment: (paymentId: string, amount?: number) => Promise<PaymentResult>;
  refund: (paymentId: string, amount?: number) => Promise<RefundResult>;
  getPaymentStatus: (orderId: string) => Promise<PaymentResult>;
  verifyPayment: (params: Record<string, unknown>) => Promise<boolean>;
}

export function createPaymentProvider(contract: PaymentContract) {
  const PaymentContext = createContext<PaymentContextValue | null>(null);

  function PaymentProvider({ children }: { children: React.ReactNode }) {
    const value = useMemo<PaymentContextValue>(
      () => ({
        contract,
        createOrder: (input) => contract.createOrder(input),
        capturePayment: (paymentId, amount) => contract.capturePayment(paymentId, amount),
        refund: (paymentId, amount) => contract.refund(paymentId, amount),
        getPaymentStatus: (orderId) => contract.getPaymentStatus(orderId),
        verifyPayment: (params) => contract.verifyPayment(params),
      }),
      [],
    );

    return React.createElement(PaymentContext.Provider, { value }, children);
  }

  function usePayment(): PaymentContextValue {
    const ctx = useContext(PaymentContext);
    if (!ctx) {
      throw new Error('usePayment must be used within a PaymentProvider');
    }
    return ctx;
  }

  return {
    Provider: PaymentProvider,
    usePayment,
    contract,
  };
}

// ============================================================================
// Top-Level Universal Components & Hooks
// ============================================================================

const UniversalAuthContext = createContext<AuthContextValue | null>(null);
const UniversalDatabaseContext = createContext<DatabaseContextValue<any> | null>(null);
const UniversalStorageContext = createContext<StorageContextValue | null>(null);
const UniversalPaymentContext = createContext<PaymentContextValue | null>(null);

export interface AuthProviderProps {
  contract: AuthContract;
  children: React.ReactNode;
}

export function AuthProvider({ contract, children }: AuthProviderProps) {
  const [user, setUser] = useState<UAIFUser | null>(null);
  const [session, setSession] = useState<UAIFSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [currentUser, currentSession] = await Promise.all([
        contract.getCurrentUser(),
        contract.getSession(),
      ]);
      setUser(currentUser);
      setSession(currentSession);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }, [contract]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(
    async (input: LoginInput): Promise<AuthResult> => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await contract.login(input);
        if (res.success) {
          setUser(res.user ?? null);
          setSession(res.session ?? null);
        } else {
          setError(res.error ?? 'Authentication failed');
        }
        return res;
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : String(err);
        setError(errMsg);
        return { success: false, error: errMsg };
      } finally {
        setIsLoading(false);
      }
    },
    [contract],
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await contract.logout();
      setUser(null);
      setSession(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }, [contract]);

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthResult> => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await contract.register(input);
        if (res.success) {
          setUser(res.user ?? null);
          setSession(res.session ?? null);
        } else {
          setError(res.error ?? 'Registration failed');
        }
        return res;
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : String(err);
        setError(errMsg);
        return { success: false, error: errMsg };
      } finally {
        setIsLoading(false);
      }
    },
    [contract],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isAuthenticated: !!user,
      isLoading,
      error,
      login,
      logout,
      register,
      refresh,
      contract,
    }),
    [user, session, isLoading, error, login, logout, register, refresh, contract],
  );

  return React.createElement(UniversalAuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(UniversalAuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export interface DatabaseProviderProps<TDocument extends DBDocument = DBDocument> {
  contract: DatabaseContract<TDocument>;
  children: React.ReactNode;
}

export function DatabaseProvider<TDocument extends DBDocument = DBDocument>({
  contract,
  children,
}: DatabaseProviderProps<TDocument>) {
  const value = useMemo<DatabaseContextValue<TDocument>>(
    () => ({
      contract,
      find: (query) => contract.find(query),
      findById: (id) => contract.findById(id),
      findOne: (filter) => contract.findOne(filter),
      create: (data) => contract.create(data),
      update: (id, data) => contract.update(id, data),
      delete: (id) => contract.delete(id),
      count: (filter) => contract.count(filter),
    }),
    [contract],
  );

  return React.createElement(UniversalDatabaseContext.Provider, { value }, children);
}

export function useDatabase<TDocument extends DBDocument = DBDocument>(): DatabaseContextValue<TDocument> {
  const ctx = useContext(UniversalDatabaseContext);
  if (!ctx) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return ctx as DatabaseContextValue<TDocument>;
}

export interface StorageProviderProps {
  contract: StorageContract;
  children: React.ReactNode;
}

export function StorageProvider({ contract, children }: StorageProviderProps) {
  const value = useMemo<StorageContextValue>(
    () => ({
      contract,
      upload: (input) => contract.upload(input),
      delete: (fileId) => contract.delete(fileId),
      getMetadata: (fileId) => contract.getMetadata(fileId),
      getUrl: (fileId, options) => contract.getUrl(fileId, options),
      list: (folder, options) => contract.list(folder, options),
    }),
    [contract],
  );

  return React.createElement(UniversalStorageContext.Provider, { value }, children);
}

export function useStorage(): StorageContextValue {
  const ctx = useContext(UniversalStorageContext);
  if (!ctx) {
    throw new Error('useStorage must be used within a StorageProvider');
  }
  return ctx;
}

export interface PaymentProviderProps {
  contract: PaymentContract;
  children: React.ReactNode;
}

export function PaymentProvider({ contract, children }: PaymentProviderProps) {
  const value = useMemo<PaymentContextValue>(
    () => ({
      contract,
      createOrder: (input) => contract.createOrder(input),
      capturePayment: (paymentId, amount) => contract.capturePayment(paymentId, amount),
      refund: (paymentId, amount) => contract.refund(paymentId, amount),
      getPaymentStatus: (orderId) => contract.getPaymentStatus(orderId),
      verifyPayment: (params) => contract.verifyPayment(params),
    }),
    [contract],
  );

  return React.createElement(UniversalPaymentContext.Provider, { value }, children);
}

export function usePayment(): PaymentContextValue {
  const ctx = useContext(UniversalPaymentContext);
  if (!ctx) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return ctx;
}

// ============================================================================
// React Adapter Factory
// ============================================================================

export function createReactAdapter(config?: ReactAdapterConfig) {
  return {
    name: 'react',
    version: '0.1.0',
    config,
    createAuthProvider,
    createDatabaseProvider,
    createStorageProvider,
    createPaymentProvider,
  };
}
