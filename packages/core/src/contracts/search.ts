/**
 * [File Info]
 * Name: search.ts
 * Purpose: Framework-independent search contract for UAIF
 * Module: Core Contracts
 *
 * UAIF Search Contract
 *
 * Portable search abstraction covering indexing, querying, updating, and
 * deleting search documents. Provider adapters translate these operations
 * into provider-specific SDK calls.
 *
 * Design principle:
 *   - Portable operations cover the common subset (search, index, delete)
 *   - Provider-specific features (facets, synonyms, ranking rules) are
 *     accessible through the raw provider SDK via the adapter
 *   - The contract does not create a lowest-common-denominator abstraction
 *     that would destroy important search capabilities
 *
 * @module @uaif/core/contracts/search
 */

import type { Contract, ContractMetadata } from './index.js';

// ============================================================================
// Search Types
// ============================================================================

/** Search input — used for querying */
export interface SearchInput {
  /** Search query string */
  query: string;
  /** Index/collection to search in */
  index: string;
  /** Maximum number of results to return */
  limit?: number;
  /** Number of results to skip (offset) */
  offset?: number;
  /** Filter expressions (provider-specific syntax) */
  filters?: Record<string, unknown>;
  /** Sort configuration */
  sort?: Array<{ field: string; direction: 'asc' | 'desc' }>;
  /** Facets to retrieve */
  facets?: string[];
  /** Fields to include in results */
  select?: string[];
  /** Highlight configuration */
  highlight?: { fields: string[]; tag?: string[] };
}

/** A single search hit */
export interface SearchHit<T = Record<string, unknown>> {
  /** Document/object identifier */
  id: string;
  /** Document data */
  data: T;
  /** Relevance score (provider-specific normalization) */
  score?: number;
  /** Highlighted snippets (if requested) */
  highlights?: Record<string, string>;
}

/** Search result */
export interface SearchResult<T = Record<string, unknown>> {
  /** Whether the query was successful */
  success: boolean;
  /** Matching documents */
  hits: SearchHit<T>[];
  /** Total number of matching documents */
  total: number;
  /** Facet counts (if requested) */
  facets?: Record<string, Record<string, number>>;
  /** Query processing time in milliseconds */
  processingTimeMs?: number;
  /** Provider-specific raw response */
  raw?: unknown;
  /** Error message (if query failed) */
  error?: string;
}

/** Document to index */
export interface IndexDocument<T = Record<string, unknown>> {
  /** Document/object identifier (must be unique within the index) */
  id: string;
  /** Document data to index */
  data: T;
}

/** Index operation result */
export interface IndexResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Number of documents affected */
  affectedCount?: number;
  /** Error message (if operation failed) */
  error?: string;
}

// ============================================================================
// Search Contract
// ============================================================================

/**
 * Portable search contract.
 *
 * Operations:
 *   - search: Query the index and return matching documents
 *   - indexDocument: Add or update a document in the index
 *   - deleteDocument: Remove a document from the index
 *   - deleteIndex: Delete an entire index (destructive)
 *
 * Provider-specific limitations:
 *   - Facet semantics vary (Algolia uses facets, Meilisearch uses filterable attributes)
 *   - Highlight configuration is provider-specific
 *   - Sort options depend on index configuration
 *   - deleteIndex may not be supported by all providers
 *
 * Escape hatch:
 *   - Provider-specific SDK methods are accessible through the adapter
 *   - The raw field on results contains the full provider response
 */
export interface SearchContract extends Contract<SearchInput, SearchResult> {
  /** Query the search index */
  search<T = Record<string, unknown>>(input: SearchInput): Promise<SearchResult<T>>;
  /** Add or update a document in the index */
  indexDocument<T = Record<string, unknown>>(index: string, document: IndexDocument<T>): Promise<IndexResult>;
  /** Remove a document from the index */
  deleteDocument(index: string, documentId: string): Promise<IndexResult>;
  /** Delete an entire index (destructive operation) */
  deleteIndex(index: string): Promise<IndexResult>;
}
