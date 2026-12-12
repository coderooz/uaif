/**
 * [File Info]
 * Name: doctor.ts
 * Purpose: Doctor command — run comprehensive system and integration diagnostics
 * Module: CLI — Commands
 */

import type { Command } from 'commander';
import { ManifestManager, parseManifest, getBuiltinProviderById, CLIError } from '@uaif/core';
import { existsSync, readFileSync } from 'node:fs';
import { resolve as pathResolve, join } from 'node:path';

interface DiagnosticItem {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  message: string;
  details?: string[];
}

export function registerDoctorCommand(program: Command): void {
  program
    .command('doctor')
    .description('Run health checks on UAIF environment, integrations, and configuration')
    .option('-v, --verbose', 'Show detailed diagnostic output')
    .action((options, cmd) => {
      try {
        const globalOpts = cmd.parent?.opts() || {};
        const directory = pathResolve(globalOpts.directory || process.cwd());
        const isVerbose = !!(globalOpts.verbose || options.verbose);

        console.log('\n🩺 Running UAIF Health Diagnostics');
        console.log('═'.repeat(50));
        console.log(`Directory: ${directory}`);

        const results: DiagnosticItem[] = [];

        // 1. Node.js Version Check
        const nodeVersion = process.version;
        const major = parseInt(nodeVersion.slice(1).split('.')[0], 10);
        if (major >= 20) {
          results.push({
            name: 'Node.js Runtime',
            status: 'pass',
            message: `${nodeVersion} (Recommended: >= 20.0.0)`,
          });
        } else if (major >= 18) {
          results.push({
            name: 'Node.js Runtime',
            status: 'warn',
            message: `${nodeVersion} (Active LTS, but >= 20.0.0 recommended for latest features)`,
          });
        } else {
          results.push({
            name: 'Node.js Runtime',
            status: 'fail',
            message: `${nodeVersion} is outdated. UAIF requires Node.js >= 18.0.0.`,
          });
        }

        // 2. Package Manager Detection
        let pkgMgr = 'npm';
        if (existsSync(join(directory, 'pnpm-lock.yaml'))) pkgMgr = 'pnpm';
        else if (existsSync(join(directory, 'yarn.lock'))) pkgMgr = 'yarn';
        else if (existsSync(join(directory, 'bun.lockb'))) pkgMgr = 'bun';

        results.push({
          name: 'Package Manager',
          status: 'pass',
          message: `Detected ${pkgMgr}`,
        });

        // 3. Project Configuration & Frameworks
        const pkgJsonPath = join(directory, 'package.json');
        const uaifPackages: Record<string, string> = {};
        const detectedFrameworks: string[] = [];

        if (existsSync(pkgJsonPath)) {
          try {
            const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'));
            const allDeps: Record<string, string> = {
              ...(pkg.dependencies || {}),
              ...(pkg.devDependencies || {}),
            };

            // Detect frameworks
            if (allDeps['next']) detectedFrameworks.push(`Next.js (${allDeps['next']})`);
            if (allDeps['expo']) detectedFrameworks.push(`Expo (${allDeps['expo']})`);
            if (allDeps['react']) detectedFrameworks.push(`React (${allDeps['react']})`);
            if (allDeps['vite']) detectedFrameworks.push(`Vite (${allDeps['vite']})`);

            // Collect UAIF packages
            for (const [name, version] of Object.entries(allDeps)) {
              if (name.startsWith('@uaif/')) {
                uaifPackages[name] = version;
              }
            }

            results.push({
              name: 'Framework Detection',
              status: detectedFrameworks.length > 0 ? 'pass' : 'warn',
              message: detectedFrameworks.length > 0 ? detectedFrameworks.join(', ') : 'Generic Node.js / library',
            });
          } catch {
            results.push({
              name: 'package.json',
              status: 'fail',
              message: 'Failed to parse package.json',
            });
          }
        } else {
          results.push({
            name: 'package.json',
            status: 'warn',
            message: 'No package.json found in directory',
          });
        }

        // 4. UAIF Packages
        const uaifCount = Object.keys(uaifPackages).length;
        if (uaifCount > 0) {
          const details = Object.entries(uaifPackages).map(([pkg, ver]) => `  ${pkg}: ${ver}`);
          results.push({
            name: 'UAIF Packages',
            status: 'pass',
            message: `${uaifCount} package(s) installed`,
            details,
          });
        } else {
          results.push({
            name: 'UAIF Packages',
            status: 'warn',
            message: 'No @uaif/* packages currently declared in package.json',
          });
        }

        // 5. Manifest Validation
        const manifestPath = join(directory, 'uaif-manifest.json');
        let manager: ManifestManager | null = null;
        if (existsSync(manifestPath)) {
          try {
            const raw = readFileSync(manifestPath, 'utf-8');
            manager = new ManifestManager(parseManifest(raw));
            const validation = manager.validate();

            if (validation.valid) {
              const segments = manager.getSegments();
              results.push({
                name: 'UAIF Manifest',
                status: 'pass',
                message: `Valid uaif-manifest.json (${segments.length} active integrations: ${segments.join(', ') || 'none'})`,
              });
            } else {
              results.push({
                name: 'UAIF Manifest',
                status: 'fail',
                message: `uaif-manifest.json has validation errors: ${validation.errors.join(', ')}`,
              });
            }
          } catch (err) {
            results.push({
              name: 'UAIF Manifest',
              status: 'fail',
              message: `Invalid uaif-manifest.json: ${err instanceof Error ? err.message : String(err)}`,
            });
          }
        } else {
          results.push({
            name: 'UAIF Manifest',
            status: 'warn',
            message: 'No uaif-manifest.json found (Run `uaif add <adapter>` to configure)',
          });
        }

        // 6. Environment Variables Check
        const envFiles = ['.env', '.env.local', '.env.example', '.env.development', '.env.production'];
        const existingEnvFiles = envFiles.filter((f) => existsSync(join(directory, f)));
        const envContent = existingEnvFiles
          .map((f) => {
            try {
              return readFileSync(join(directory, f), 'utf-8');
            } catch {
              return '';
            }
          })
          .join('\n');

        if (manager && manager.getSegments().length > 0) {
          const missingVars: string[] = [];
          const configuredSegments = manager.getSegments();

          for (const seg of configuredSegments) {
            const integ = manager.getIntegration(seg);
            if (!integ) continue;
            const provDef = getBuiltinProviderById(integ.provider);
            if (!provDef) continue;

            for (const compat of provDef.compatibility) {
              if (compat.config) {
                for (const configKey of Object.keys(compat.config)) {
                  // Common env name transformations e.g. publishableKey -> CLERK_PUBLISHABLE_KEY or PUBLISHABLE_KEY
                  const upperKey = configKey.replace(/([A-Z])/g, '_$1').toUpperCase();
                  const provUpper = provDef.identity.id.toUpperCase();
                  const candidateKeys = [
                    `${provUpper}_${upperKey}`,
                    upperKey,
                    configKey,
                  ];

                  const foundInEnvFile = candidateKeys.some((k) => envContent.includes(k));
                  const foundInProcess = candidateKeys.some((k) => !!process.env[k]);

                  if (!foundInEnvFile && !foundInProcess) {
                    missingVars.push(`${provDef.identity.name} (${seg}): missing ${candidateKeys[0]}`);
                  }
                }
              }
            }
          }

          if (missingVars.length > 0) {
            results.push({
              name: 'Environment Variables',
              status: 'warn',
              message: `${missingVars.length} configuration variable(s) not found in .env files or environment`,
              details: missingVars,
            });
          } else {
            results.push({
              name: 'Environment Variables',
              status: 'pass',
              message: 'All expected provider configuration keys detected',
            });
          }
        } else {
          results.push({
            name: 'Environment Files',
            status: existingEnvFiles.length > 0 ? 'pass' : 'warn',
            message: existingEnvFiles.length > 0 ? `Found ${existingEnvFiles.join(', ')}` : 'No .env files found',
          });
        }

        // Print Diagnostic Summary
        console.log('');
        let passCount = 0;
        let warnCount = 0;
        let failCount = 0;

        for (const item of results) {
          const symbol = item.status === 'pass' ? '✓' : item.status === 'warn' ? '⚠️' : '✗';
          console.log(`  ${symbol} ${item.name.padEnd(22)} ${item.message}`);
          if (item.details && (isVerbose || item.status !== 'pass')) {
            for (const d of item.details) {
              console.log(`      ${d}`);
            }
          }
          if (item.status === 'pass') passCount++;
          else if (item.status === 'warn') warnCount++;
          else failCount++;
        }

        console.log('\n' + '─'.repeat(50));
        console.log(`Diagnostics summary: ${passCount} passed, ${warnCount} warnings, ${failCount} errors.`);

        if (failCount > 0) {
          console.log('\n❌ System has errors that need resolution before integrations can run smoothly.');
          process.exit(1);
        } else if (warnCount > 0) {
          console.log('\n⚠️  System is operational with minor recommendations above.');
        } else {
          console.log('\n✨ All systems and integrations healthy!');
        }
      } catch (error) {
        if (error instanceof CLIError) {
          console.error(`Error: ${error.message}`);
        } else {
          console.error('Doctor diagnostics failed:', error instanceof Error ? error.message : error);
        }
        process.exit(1);
      }
    });
}
