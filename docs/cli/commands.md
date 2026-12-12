---
title: CLI Commands
description: Detailed reference for all UAIF CLI commands.
---

# CLI Commands

The Universal Application Integration Framework CLI (`@uaif/cli`) provides developer-facing tooling to discover, configure, inspect, validate, and troubleshoot integrations.

```bash
npx uaif [command] [options]
```

Global Options:
- `-d, --directory <path>`: Target project directory (default: current working directory).
- `--dry-run`: Preview planned operations without modifying `uaif-manifest.json` or `package.json`.
- `--verbose`: Enable detailed diagnostics.
- `--force`: Force operations (bypass compatibility checks or overwrite existing integrations).

---

## `uaif detect`

Detect the current project environment, framework, runtime, language, and platform capabilities.

```bash
npx uaif detect [-d <path>]
```

**Output:**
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

---

## `uaif list`

List registered providers and framework adapters in the UAIF catalog.

```bash
npx uaif list [-s <segment>]
```

**Options:**
- `-s, --segment <segment>`: Filter by segment (`auth`, `database`, `storage`, `payments`, `email`, `sms`, `cache`, `search`).

**Example Output:**
```
Registered Providers
──────────────────────────────────────────────────

  stripe (payments)
    Name:    Stripe
    Status:  adapter available
    Targets: nodejs, react, nextjs, express
    Capabilities: 5

  resend (email)
    Name:    Resend
    Status:  adapter available
    Targets: nextjs, react, remix, node
    Capabilities: 4

Total: 14 providers
```

---

## `uaif info`

Show detailed metadata, compatibility, runtime support, and required configuration for a specific provider or adapter.

```bash
npx uaif info <adapter>
```

**Examples:**
```bash
npx uaif info stripe
npx uaif info @uaif/adapter-clerk
npx uaif info resend
```

**Example Output:**
```
==================================================
  Stripe (stripe)
==================================================
Description:    Global payment processing platform supporting cards, wallets, and local payment methods
Segment:        payments
Status:         stable
Adapter Pkg:    @uaif/adapter-stripe
Website:        https://stripe.com
Documentation:  https://stripe.com/docs/api

Runtime Support:
  Node.js:      ✓
  Browser:      ✓
  React Native: ✗

Supported Targets:
  nodejs, react, nextjs, express

Capabilities (5):
  - create-payment-intent (create-payment-intent) [portable]
  - confirm-payment (confirm-payment) [portable]
  - refund-payment (refund-payment) [portable]
  - webhook-verification (webhook-verification)
  - customer-management (customer-management) [portable]

Target Compatibility & Configuration:

  [Target: nextjs] — Status: SUPPORTED
    Versions: >=13.0.0
    Required Packages: stripe
    Configuration Keys:
      * secretKey: string (server only)
      * publishableKey: string (client)
```

---

## `uaif add`

Add and configure a provider adapter or integration in your project. Updates `uaif-manifest.json` and injects dependencies into `package.json`.

```bash
npx uaif add <adapter> [--dry-run] [--force]
```

**Examples:**
```bash
npx uaif add stripe
npx uaif add auth clerk
npx uaif add @uaif/adapter-resend --dry-run
```

**Workflow:**
1. Resolves provider definition from UAIF registry.
2. Analyzes local project profile and checks target framework compatibility.
3. Generates installation plan with required peer packages and environment variables.
4. Updates or creates `uaif-manifest.json`.
5. Updates `package.json` `dependencies`.

---

## `uaif remove`

Safely remove an adapter or integration from your project.

```bash
npx uaif remove <adapter|segment> [--dry-run]
```

**Examples:**
```bash
npx uaif remove stripe
npx uaif remove payments
npx uaif remove @uaif/adapter-resend
```

Removes the integration entry from `uaif-manifest.json` and removes the adapter package dependency from `package.json`.

---

## `uaif validate`

Validate the current project integration state and check provider compatibility against installed framework versions.

```bash
npx uaif validate [-s <segment>]
```

**Example Output:**
```
Integration Validation
──────────────────────────────────────────────────
  ✓ clerk (auth) — SUPPORTED
  ✓ mongodb (database) — SUPPORTED
  ✓ cloudinary (storage) — SUPPORTED
  ✓ stripe (payments) — SUPPORTED

All providers validated successfully.
```

---

## `uaif adapters`

Manage, inspect, and verify adapter lifecycle and upstream SDK compatibility.

```bash
npx uaif adapters <subcommand>
```

**Subcommands:**
- `uaif adapters list`: List all registered adapters, versions, and verification status.
- `uaif adapters info <provider>`: Show detailed adapter lifecycle metadata and upstream sources.
- `uaif adapters check`: Inspect upstream SDK updates and generate compatibility proposals.
- `uaif adapters outdated`: Filter and display adapters that have newer upstream releases available.
- `uaif adapters compatibility`: Display cross-runtime and cross-framework compatibility matrix.
- `uaif adapters verify <provider>`: Run local compatibility verification tests on an adapter.

---

## `uaif doctor`

Run comprehensive health diagnostics on your environment, lockfiles, framework detection, UAIF manifest schema, installed `@uaif/*` packages, and required `.env` variables.

```bash
npx uaif doctor [--verbose]
```

**Example Output:**
```
🩺 Running UAIF Health Diagnostics
══════════════════════════════════════════════════
Directory: /home/user/my-app

  ✓ Node.js Runtime        v20.10.0 (Recommended: >= 20.0.0)
  ✓ Package Manager        Detected pnpm
  ✓ Framework Detection    Next.js (^14.2.0), React (^18.3.1)
  ✓ UAIF Packages          3 package(s) installed
  ✓ UAIF Manifest          Valid uaif-manifest.json (2 active integrations: auth, payments)
  ✓ Environment Variables  All expected provider configuration keys detected

──────────────────────────────────────────────────
Diagnostics summary: 6 passed, 0 warnings, 0 errors.

✨ All systems and integrations healthy!
```
