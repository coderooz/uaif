# @uaif/adapter-resend

Resend email adapter for the Universal Application Integration Framework (UAIF).

## Installation

```bash
npm install @uaif/adapter-resend @uaif/core
```

## Usage

```typescript
import { createResendAdapter } from '@uaif/adapter-resend';

const email = createResendAdapter({
  apiKey: 're_...',
  defaultFrom: 'hello@example.com',
});

// Send a single email
const result = await email.send({
  to: 'user@example.com',
  subject: 'Welcome!',
  html: '<h1>Welcome to our platform</h1>',
  text: 'Welcome to our platform',
});

// Send bulk emails
const results = await email.sendBulk({
  emails: [
    { to: 'user1@example.com', subject: 'Hello 1', html: '<p>Hi User 1</p>' },
    { to: 'user2@example.com', subject: 'Hello 2', html: '<p>Hi User 2</p>' },
  ],
});
```

## Configuration

| Option        | Required | Description                  |
| ------------- | -------- | ---------------------------- |
| `apiKey`      | Yes      | Resend API key (re\_...)     |
| `defaultFrom` | No       | Default sender email address |

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access
- `server-action` — full access

## Notes

- Resend does not support template retrieval; `getTemplate()` always returns `null`
- Bulk sends are processed sequentially (Resend does not have a native batch API for arbitrary sends)

## License

MIT
