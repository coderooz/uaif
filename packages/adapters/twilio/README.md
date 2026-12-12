# @uaif/adapter-twilio

Twilio SMS adapter for the Universal Application Integration Framework (UAIF).

## Installation

```bash
npm install @uaif/adapter-twilio @uaif/core
```

## Usage

```typescript
import { createTwilioAdapter } from '@uaif/adapter-twilio';

const sms = createTwilioAdapter({
  accountSid: 'AC...',
  authToken: '...',
  fromNumber: '+14155551234',
});

// Send a single SMS
const result = await sms.send({
  to: '+14155559999',
  body: 'Your verification code is 123456',
});

// Send bulk SMS
const results = await sms.sendBulk({
  messages: [
    { to: '+14155559999', body: 'Hello User 1' },
    { to: '+14155558888', body: 'Hello User 2' },
  ],
});

// Check delivery status
const status = await sms.getMessageStatus(result.messageId!);
```

## Configuration

| Option                | Required | Description                                              |
| --------------------- | -------- | -------------------------------------------------------- |
| `accountSid`          | Yes      | Twilio account SID                                       |
| `authToken`           | Yes      | Twilio auth token                                        |
| `fromNumber`          | No\*     | Twilio phone number (required if no messagingServiceSid) |
| `messagingServiceSid` | No\*     | Messaging service SID (required if no fromNumber)        |

\*Either `fromNumber` or `messagingServiceSid` must be provided.

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access
- `server-action` — full access

## License

MIT
