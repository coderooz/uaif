# @uaif/adapter-stripe

Stripe payment adapter for the Universal Application Integration Framework (UAIF).

## Installation

```bash
npm install @uaif/adapter-stripe @uaif/core
```

## Usage

```typescript
import { createStripeAdapter } from '@uaif/adapter-stripe';

const payments = createStripeAdapter({
  secretKey: 'sk_test_...',
  webhookSecret: 'whsec_...', // optional, for webhook verification
});

// Create a checkout session
const session = await payments.createOrder({
  amount: 5000, // $50.00 in cents
  currency: 'usd',
  description: 'Premium Plan',
  redirectUrl: 'https://example.com/success',
});

// Redirect user to session.redirectUrl

// Create a payment intent (direct charge)
const intent = await payments.capturePayment('pm_card_visa', 5000);

// Refund
const refund = await payments.refund(intent.paymentId!, 2500);

// Verify webhook
const isValid = await payments.verifyPayment({
  sig: 't=...,v1=...',
  body: rawBody,
});
```

## Configuration

| Option          | Required | Description                                    |
| --------------- | -------- | ---------------------------------------------- |
| `secretKey`     | Yes      | Stripe secret key (sk*test*... or sk*live*...) |
| `webhookSecret` | No       | Webhook signing secret for verification        |

## Execution Contexts

- `server-component` — full access
- `route-handler` — full access
- `api-route` — full access

## License

MIT
