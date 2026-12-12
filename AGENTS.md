# AGENTS.md — UAIF (Universal Application Integration Framework)

## Project Overview

UAIF is a framework and tooling system for creating a stable application-facing integration layer between software applications and external services/providers. Monorepo managed with pnpm workspaces.

## Tech Stack

- **Language**: TypeScript (strict mode)
- **Package Manager**: pnpm@9.15.0 (>=9.0.0)
- **Node**: >=20.0.0
- **Testing**: Vitest
- **Linting**: ESLint (flat config)
- **Docs**: VitePress
- **Build**: TypeScript project references

## Monorepo Structure

```
packages/
  core/          # Core contracts, types, registry, compatibility, resolver
  cli/           # CLI tool (detect, list, validate)
  adapters/      # Framework and provider adapters
```

## Critical Warnings

### pnpm-broken caveat

**CRITICAL:** The pnpm shim in this environment exits 0 silently on errors. **Never trust pnpm exit codes.** Always verify with direct tool invocations:

- For type checking: `npx tsc --noEmit` or use package-specific typecheck
- For tests: `npx vitest run` and inspect actual output
- For builds: Run with explicit verification of outputs

### Lint-in-flight-files rule

Only lint files you have modified or are directly responsible for. Do not run `eslint .` on the entire repo during active development with many in-flight changes unless explicitly requested. Use targeted linting on changed files.

### Framework Adapters Status (UAIF#32 Resolved)

The framework adapters (`@uaif/adapter-react`, `@uaif/adapter-next`, `@uaif/adapter-expo`) are fully implemented and provide React context providers/hooks, Next.js Server Component/Route Handler/Middleware bridges, and Expo mobile SecureStore providers, verified by 61 unit tests across the workspace.

## Code Conventions

- Use TypeScript strict mode
- Prefer `interface` over `type` for object shapes
- Use `const` over `let`, never `var`
- Use optional chaining (`?.`) and nullish coalescing (`??`)
- Follow conventional commits: `type(scope): message`
- ESM modules (`.js` extensions in imports for local files)

## Development Commands

```bash
pnpm install          # Install dependencies
pnpm build            # Build all packages
pnpm dev              # Development mode
pnpm test             # Run tests
pnpm lint             # Lint code
pnpm typecheck        # Type check
pnpm format           # Format code
pnpm uaif             # Run CLI
```

## Governance

This project follows global OpenCode governance rules. See:

- Global: `~/.config/opencode/GOVERNANCE.md`
- Project Reference Index: `.workspace/PRI/PROJECT_REFERENCE_INDEX.md` (canonical, committed)
- Logic Flow Index: `.workspace/LFI/` (committed)
- Report Index: `REPORT_INDEX.md` (root)

## Active Contracts

Current contract surface: `auth`, `database`, `storage`, `payments`, `email`, `sms`, `cache`, `search` (mid-expansion in progress). Contract freeze required before implementing `@uaif/adapter-expo-sqlite`.

## Notes

- Phase 2 complete with 8 new adapters (payments, email, sms, cache, search)
- 17 packages total, 47 tests passing
- PostgreSQL and S3 are registry-only (no adapters yet)
- PhonePe adapter marked experimental
