/**
 * UAIF Expo Adapter
 *
 * Expo-specific adapter for UAIF integrations.
 * Provides React Native and Expo-specific integration support,
 * SecureStore token bridging, and mobile context providers.
 *
 * @module @uaif/adapter-expo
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

/**
 * Expo adapter configuration.
 */
export interface ExpoAdapterConfig {
  /** Expo SDK version */
  sdkVersion?: string;
  /** Whether to enable push notifications */
  pushNotifications?: boolean;
  /** Whether to enable biometric auth */
  biometrics?: boolean;
}

/** Storage interface compatible with expo-secure-store */
export interface ExpoSecureStorage {
  getItem: (key: string) => Promise<string | null> | string | null;
  setItem: (key: string, value: string) => Promise<void> | void;
  deleteItem: (key: string) => Promise<void> | void;
}

export interface ExpoAuthOptions {
  /** Secure storage engine (e.g., expo-secure-store) */
  storage?: ExpoSecureStorage;
  /** Storage key for session persistence */
  sessionKey?: string;
}

// In-memory fallback storage
const memoryStorage = new Map<string, string>();
const defaultStorage: ExpoSecureStorage = {
  getItem: (key: string) => memoryStorage.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memoryStorage.set(key, value);
  },
  deleteItem: (key: string) => {
    memoryStorage.delete(key);
  },
};

// ============================================================================
// Expo Auth Provider & Hook
// ============================================================================

export interface ExpoAuthContextValue {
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

export function createAuthProvider(contract: AuthContract, options: ExpoAuthOptions = {}) {
  const storage = options.storage ?? defaultStorage;
  const sessionKey = options.sessionKey ?? 'uaif_session_token';

  const AuthContext = createContext<ExpoAuthContextValue | null>(null);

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
        if (currentSession?.id) {
          await storage.setItem(sessionKey, currentSession.id);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    }, [storage, sessionKey]);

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
            if (res.session?.id) {
              await storage.setItem(sessionKey, res.session.id);
            }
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
      [storage, sessionKey],
    );

    const logout = useCallback(async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        await contract.logout();
        await storage.deleteItem(sessionKey);
        setUser(null);
        setSession(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoading(false);
      }
    }, [storage, sessionKey]);

    const register = useCallback(
      async (input: RegisterInput): Promise<AuthResult> => {
        setIsLoading(true);
        setError(null);
        try {
          const res = await contract.register(input);
          if (res.success) {
            setUser(res.user ?? null);
            setSession(res.session ?? null);
            if (res.session?.id) {
              await storage.setItem(sessionKey, res.session.id);
            }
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
      [storage, sessionKey],
    );

    const value = useMemo<ExpoAuthContextValue>(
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

  function useAuth(): ExpoAuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) {
      throw new Error('useAuth must be used within an Expo AuthProvider');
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
// Expo Database Provider & Hook
// ============================================================================

export interface ExpoDatabaseContextValue<TDocument extends DBDocument = DBDocument> {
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
  const DatabaseContext = createContext<ExpoDatabaseContextValue<TDocument> | null>(null);

  function DatabaseProvider({ children }: { children: React.ReactNode }) {
    const value = useMemo<ExpoDatabaseContextValue<TDocument>>(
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

  function useDatabase(): ExpoDatabaseContextValue<TDocument> {
    const ctx = useContext(DatabaseContext);
    if (!ctx) {
      throw new Error('useDatabase must be used within an Expo DatabaseProvider');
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
// Expo Storage Provider & Hook
// ============================================================================

export interface ExpoStorageContextValue {
  contract: StorageContract;
  upload: (input: FileUploadInput) => Promise<FileUploadResult>;
  delete: (fileId: string) => Promise<boolean>;
  getMetadata: (fileId: string) => Promise<FileMetadata | null>;
  getUrl: (fileId: string, options?: { expiry?: number }) => Promise<string>;
  list: (folder?: string, options?: QueryOptions) => Promise<FileMetadata[]>;
}

export function createStorageProvider(contract: StorageContract) {
  const StorageContext = createContext<ExpoStorageContextValue | null>(null);

  function StorageProvider({ children }: { children: React.ReactNode }) {
    const value = useMemo<ExpoStorageContextValue>(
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

  function useStorage(): ExpoStorageContextValue {
    const ctx = useContext(StorageContext);
    if (!ctx) {
      throw new Error('useStorage must be used within an Expo StorageProvider');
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
// Expo Payment Provider & Hook
// ============================================================================

export interface ExpoPaymentContextValue {
  contract: PaymentContract;
  createOrder: (input: PaymentInput) => Promise<PaymentResult>;
  capturePayment: (paymentId: string, amount?: number) => Promise<PaymentResult>;
  refund: (paymentId: string, amount?: number) => Promise<RefundResult>;
  getPaymentStatus: (orderId: string) => Promise<PaymentResult>;
  verifyPayment: (params: Record<string, unknown>) => Promise<boolean>;
}

export function createPaymentProvider(contract: PaymentContract) {
  const PaymentContext = createContext<ExpoPaymentContextValue | null>(null);

  function PaymentProvider({ children }: { children: React.ReactNode }) {
    const value = useMemo<ExpoPaymentContextValue>(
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

  function usePayment(): ExpoPaymentContextValue {
    const ctx = useContext(PaymentContext);
    if (!ctx) {
      throw new Error('usePayment must be used within an Expo PaymentProvider');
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
// Expo Adapter Factory
// ============================================================================

export function createExpoAdapter(config?: ExpoAdapterConfig) {
  return {
    name: 'expo',
    version: '0.1.0',
    config,
    createAuthProvider,
    createDatabaseProvider,
    createStorageProvider,
    createPaymentProvider,
  };
}
