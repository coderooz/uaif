import type {
  SearchContract,
  SearchInput,
  SearchResult,
  SearchHit,
  IndexDocument,
  IndexResult,
  ContractMetadata,
} from '@uaif/core';

import { Meilisearch } from 'meilisearch';

export interface MeilisearchAdapterConfig {
  host: string;
  apiKey: string;
}

export class MeilisearchSearchAdapter implements SearchContract {
  readonly metadata: ContractMetadata = {
    id: 'meilisearch',
    version: '0.1.0',
    segment: 'search',
    description: 'Meilisearch search adapter for UAIF',
    contexts: ['server-component', 'route-handler', 'api-route', 'server-action'],
  };

  readonly portable = true;

  private config: MeilisearchAdapterConfig;
  private client: Meilisearch;

  constructor(config: MeilisearchAdapterConfig) {
    this.config = config;
    this.client = new Meilisearch({
      host: config.host,
      apiKey: config.apiKey,
    });
  }

  async search<T = Record<string, unknown>>(input: SearchInput): Promise<SearchResult<T>> {
    try {
      const searchParams: Record<string, unknown> = {};

      if (input.limit !== undefined) {
        searchParams.limit = input.limit;
      }

      if (input.offset !== undefined) {
        searchParams.offset = input.offset;
      }

      if (input.filters && Object.keys(input.filters).length > 0) {
        searchParams.filter = Object.entries(input.filters)
          .map(([key, value]) => `${key} = ${JSON.stringify(value)}`)
          .join(' AND ');
      }

      if (input.sort && input.sort.length > 0) {
        searchParams.sort = input.sort.map(
          (s) => `${s.field}:${s.direction === 'asc' ? 'asc' : 'desc'}`,
        );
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
      const searchResult = await this.client.index(input.index).search(
        input.query,
        searchParams,
      ) as any;

      const hits: SearchHit<T>[] = searchResult.hits.map((hit: Record<string, unknown>) => {
        const record = hit as Record<string, unknown>;
        const id = (record.id as string) || (record._id as string) || '';
        const formatted = record._formatted as Record<string, unknown> | undefined;

        const highlights: Record<string, string> | undefined = formatted
          ? Object.fromEntries(
              Object.entries(formatted)
                .filter(([key]) => !key.startsWith('_') && key !== 'id')
                .map(([key, value]) => [key, String(value)]),
            )
          : undefined;

        const { _formatted, _rankingScore, ...data } = record;

        return {
          id,
          data: data as T,
          score: typeof _rankingScore === 'number' ? _rankingScore : undefined,
          highlights,
        };
      });

      return {
        success: true,
        hits,
        total: searchResult.estimatedTotalHits || searchResult.hits.length,
        processingTimeMs: searchResult.processingTimeMs,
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
      await this.client.index(index).addDocuments([
        {
          id: document.id,
          ...document.data,
        },
      ]);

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
      await this.client.index(index).deleteDocument(documentId);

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
      await this.client.deleteIndex(index);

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
      const indexDocuments = operations
        .filter((op) => op.type === 'index')
        .map((op) => ({
          id: op.document.id,
          ...op.document.data,
        }));

      if (indexDocuments.length > 0) {
        await this.client.index(index).addDocuments(indexDocuments);
      }

      const deleteIds = operations
        .filter((op) => op.type === 'delete')
        .map((op) => op.document.id);

      for (const id of deleteIds) {
        await this.client.index(index).deleteDocument(id);
      }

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

  getMeilisearchClient(): Meilisearch {
    return this.client;
  }
}

export function createMeilisearchAdapter(
  config: MeilisearchAdapterConfig,
): MeilisearchSearchAdapter {
  return new MeilisearchSearchAdapter(config);
}
