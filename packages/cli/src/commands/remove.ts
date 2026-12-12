/**
 * [File Info]
 * Name: remove.ts
 * Purpose: Remove command — uninstall and unconfigure provider adapters
 * Module: CLI — Commands
 */

import type { Command } from 'commander';
import { ManifestManager, parseManifest, CLIError } from '@uaif/core';
import type { IntegrationSegment } from '@uaif/core';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve as pathResolve, join } from 'node:path';
import { findMatchingProvider } from './add.js';

export function registerRemoveCommand(program: Command): void {
  program
    .command('remove [args...]')
    .description('Remove an adapter or integration from the project')
    .option('-s, --segment <segment>', 'Integration segment to remove')
    .action(async (args: string[], options, cmd) => {
      try {
        const globalOpts = cmd.parent?.opts() || {};
        const directory = pathResolve(globalOpts.directory || process.cwd());
        const isDryRun = !!(globalOpts.dryRun || options.dryRun);

        let query: string | undefined;
        let segment = options.segment as string | undefined;

        if (args.length === 1) {
          query = args[0];
        } else if (args.length >= 2) {
          const knownSegments = ['auth', 'database', 'storage', 'payments', 'email', 'sms', 'cache', 'search'];
          if (knownSegments.includes(args[0].toLowerCase())) {
            segment = args[0].toLowerCase();
            query = args[1];
          } else {
            query = args[0];
          }
        }

        const manifestPath = join(directory, 'uaif-manifest.json');
        if (!existsSync(manifestPath)) {
          console.error('Error: No uaif-manifest.json found in directory.');
          process.exit(1);
        }

        const raw = readFileSync(manifestPath, 'utf-8');
        const manager = new ManifestManager(parseManifest(raw));

        let targetSegment: IntegrationSegment | undefined = segment as IntegrationSegment | undefined;
        let providerId: string | undefined;

        if (query) {
          const provider = findMatchingProvider(query, segment);
          if (provider) {
            providerId = provider.identity.id;
            targetSegment = targetSegment || (provider.segment as IntegrationSegment);
          } else {
            // Check if query directly matches a configured segment
            const segments = manager.getSegments();
            const foundSegment = segments.find(
              (s) => s.toLowerCase() === query!.toLowerCase() || manager.getIntegration(s)?.provider === query,
            );
            if (foundSegment) {
              targetSegment = foundSegment;
              providerId = manager.getIntegration(foundSegment)?.provider;
            }
          }
        } else if (targetSegment) {
          providerId = manager.getIntegration(targetSegment)?.provider;
        }

        if (!targetSegment || !manager.hasIntegration(targetSegment)) {
          console.error(
            `Error: No active integration found to remove${query ? ` matching "${query}"` : ''}${targetSegment ? ` for segment "${targetSegment}"` : ''}.`,
          );
          process.exit(1);
        }

        const existing = manager.getIntegration(targetSegment);
        const resolvedProvider = providerId || existing?.provider;
        const adapterPackage = `@uaif/adapter-${resolvedProvider}`;

        console.log(`\nRemoving ${resolvedProvider} from ${targetSegment}`);
        console.log('─'.repeat(50));

        if (isDryRun) {
          console.log('\n[Dry Run] Planned Changes:');
          console.log(`  Remove Segment:    ${targetSegment}`);
          console.log(`  Remove Provider:   ${resolvedProvider}`);
          console.log(`  Remove Dependency: ${adapterPackage}`);
          console.log('\n(No files modified in dry-run mode)');
          return;
        }

        // Remove from manifest
        manager.removeIntegration(targetSegment);
        writeFileSync(manifestPath, JSON.stringify(manager.getManifest(), null, 2), 'utf-8');
        console.log(`✓ Removed integration "${targetSegment}" from uaif-manifest.json`);

        // Remove from package.json if present
        const pkgPath = join(directory, 'package.json');
        if (existsSync(pkgPath)) {
          const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
          if (pkg.dependencies && pkg.dependencies[adapterPackage]) {
            delete pkg.dependencies[adapterPackage];
            writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');
            console.log(`✓ Removed "${adapterPackage}" from package.json dependencies`);
          }
        }

        console.log(`\n✓ Successfully removed ${resolvedProvider} integration.`);
      } catch (error) {
        if (error instanceof CLIError) {
          console.error(`Error: ${error.message}`);
        } else {
          console.error('Error removing integration:', error instanceof Error ? error.message : error);
        }
        process.exit(1);
      }
    });
}
