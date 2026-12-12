import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MeilisearchSearchAdapter, createMeilisearchAdapter } from '../index.js';

const mockSearch = vi.fn();
const mockAddDocuments = vi.fn();
const mockDeleteDocument = vi.fn();
const mockDeleteIndex = vi.fn();

vi.mock('meilisearch', () => {
  return {
    Meilisearch: class {
      deleteIndex = mockDeleteIndex;
      index() {
        return {
          search: mockSearch,
          addDocuments: mockAddDocuments,
          deleteDocument: mockDeleteDocument,
        };
      }
    },
  };
});

describe('MeilisearchSearchAdapter', () => {
  const config = { host: 'http://localhost:7700', apiKey: 'masterKey123' };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createMeilisearchAdapter(config);
    expect(adapter).toBeInstanceOf(MeilisearchSearchAdapter);
    expect(adapter.metadata.id).toBe('meilisearch');
    expect(adapter.metadata.segment).toBe('search');
    expect(adapter.portable).toBe(true);
    expect(adapter.getMeilisearchClient()).toBeDefined();
  });

  it('executes search with formatting and filtering', async () => {
    mockSearch.mockResolvedValueOnce({
      hits: [
        {
          id: 'doc-1',
          title: 'Fast Search',
          _rankingScore: 0.98,
          _formatted: {
            title: '<em>Fast</em> Search',
          },
        },
      ],
      estimatedTotalHits: 1,
      processingTimeMs: 2,
    });

    const adapter = new MeilisearchSearchAdapter(config);
    const res = await adapter.search({
      index: 'articles',
      query: 'Fast',
      limit: 10,
      offset: 0,
      filters: { category: 'tech' },
      sort: [{ field: 'date', direction: 'desc' }],
      highlight: { fields: ['title'], tag: ['<em>', '</em>'] },
    });

    expect(res.success).toBe(true);
    expect(res.hits[0].id).toBe('doc-1');
    expect(res.hits[0].score).toBe(0.98);
    expect(res.hits[0].highlights?.title).toBe('<em>Fast</em> Search');
    expect(res.total).toBe(1);
    expect(res.processingTimeMs).toBe(2);
  });

  it('indexes and deletes documents', async () => {
    mockAddDocuments.mockResolvedValueOnce({ taskUid: 1 });
    mockDeleteDocument.mockResolvedValueOnce({ taskUid: 2 });
    mockDeleteIndex.mockResolvedValueOnce({ taskUid: 3 });

    const adapter = new MeilisearchSearchAdapter(config);

    const indexRes = await adapter.indexDocument('articles', {
      id: 'doc-1',
      data: { title: 'Article 1' },
    });
    expect(indexRes.success).toBe(true);
    expect(indexRes.affectedCount).toBe(1);

    const delDoc = await adapter.deleteDocument('articles', 'doc-1');
    expect(delDoc.success).toBe(true);

    const delIndex = await adapter.deleteIndex('articles');
    expect(delIndex.success).toBe(true);
  });
});
