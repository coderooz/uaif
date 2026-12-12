# @uaif/adapter-meilisearch

Meilisearch search adapter for the Universal Application Integration Framework (UAIF).

## Installation

```bash
npm install @uaif/adapter-meilisearch @uaif/core
```

## Usage

```typescript
import { createMeilisearchAdapter } from '@uaif/adapter-meilisearch';

const search = createMeilisearchAdapter({
  host: 'http://localhost:7700',
  apiKey: '...',
});

// Search
const results = await search.search({
  query: 'wireless headphones',
  index: 'products',
  limit: 20,
  facets: ['category', 'brand'],
});

// Index a document
await search.indexDocument('products', {
  id: 'prod_123',
  data: { name: 'Wireless Headphones', price: 99.99, category: 'electronics' },
});

// Delete a document
await search.deleteDocument('products', 'prod_123');

// Batch operations
await search.batch('products', [
  { type: 'index', document: { id: 'prod_1', data: { name: 'Item 1' } } },
  { type: 'delete', document: { id: 'prod_2', data: {} } },
]);
```

## Configuration

| Option   | Required | Description            |
| -------- | -------- | ---------------------- |
| `host`   | Yes      | Meilisearch server URL |
| `apiKey` | Yes      | Meilisearch API key    |

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access
- `server-action` — full access

## Notes

- Meilisearch does not support multi-index search in a single query; each search targets one index
- Filter syntax uses `field = value` format (not Algolia's `field:value`)
- Sorting requires pre-configured sortable attributes in the index

## License

MIT
