# @uaif/adapter-razorpay

Razorpay payment adapter for the Universal Application Integration Framework (UAIF).

## Installation

```bash
npm install @uaif/adapter-razorpay @uaif/core
```

## Usage

```typescript
import { createRazorpayAdapter } from '@uaif/adapter-razorpay';

const payments = createRazorpayAdapter({
  key_id: 'rzp_test_...',
  key_secret: '...',
});

// Create an order
const order = await payments.createOrder({
  amount: 50000, // ₹500 in paise
  currency: 'INR',
  receipt: 'order_receipt_1',
});

// Verify payment
const isValid = await payments.verifyPayment({
  razorpay_order_id: order.orderId,
  razorpay_payment_id: 'pay_...',
  razorpay_signature: '...',
});
```

## Configuration

| Option       | Required | Description             |
| ------------ | -------- | ----------------------- |
| `key_id`     | Yes      | Razorpay API key ID     |
| `key_secret` | Yes      | Razorpay API key secret |

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access

## License

MIT
