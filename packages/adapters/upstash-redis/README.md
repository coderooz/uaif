# @uaif/adapter-upstash-redis

Upstash Redis cache adapter for the Universal Application Integration Framework (UAIF).

## Installation

```bash
npm install @uaif/adapter-upstash-redis @uaif/core
```

## Usage

```typescript
import { createUpstashRedisAdapter } from '@uaif/adapter-upstash-redis';

const cache = createUpstashRedisAdapter({
  url: 'https://...upstash.io',
  token: '...',
  prefix: 'myapp',
  defaultTtl: 3600, // 1 hour
});

// Set a value with TTL
await cache.set('user:123', { name: 'John', email: 'john@example.com' }, 3600);

// Get a value
const result = await cache.get<{ name: string; email: string }>('user:123');
if (result.hit) {
  console.log(result.value); // { name: 'John', email: 'john@example.com' }
}

// Check existence
const exists = await cache.has('user:123');

// Delete a key
await cache.delete('user:123');
```

## Configuration

| Option       | Required | Description                               |
| ------------ | -------- | ----------------------------------------- |
| `url`        | Yes      | Upstash Redis REST URL                    |
| `token`      | Yes      | Upstash Redis REST token                  |
| `prefix`     | No       | Key prefix for namespacing                |
| `defaultTtl` | No       | Default TTL in seconds for set operations |

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access
- `server-action` — full access
- `edge` — full support (Upstash is edge-compatible)

## Notes

- The `keys()` method uses SCAN under the hood; avoid on very large datasets
- The `flush()` method uses FLUSHALL — use with extreme caution in production
- Upstash Redis is fully serverless and edge-compatible

## License

MIT
