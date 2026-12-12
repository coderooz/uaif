---
title: Getting Started
description: Install, configure, and use UAIF in under 5 minutes.
---

# Getting Started

Install, configure, and use UAIF in under 5 minutes.

## Prerequisites

- **Node.js** >= 18.0.0 (>= 20.0.0 recommended)
- **pnpm** >= 9.0.0 (recommended), npm, or yarn

## Installation

```bash
# Install core
npm install @uaif/core

# Or install specific adapters
npm install @uaif/adapter-clerk @uaif/adapter-react

# Or manage integrations directly using the CLI
npx @uaif/cli detect
```

## Quick Start

### 1. Detect Your Project

```bash
npx uaif detect
```

Output shows your project framework, runtime, language, package manager, and platform capabilities:

```
Project Detection Results
────────────────────────────────────────
Type:         nextjs
Framework:    14.2.0
Runtime:      node 20.10.0
Language:     typescript 5.4.0
Package Mgr:  pnpm 9.15.0
React:        18.3.1
Platforms:    web=true, native=false, desktop=false
Targets:      nextjs, react, web
```

### 2. List Registered Providers

```bash
npx uaif list
```

Shows all providers available in the UAIF registry across auth, database, storage, payments, email, sms, cache, and search.

### 3. Add an Integration

Add your preferred provider using `uaif add`:

```bash
npx uaif add stripe
```

The CLI checks compatibility with your project environment, registers the integration in `uaif-manifest.json`, and injects `@uaif/adapter-stripe` into `package.json`.

```json
{
  "version": 1,
  "uaifVersion": "0.1.0",
  "integrations": {
    "payments": {
      "provider": "stripe",
      "config": {},
      "capabilities": [
        "create-payment-intent",
        "confirm-payment",
        "refund-payment",
        "webhook-verification",
        "customer-management"
      ]
    }
  },
  "metadata": {
    "createdAt": "2026-11-10T09:00:00.000Z",
    "modifiedAt": "2026-11-10T09:00:00.000Z"
  }
}
```

### 4. Run Diagnostics

```bash
npx uaif doctor
```

Validates that all configured integrations have their required environment variables set and that all installed dependencies are consistent.

## What's Next?

- [Core Concepts](/CONCEPTS.md) — Understand the architecture
- [CLI Reference](/cli/commands.md) — All available commands
- [Providers](/providers/) — Available provider integrations
- [API Reference](/api/) — Complete type signatures
