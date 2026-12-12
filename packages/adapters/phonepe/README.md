# @uaif/adapter-phonepe

PhonePe payment adapter for the Universal Application Integration Framework (UAIF).

> **Status:** Experimental — PhonePe SDK integration is in early stages.

## Installation

```bash
npm install @uaif/adapter-phonepe @uaif/core
```

## Usage

```typescript
import { createPhonePeAdapter } from '@uaif/adapter-phonepe';

const payments = createPhonePeAdapter({
  clientId: '...',
  clientSecret: '...',
  merchantId: 'PGTESTUAT',
  saltKey: '...',
  saltIndex: 1,
});

// Create a standard checkout order
const order = await payments.createOrder({
  amount: 50000, // ₹500 in paise
  currency: 'INR',
  redirectUrl: 'https://example.com/callback',
});

// Redirect user to order.redirectUrl to complete payment

// Check status after redirect
const status = await payments.getPaymentStatus(order.orderId || '');
```

## Configuration

| Option         | Required | Description               |
| -------------- | -------- | ------------------------- |
| `clientId`     | Yes      | PhonePe client ID         |
| `clientSecret` | Yes      | PhonePe client secret     |
| `merchantId`   | Yes      | PhonePe merchant ID       |
| `saltKey`      | Yes      | API salt key for checksum |
| `saltIndex`    | Yes      | Salt index for checksum   |

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access

## License

MIT
