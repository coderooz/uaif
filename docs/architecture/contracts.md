---
title: Contracts
description: UAIF contract system for provider-agnostic integration.
---

# Contracts

Contracts define the interface between application code and provider implementations. They are TypeScript interfaces that adapters implement.

## Base Contract

Every contract extends the base `Contract<TInput, TOutput>` interface:

```typescript
interface Contract<TInput, TOutput> {
  readonly metadata: ContractMetadata;
  readonly portable: boolean;
}
```

### ContractMetadata

```typescript
interface ContractMetadata {
  id: string;
  version: string;
  segment: IntegrationSegment;
  supportedContexts: IntegrationContext[];
}
```

## Available Contracts

### AuthContract

Handles authentication and authorization operations.

```typescript
interface AuthContract extends Contract<LoginInput, AuthResult> {
  login(input: LoginInput): Promise<AuthResult>;
  register(input: RegisterInput): Promise<AuthResult>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<UAIFUser | null>;
  isAuthenticated(): Promise<boolean>;
  getSession(): Promise<UAIFSession | null>;
}
```

**Input Types:**

```typescript
interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}
```

**Output Types:**

```typescript
interface AuthResult {
  user: UAIFUser;
  session: UAIFSession;
}

interface UAIFUser {
  id: string;
  email: string;
  name?: string;
  metadata?: Record<string, unknown>;
}

interface UAIFSession {
  token: string;
  expiresAt: Date;
}
```

### DatabaseContract

Handles data persistence and querying.

```typescript
interface DatabaseContract extends Contract<QueryInput, QueryResult> {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  findOne<T>(collection: string, filter: Record<string, unknown>): Promise<T | null>;
  findMany<T>(collection: string, filter: Record<string, unknown>): Promise<T[]>;
  insertOne<T>(collection: string, document: T): Promise<T>;
  updateOne<T>(collection: string, filter: Record<string, unknown>, update: Partial<T>): Promise<T>;
  deleteOne(collection: string, filter: Record<string, unknown>): Promise<boolean>;
}
```

### StorageContract

Handles file storage and management.

```typescript
interface StorageContract extends Contract<UploadInput, UploadResult> {
  upload(file: File | Buffer, options?: UploadOptions): Promise<UploadResult>;
  download(url: string): Promise<Buffer>;
  delete(url: string): Promise<void>;
  getURL(path: string): Promise<string>;
  list(prefix?: string): Promise<FileInfo[]>;
}
```

### PaymentContract

Handles payment processing operations.

```typescript
interface PaymentContract extends Contract<PaymentInput, PaymentResult> {
  createOrder(input: CreateOrderInput): Promise<PaymentOrder>;
  capturePayment(paymentId: string, amount?: number): Promise<PaymentResult>;
  getPaymentStatus(paymentId: string): Promise<PaymentResult>;
  refund(paymentId: string, amount?: number): Promise<RefundResult>;
}
```

**Input Types:**

```typescript
interface CreateOrderInput {
  amount: number;
  currency: string;
  receipt?: string;
  notes?: Record<string, string>;
}

interface PaymentInput {
  orderId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
}
```

**Output Types:**

```typescript
type PaymentStatus = 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';

interface PaymentResult {
  id: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  method?: string;
}

interface RefundResult {
  id: string;
  status: 'pending' | 'processed' | 'failed';
  amount: number;
}
```

### EmailContract

Handles email delivery operations.

```typescript
interface EmailContract extends Contract<EmailInput, EmailResult> {
  send(input: EmailInput): Promise<EmailResult>;
  sendBulk(input: BulkEmailInput): Promise<EmailResult[]>;
  getTemplate(templateId: string): Promise<EmailTemplate | null>;
}
```

**Input Types:**

```typescript
interface EmailInput {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
  attachments?: EmailAttachment[];
}

interface EmailAttachment {
  filename: string;
  content: Buffer | string;
  contentType?: string;
}
```

### SmsContract

Handles SMS messaging operations.

```typescript
interface SmsContract extends Contract<SmsInput, SmsResult> {
  send(input: SmsInput): Promise<SmsResult>;
  sendBulk(input: BulkSmsInput): Promise<SmsResult[]>;
  getStatus(messageId: string): Promise<SmsStatusResult>;
}
```

**Input Types:**

```typescript
interface SmsInput {
  to: string | string[];
  body: string;
  from?: string;
  messagingServiceSid?: string;
  scheduledAt?: string;
}
```

### CacheContract

Handles caching operations.

```typescript
interface CacheContract extends Contract<CacheInput, CacheResult> {
  get<T = unknown>(key: string): Promise<T | null>;
  set<T = unknown>(key: string, value: T, options?: CacheOptions): Promise<void>;
  delete(key: string): Promise<boolean>;
  has(key: string): Promise<boolean>;
  clear(): Promise<void>;
  keys(pattern?: string): Promise<string[]>;
  ttl(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<boolean>;
}
```

**Options:**

```typescript
interface CacheOptions {
  ttl?: number; // Time-to-live in seconds
  nx?: boolean; // Only set if key does not exist
}
```

### SearchContract

Handles search and indexing operations.

```typescript
interface SearchContract extends Contract<SearchInput, SearchResult> {
  search<T = Record<string, unknown>>(input: SearchInput): Promise<SearchResult<T>>;
  index(index: string, document: IndexDocument): Promise<IndexResult>;
  delete(index: string, documentId: string): Promise<IndexResult>;
  deleteIndex(index: string): Promise<IndexResult>;
}
```

**Input Types:**

```typescript
interface SearchInput {
  index: string;
  query: string;
  limit?: number;
  offset?: number;
  filters?: Record<string, unknown>;
  facets?: string[];
  highlight?: {
    fields: string[];
    tag?: [string, string];
  };
}

interface IndexDocument {
  id: string;
  [key: string]: unknown;
}
```

## Creating Custom Contracts

To define a new contract:

```typescript
import type { Contract, ContractMetadata } from '@uaif/core';

interface PaymentInput {
  amount: number;
  currency: string;
  source: string;
}

interface PaymentResult {
  id: string;
  status: 'succeeded' | 'failed' | 'pending';
}

interface PaymentContract extends Contract<PaymentInput, PaymentResult> {
  charge(input: PaymentInput): Promise<PaymentResult>;
  refund(paymentId: string): Promise<PaymentResult>;
}

export const paymentMetadata: ContractMetadata = {
  id: 'payment',
  version: '1.0.0',
  segment: 'payments',
  supportedContexts: ['web', 'server'],
};
```

## See Also

- [Registry](/architecture/registry) — How providers are registered
- [Compatibility](/architecture/compatibility) — How provider compatibility is checked
- [API Reference](/api/) — Complete type signatures
