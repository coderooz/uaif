import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AlgoliaSearchAdapter, createAlgoliaAdapter } from '../index.js';

const mockSaveObject = vi.fn();
const mockDeleteObject = vi.fn();
const mockDeleteIndex = vi.fn();
const mockSearch = vi.fn();
const mockBatch = vi.fn();

vi.mock('algoliasearch', () => ({
  algoliasearch: vi.fn(() => ({
    saveObject: mockSaveObject,
    deleteObject: mockDeleteObject,
    deleteIndex: mockDeleteIndex,
    search: mockSearch,
    batch: mockBatch,
  })),
}));

describe('AlgoliaSearchAdapter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const config = { appId: 'TEST_APP_ID', apiKey: 'TEST_API_KEY' };

  it('instantiates correctly with metadata and factory function', () => {
    const adapter = createAlgoliaAdapter(config);
    expect(adapter).toBeInstanceOf(AlgoliaSearchAdapter);
    expect(adapter.metadata.id).toBe('algolia');
    expect(adapter.metadata.segment).toBe('search');
    expect(adapter.portable).toBe(true);
    expect(adapter.getAlgoliaClient()).toBeDefined();
  });

  it('performs search and maps results with highlights and facets', async () => {
    mockSearch.mockResolvedValueOnce({
      results: [
        {
          hits: [
            {
              objectID: 'doc-1',
              title: 'First Post',
              _highlightResult: {
                title: { value: '<em>First</em> Post' },
              },
            },
          ],
          nbHits: 1,
          processingTimeMS: 5,
          facets: { category: { tech: 1 } },
        },
      ],
    });

    const adapter = new AlgoliaSearchAdapter(config);
    const result = await adapter.search({
      index: 'posts',
      query: 'First',
      limit: 10,
      offset: 0,
      filters: { status: 'published' },
      facets: ['category'],
      highlight: { fields: ['title'], tag: ['<mark>', '</mark>'] },
    });

    expect(result.success).toBe(true);
    expect(result.total).toBe(1);
    expect(result.hits[0].id).toBe('doc-1');
    expect(result.hits[0].data).toEqual({ title: 'First Post' });
    expect(result.hits[0].highlights).toEqual({ title: '<em>First</em> Post' });
    expect(result.facets).toEqual({ category: { tech: 1 } });
    expect(result.processingTimeMs).toBe(5);
  });

  it('handles search errors gracefully', async () => {
    mockSearch.mockRejectedValueOnce(new Error('Network error'));
    const adapter = new AlgoliaSearchAdapter(config);
    const result = await adapter.search({ index: 'posts', query: 'err' });

    expect(result.success).toBe(false);
    expect(result.total).toBe(0);
    expect(result.hits).toEqual([]);
    expect(result.error).toBe('Network error');
  });

  it('indexes a document successfully', async () => {
    mockSaveObject.mockResolvedValueOnce({});
    const adapter = new AlgoliaSearchAdapter(config);
    const res = await adapter.indexDocument('posts', {
      id: 'doc-123',
      data: { title: 'New Doc' },
    });

    expect(res.success).toBe(true);
    expect(res.affectedCount).toBe(1);
    expect(mockSaveObject).toHaveBeenCalledWith({
      indexName: 'posts',
      body: { objectID: 'doc-123', title: 'New Doc' },
    });
  });

  it('deletes a document and deletes an index', async () => {
    mockDeleteObject.mockResolvedValueOnce({});
    mockDeleteIndex.mockResolvedValueOnce({});
    const adapter = new AlgoliaSearchAdapter(config);

    const delDoc = await adapter.deleteDocument('posts', 'doc-123');
    expect(delDoc.success).toBe(true);
    expect(mockDeleteObject).toHaveBeenCalledWith({
      indexName: 'posts',
      objectID: 'doc-123',
    });

    const delIndex = await adapter.deleteIndex('posts');
    expect(delIndex.success).toBe(true);
    expect(mockDeleteIndex).toHaveBeenCalledWith({ indexName: 'posts' });
  });

  it('executes batch operations', async () => {
    mockBatch.mockResolvedValueOnce({});
    const adapter = new AlgoliaSearchAdapter(config);
    const res = await adapter.batch('posts', [
      { type: 'index', document: { id: 'd1', data: { name: 'D1' } } },
      { type: 'delete', document: { id: 'd2', data: {} } },
    ]);

    expect(res.success).toBe(true);
    expect(res.affectedCount).toBe(2);
    expect(mockBatch).toHaveBeenCalled();
  });
});
