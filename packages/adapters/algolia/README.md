# @uaif/adapter-algolia

Algolia search adapter for the Universal Application Integration Framework (UAIF).

## Installation

```bash
npm install @uaif/adapter-algolia @uaif/core
```

## Usage

```typescript
import { createAlgoliaAdapter } from '@uaif/adapter-algolia';

const search = createAlgoliaAdapter({
  appId: '...',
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

| Option   | Required | Description     |
| -------- | -------- | --------------- |
| `appId`  | Yes      | Algolia App ID  |
| `apiKey` | Yes      | Algolia API key |

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access
- `server-action` — full access

## License

MIT
