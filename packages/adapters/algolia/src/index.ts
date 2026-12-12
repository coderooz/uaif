import type {
  SearchContract,
  SearchInput,
  SearchResult,
  SearchHit,
  IndexDocument,
  IndexResult,
  ContractMetadata,
} from '@uaif/core';

import { algoliasearch } from 'algoliasearch';

export interface AlgoliaAdapterConfig {
  appId: string;
  apiKey: string;
}

export class AlgoliaSearchAdapter implements SearchContract {
  readonly metadata: ContractMetadata = {
    id: 'algolia',
    version: '0.1.0',
    segment: 'search',
    description: 'Algolia search adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route', 'server-action'],
  };

  readonly portable = true;

  private config: AlgoliaAdapterConfig;
  private client: ReturnType<typeof algoliasearch>;

  constructor(config: AlgoliaAdapterConfig) {
    this.config = config;
    this.client = algoliasearch(config.appId, config.apiKey);
  }

  async search<T = Record<string, unknown>>(input: SearchInput): Promise<SearchResult<T>> {
    try {
      const searchParams = {
        query: input.query,
        hitsPerPage: input.limit,
        page: input.offset !== undefined ? Math.floor(input.offset / (input.limit || 20)) : undefined,
      } as Record<string, unknown>;

      if (input.limit !== undefined) {
        searchParams.hitsPerPage = input.limit;
      }

      if (input.offset !== undefined) {
        searchParams.page = Math.floor(input.offset / (input.limit || 20));
      }

      if (input.filters && Object.keys(input.filters).length > 0) {
        searchParams.filters = Object.entries(input.filters)
          .map(([key, value]) => `${key}:${JSON.stringify(value)}`)
          .join(' AND ');
      }

      if (input.facets && input.facets.length > 0) {
        searchParams.facets = input.facets;
      }

      if (input.highlight) {
        searchParams.attributesToHighlight = input.highlight.fields;
        if (input.highlight.tag) {
          searchParams.highlightPreTag = input.highlight.tag[0] || '<em>';
          searchParams.highlightPostTag = input.highlight.tag[1] || '</em>';
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { results } = await (this.client as any).search({
        requests: [
          {
            indexName: input.index,
            params: searchParams,
          },
        ],
      });

      const searchResult = results[0] as {
        hits: Array<Record<string, unknown> & { objectID: string }>;
        nbHits: number;
        processingTimeMS: number;
        facets?: Record<string, Record<string, number>>;
      };

      const hits: SearchHit<T>[] = searchResult.hits.map((hit) => {
        const { objectID, _highlightResult, ...data } = hit;
        return {
          id: objectID,
          data: data as T,
          highlights: _highlightResult
            ? Object.fromEntries(
                Object.entries(
                  _highlightResult as Record<string, { value: string }>,
                )
                  .filter(([, v]) => v && v.value)
                  .map(([k, v]) => [k, v.value]),
              )
            : undefined,
        };
      });

      return {
        success: true,
        hits,
        total: searchResult.nbHits,
        facets: searchResult.facets,
        processingTimeMs: searchResult.processingTimeMS,
        raw: searchResult,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        hits: [],
        total: 0,
        error: err.message,
      };
    }
  }

  async indexDocument<T = Record<string, unknown>>(
    index: string,
    document: IndexDocument<T>,
  ): Promise<IndexResult> {
    try {
      await this.client.saveObject({
        indexName: index,
        body: {
          objectID: document.id,
          ...document.data,
        },
      });

      return {
        success: true,
        affectedCount: 1,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: err.message,
      };
    }
  }

  async deleteDocument(index: string, documentId: string): Promise<IndexResult> {
    try {
      await this.client.deleteObject({
        indexName: index,
        objectID: documentId,
      });

      return {
        success: true,
        affectedCount: 1,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: err.message,
      };
    }
  }

  async deleteIndex(index: string): Promise<IndexResult> {
    try {
      await this.client.deleteIndex({
        indexName: index,
      });

      return {
        success: true,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: err.message,
      };
    }
  }

  async batch(
    index: string,
    operations: Array<{ type: 'index' | 'delete'; document: IndexDocument }>,
  ): Promise<IndexResult> {
    try {
      const requests = operations.map((op) => {
        if (op.type === 'index') {
          return {
            action: 'addObject' as const,
            indexName: index,
            body: {
              objectID: op.document.id,
              ...op.document.data,
            },
          };
        }
        return {
          action: 'deleteObject' as const,
          indexName: index,
          objectID: op.document.id,
        };
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (this.client as any).batch({ requests });

      return {
        success: true,
        affectedCount: operations.length,
      };
    } catch (error) {
      const err = error as Error;
      return {
        success: false,
        error: err.message,
      };
    }
  }

  getAlgoliaClient(): ReturnType<typeof algoliasearch> {
    return this.client;
  }
}

export function createAlgoliaAdapter(config: AlgoliaAdapterConfig): AlgoliaSearchAdapter {
  return new AlgoliaSearchAdapter(config);
}
