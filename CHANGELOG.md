# Changelog

All notable changes to UAIF will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Phase 6: Unified CLI Orchestration (`@uaif/cli`)**
  - `uaif add <adapter>`: Resolves providers, checks framework compatibility, updates `uaif-manifest.json`, injects adapter dependencies into `package.json`, and outputs environment setup guidance.
  - `uaif remove <adapter>`: Safely uninstalls and cleans integrations from manifest and dependencies.
  - `uaif info <adapter>`: Displays structured metadata, capabilities, supported targets, and config requirements.
  - `uaif doctor`: Runs automated environment diagnostics across Node.js versions, lockfiles, framework detection, manifest schema validation, installed `@uaif/*` versions, and `.env` completeness.
- **Phase 5: Packaging Remediation & External Consumer Certification**
  - Fixed npm packaging blocker by eliminating `workspace:*` in published dependency manifests in favor of semver `^0.1.0`.
  - Added universal exports to `@uaif/adapter-react` (`AuthProvider`, `DatabaseProvider`, `StorageProvider`, `PaymentProvider`, `useAuth`, `useDatabase`, `useStorage`, `usePayment`).
  - Added universal session helpers to `@uaif/adapter-next` (`getServerSession`, `getCurrentUser`).
  - Verified pure-client portability in `@uaif/core` by replacing raw Node `Buffer` with isomorphic `Uint8Array`.
  - Certified 4 isolated external consumer fixtures (`consumer-node`, `consumer-react`, `consumer-next`, `consumer-expo`) with 0 errors.

### Added (Previous)

- **Phase 2: Multi-category expansion**
  - Payments contracts (`packages/core/src/contracts/payments.ts`)
  - Email contract (`packages/core/src/contracts/email.ts`)
  - SMS contract (`packages/core/src/contracts/sms.ts`)
  - Cache contract (`packages/core/src/contracts/cache.ts`)
  - Search contract (`packages/core/src/contracts/search.ts`)
  - RazorPay adapter (`@uaif/adapter-razorpay`) — orders, payments, refunds
  - PhonePe adapter (`@uaif/adapter-phonepe`) — standard/P2P/eNACH/SGB payments (experimental)
  - Stripe adapter (`@uaif/adapter-stripe`) — checkout, payments, refunds
  - Resend adapter (`@uaif/adapter-resend`) — email delivery
  - Twilio adapter (`@uaif/adapter-twilio`) — SMS delivery
  - Upstash Redis adapter (`@uaif/adapter-upstash-redis`) — cache operations
  - Algolia adapter (`@uaif/adapter-algolia`) — search, indexing, deletion
  - Meilisearch adapter (`@uaif/adapter-meilisearch`) — search, indexing, deletion
  - Provider definitions: RazorPay, PhonePe, Stripe, Resend, Twilio, Upstash Redis, Algolia, Meilisearch
  - Compatibility matrix entries for all new providers
  - `sms` added as independent integration segment

## [0.1.0] - 2026-09-11

### Added

- Core package (`@uaif/core`) with contracts, types, registry, compatibility engine, and resolver
- CLI package (`@uaif/cli`) with Commander.js-based commands: detect, list, validate
- React adapter (`@uaif/adapter-react`)
- Next.js adapter (`@uaif/adapter-next`)
- Expo adapter (`@uaif/adapter-expo`)
- Clerk adapter (`@uaif/adapter-clerk`)
- Firebase Auth adapter (`@uaif/adapter-firebase-auth`)
- MongoDB adapter (`@uaif/adapter-mongodb`)
- Cloudinary adapter (`@uaif/adapter-cloudinary`)
- Provider registry system with 6 builtin providers (Clerk, Firebase, MongoDB, PostgreSQL, Cloudinary, S3)
- Compatibility engine with segment and provider resolution
- Project profile detection (framework, runtime, language, platform)
- Integration manifest management
- VitePress documentation site deployed to GitHub Pages
- Documentation with architecture guides, API reference, provider guides, CLI usage, and troubleshooting
- Production release workflow (`release.yml`) with automated npm publication
- CI/CD: 7 GitHub Actions workflows (CI, docs, release, security audit, slug validation, scheduled health, release readiness)
- Issue templates (bug report, feature request) and PR template
- Dependabot configuration for npm and GitHub Actions
- CODEOWNERS, FUNDING.yml, SECURITY.md, CODE_OF_CONDUCT.md

### Fixed

- Clerk/Cloudinary secret-key guards for client-component security
- MongoDB adapter ObjectId string validation
- Cloudinary adapter Buffer/Blob upload support
- Adapter naming standardized to `@uaif/adapter-*`
- Removed unused zod dependency from core
- Added engines field to all adapter package.json files

### Changed

- Consolidated root `registry/` into `packages/core/src/registry/`
- CLI refactored from stub to Commander.js implementation
- TypeScript version unified across all packages
- Package metadata standardized (homepage, keywords, author, bugs) across all 10 packages
- Release workflow hardened: already-published detection, per-package status tracking, workspace dep verification
- Slug migration from URL-encoded slugs to readable filenames throughout documentation

[0.1.0]: https://github.com/coderooz/uaif/releases/tag/v0.1.0
