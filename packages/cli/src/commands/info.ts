/**
 * [File Info]
 * Name: info.ts
 * Purpose: Info command — display detailed provider metadata and requirements
 * Module: CLI — Commands
 */

import type { Command } from 'commander';
import { CLIError } from '@uaif/core';
import { findMatchingProvider } from './add.js';

export function registerInfoCommand(program: Command): void {
  program
    .command('info <adapter>')
    .description('Show detailed metadata, compatibility, and requirements for an adapter')
    .action((adapterQuery: string) => {
      try {
        const provider = findMatchingProvider(adapterQuery);

        if (!provider) {
          console.error(`Error: Adapter or provider "${adapterQuery}" not found.`);
          console.log('\nRun `uaif list` to see all available registered providers.');
          process.exit(1);
        }

        const adapterPkg = provider.adapterPackage || `@uaif/adapter-${provider.identity.id}`;

        console.log(`\n==================================================`);
        console.log(`  ${provider.identity.name} (${provider.identity.id})`);
        console.log(`==================================================`);
        console.log(`Description:    ${provider.identity.description}`);
        console.log(`Segment:        ${provider.segment}`);
        console.log(`Status:         ${provider.state}`);
        console.log(`Adapter Pkg:    ${adapterPkg}`);
        console.log(`Website:        ${provider.identity.website}`);
        console.log(`Documentation:  ${provider.identity.docs}`);

        console.log(`\nRuntime Support:`);
        console.log(`  Node.js:      ${provider.runtime.node ? '✓' : '✗'}`);
        console.log(`  Browser:      ${provider.runtime.browser ? '✓' : '✗'}`);
        console.log(`  React Native: ${provider.runtime['react-native'] ? '✓' : '✗'}`);

        console.log(`\nSupported Targets:`);
        console.log(`  ${provider.targets.join(', ')}`);

        if (provider.capabilities.length > 0) {
          console.log(`\nCapabilities (${provider.capabilities.length}):`);
          for (const cap of provider.capabilities) {
            console.log(`  - ${cap.name} (${cap.id})${cap.portable ? ' [portable]' : ''}`);
          }
        }

        if (provider.compatibility.length > 0) {
          console.log(`\nTarget Compatibility & Configuration:`);
          for (const entry of provider.compatibility) {
            console.log(`\n  [Target: ${entry.target}] — Status: ${entry.status}`);
            console.log(`    Versions: ${entry.versions.join(', ')}`);
            if (entry.packages && entry.packages.length > 0) {
              console.log(`    Required Packages: ${entry.packages.join(', ')}`);
            }
            if (entry.config && Object.keys(entry.config).length > 0) {
              console.log(`    Configuration Keys:`);
              for (const [key, val] of Object.entries(entry.config)) {
                console.log(`      * ${key}: ${val}`);
              }
            }
          }
        }

        console.log(`\nTo install this adapter in your project, run:`);
        console.log(`  uaif add ${provider.identity.id}\n`);
      } catch (error) {
        if (error instanceof CLIError) {
          console.error(`Error: ${error.message}`);
        } else {
          console.error('Error fetching provider info:', error instanceof Error ? error.message : error);
        }
        process.exit(1);
      }
    });
}
