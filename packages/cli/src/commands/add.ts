/**
 * [File Info]
 * Name: add.ts
 * Purpose: Add command — install and configure provider adapters
 * Module: CLI — Commands
 */

import type { Command } from 'commander';
import {
  builtinProviders,
  getBuiltinProviderById,
  ManifestManager,
  parseManifest,
  detectProjectProfile,
  resolveProvider,
  registerProvider,
  isProviderRegistered,
  CLIError,
} from '@uaif/core';
import type { IntegrationSegment, ProviderDefinition } from '@uaif/core';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve as pathResolve, join } from 'node:path';

/** Normalize adapter/provider query to find matching ProviderDefinition */
export function findMatchingProvider(query: string, segment?: string): ProviderDefinition | undefined {
  const clean = query.replace(/^@uaif\/adapter-/, '').toLowerCase();

  // If segment is specified, look specifically in that segment
  if (segment) {
    const found = builtinProviders.find(
      (p) => p.segment === segment && (p.identity.id.toLowerCase() === clean || p.identity.name.toLowerCase() === clean),
    );
    if (found) return found;
  }

  // 1. Exact match on identity.id
  let match = getBuiltinProviderById(clean);
  if (match) return match;

  // 2. Match on adapterPackage
  match = builtinProviders.find(
    (p) => p.adapterPackage === query || p.adapterPackage === `@uaif/adapter-${clean}`,
  );
  if (match) return match;

  // 3. Match on lowercase name or id
  match = builtinProviders.find(
    (p) =>
      p.identity.id.toLowerCase() === clean ||
      p.identity.name.toLowerCase() === clean ||
      p.identity.name.toLowerCase().includes(clean),
  );
  return match;
}

/** Ensure built-in providers are populated into the core registry */
export function ensureRegistryPopulated(): void {
  for (const provider of builtinProviders) {
    if (!isProviderRegistered(provider.segment as IntegrationSegment, provider.identity.id)) {
      try {
        registerProvider(provider);
      } catch {
        // already registered
      }
    }
  }
}

export function registerAddCommand(program: Command): void {
  program
    .command('add [args...]')
    .description('Add and configure a provider adapter or integration')
    .option('-s, --segment <segment>', 'Integration segment (auth, database, storage, payments, email, sms, cache, search)')
    .option('-p, --provider <provider>', 'Provider ID')
    .action(async (args: string[], options, cmd) => {
      try {
        ensureRegistryPopulated();

        const globalOpts = cmd.parent?.opts() || {};
        const directory = pathResolve(globalOpts.directory || process.cwd());
        const isDryRun = !!(globalOpts.dryRun || options.dryRun);
        const isForce = !!(globalOpts.force || options.force);

        let query = options.provider as string | undefined;
        let segment = options.segment as string | undefined;

        if (args.length === 1) {
          query = args[0];
        } else if (args.length >= 2) {
          // Syntax: uaif add <segment> <provider> or uaif add <provider>
          const knownSegments = ['auth', 'database', 'storage', 'payments', 'email', 'sms', 'cache', 'search'];
          if (knownSegments.includes(args[0].toLowerCase())) {
            segment = args[0].toLowerCase();
            query = args[1];
          } else {
            query = args[0];
          }
        }

        if (!query) {
          console.error('Error: Please specify a provider or adapter to add. Example: `uaif add stripe` or `uaif add @uaif/adapter-clerk`.');
          process.exit(1);
        }

        const provider = findMatchingProvider(query, segment);
        if (!provider) {
          console.error(`Error: Provider "${query}" not found in UAIF registry.`);
          console.log('\nRun `uaif list` to see available providers.');
          process.exit(1);
        }

        const effectiveSegment = provider.segment as IntegrationSegment;
        const adapterPackage = provider.adapterPackage || `@uaif/adapter-${provider.identity.id}`;

        console.log(`\nAdding ${provider.identity.name} (${effectiveSegment})`);
        console.log('─'.repeat(50));

        // Read package.json for project detection
        const pkgPath = join(directory, 'package.json');
        let pkgData: Record<string, unknown> | undefined;
        if (existsSync(pkgPath)) {
          try {
            pkgData = JSON.parse(readFileSync(pkgPath, 'utf-8'));
          } catch {
            // ignore
          }
        }

        const lockFiles = ['pnpm-lock.yaml', 'yarn.lock', 'package-lock.json', 'bun.lockb'].filter((f) =>
          existsSync(join(directory, f)),
        );

        // Detect project profile
        const profile = detectProjectProfile({
          directory,
          packageJson: pkgData,
          lockFiles,
        });

        // Check compatibility
        const resolution = resolveProvider({
          profile,
          segment: effectiveSegment,
          providerId: provider.identity.id,
        });

        if (!resolution.compatible && !isForce) {
          console.warn(`\n⚠️  Compatibility Notice: ${resolution.status}`);
          console.warn(`   ${resolution.recommendation}`);
          if (resolution.status === 'INCOMPATIBLE') {
            console.warn('   Use --force to proceed anyway.\n');
            process.exit(1);
          }
        }

        // Check Manifest
        const manifestPath = join(directory, 'uaif-manifest.json');
        let manager: ManifestManager;

        if (existsSync(manifestPath)) {
          const raw = readFileSync(manifestPath, 'utf-8');
          manager = new ManifestManager(parseManifest(raw));
        } else {
          manager = new ManifestManager();
        }

        if (manager.hasIntegration(effectiveSegment) && !isForce) {
          const existing = manager.getIntegration(effectiveSegment);
          if (existing?.provider === provider.identity.id) {
            console.log(`✓ Provider "${provider.identity.name}" is already configured for segment "${effectiveSegment}".`);
            return;
          }
          console.error(
            `Error: Segment "${effectiveSegment}" already has provider "${existing?.provider}" configured. Use --force to replace.`,
          );
          process.exit(1);
        }

        // Identify target packages
        const targetCompat = provider.compatibility.find((c) =>
          profile.runtime.targets.includes(c.target as any) || c.target === profile.project.type,
        ) || provider.compatibility[0];

        const peerPackages = targetCompat?.packages || [];

        if (isDryRun) {
          console.log('\n[Dry Run] Planned Changes:');
          console.log(`  Target Segment:    ${effectiveSegment}`);
          console.log(`  Adapter Package:   ${adapterPackage} (^0.1.0)`);
          if (peerPackages.length > 0) {
            console.log(`  Peer Dependencies: ${peerPackages.join(', ')}`);
          }
          console.log(`  Manifest File:     uaif-manifest.json (updated)`);
          console.log('\n(No files modified in dry-run mode)');
          return;
        }

        // Update manifest
        manager.addIntegration(
          effectiveSegment,
          provider.identity.id,
          {},
          provider.capabilities.map((c) => c.name),
        );
        writeFileSync(manifestPath, JSON.stringify(manager.getManifest(), null, 2), 'utf-8');
        console.log(`✓ Updated uaif-manifest.json with ${effectiveSegment} -> ${provider.identity.id}`);

        // Update package.json if present
        if (existsSync(pkgPath) && pkgData) {
          const pkg = pkgData as { dependencies?: Record<string, string> };
          pkg.dependencies = pkg.dependencies || {};
          pkg.dependencies[adapterPackage] = '^0.1.0';
          writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');
          console.log(`✓ Added "${adapterPackage}": "^0.1.0" to package.json dependencies`);
        }

        console.log(`\n🎉 Successfully added ${provider.identity.name} adapter!`);
        if (targetCompat?.config) {
          console.log('\nRequired Configuration / Environment Variables:');
          for (const [key, type] of Object.entries(targetCompat.config)) {
            console.log(`  - ${key}: ${type}`);
          }
        }
        console.log(`\nNext step: Run \`uaif doctor\` to verify configuration.`);
      } catch (error) {
        if (error instanceof CLIError) {
          console.error(`Error: ${error.message}`);
        } else {
          console.error('Error adding provider:', error instanceof Error ? error.message : error);
        }
        process.exit(1);
      }
    });
}
