/**
 * [File Info]
 * Name: cli.test.ts
 * Purpose: Tests for UAIF CLI entry point and commands
 * Module: CLI — Tests
 */

import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { program } from '../cli.js';
import { findMatchingProvider } from '../commands/add.js';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

describe('CLI Entry Point', () => {
  it('should export a Commander program', () => {
    expect(program).toBeDefined();
    expect(program.name()).toBe('uaif');
  });

  it('should have version set', () => {
    expect(program.version()).toBe('0.1.0');
  });

  it('should have global options registered', () => {
    const options = program.options;
    const names = options.map((o) => o.long);
    expect(names).toContain('--directory');
    expect(names).toContain('--dry-run');
    expect(names).toContain('--verbose');
    expect(names).toContain('--force');
  });

  it('should have all 8 core commands registered including adapters', () => {
    const commands = program.commands;
    const names = commands.map((c) => c.name());
    expect(names).toContain('detect');
    expect(names).toContain('list');
    expect(names).toContain('validate');
    expect(names).toContain('add');
    expect(names).toContain('remove');
    expect(names).toContain('info');
    expect(names).toContain('doctor');
    expect(names).toContain('adapters');
  });
});

describe('Provider Resolution (findMatchingProvider)', () => {
  it('should resolve provider by short ID', () => {
    const p1 = findMatchingProvider('clerk');
    expect(p1).toBeDefined();
    expect(p1?.identity.id).toBe('clerk');
    expect(p1?.segment).toBe('auth');

    const p2 = findMatchingProvider('stripe');
    expect(p2).toBeDefined();
    expect(p2?.identity.id).toBe('stripe');
    expect(p2?.segment).toBe('payments');
  });

  it('should resolve provider by full package name', () => {
    const p = findMatchingProvider('@uaif/adapter-resend');
    expect(p).toBeDefined();
    expect(p?.identity.id).toBe('resend');
    expect(p?.segment).toBe('email');
  });

  it('should resolve provider by segment and provider id', () => {
    const p = findMatchingProvider('mongodb', 'database');
    expect(p).toBeDefined();
    expect(p?.identity.id).toBe('mongodb');
    expect(p?.segment).toBe('database');
  });

  it('should resolve providers across all segments', () => {
    expect(findMatchingProvider('cloudinary')?.segment).toBe('storage');
    expect(findMatchingProvider('upstash-redis')?.segment).toBe('cache');
    expect(findMatchingProvider('algolia')?.segment).toBe('search');
    expect(findMatchingProvider('twilio')?.segment).toBe('sms');
  });

  it('should return undefined for unknown providers', () => {
    expect(findMatchingProvider('unknown-nonexistent-provider')).toBeUndefined();
  });
});

describe('Command Execution (add, remove, doctor, info)', () => {
  const testDir = join(tmpdir(), 'uaif-cli-unit-test-' + Date.now());

  beforeAll(() => {
    mkdirSync(testDir, { recursive: true });
    writeFileSync(
      join(testDir, 'package.json'),
      JSON.stringify(
        {
          name: 'cli-test-app',
          version: '1.0.0',
          dependencies: {
            next: '^14.0.0',
            react: '^18.2.0',
          },
        },
        null,
        2,
      ),
    );
  });

  afterAll(() => {
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
  });

  it('should execute dry-run add without modifying files', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // Execute dry run add
    await program.parseAsync([
      'node',
      'cli.js',
      'add',
      'stripe',
      '--directory',
      testDir,
      '--dry-run',
    ]);

    // File should NOT exist because of dry-run
    expect(existsSync(join(testDir, 'uaif-manifest.json'))).toBe(false);

    consoleSpy.mockRestore();
  });

  it('should execute add and create uaif-manifest.json and update package.json', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await program.parseAsync([
      'node',
      'cli.js',
      'add',
      'stripe',
      '--directory',
      testDir,
    ]);

    // File should exist now
    const manifestPath = join(testDir, 'uaif-manifest.json');
    expect(existsSync(manifestPath)).toBe(true);

    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    expect(manifest.integrations?.payments?.provider).toBe('stripe');

    const pkg = JSON.parse(readFileSync(join(testDir, 'package.json'), 'utf-8'));
    expect(pkg.dependencies['@uaif/adapter-stripe']).toBe('^0.1.0');

    consoleSpy.mockRestore();
  });

  it('should execute info command to display provider metadata', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await program.parseAsync([
      'node',
      'cli.js',
      'info',
      'stripe',
    ]);

    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should execute doctor diagnostics on populated directory', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await program.parseAsync([
      'node',
      'cli.js',
      'doctor',
      '--directory',
      testDir,
    ]);

    // Should have checked diagnostics
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should execute remove to clean integration from manifest and package.json', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await program.parseAsync([
      'node',
      'cli.js',
      'remove',
      'stripe',
      '--directory',
      testDir,
    ]);

    const manifest = JSON.parse(readFileSync(join(testDir, 'uaif-manifest.json'), 'utf-8'));
    expect(manifest.integrations?.payments).toBeUndefined();

    const pkg = JSON.parse(readFileSync(join(testDir, 'package.json'), 'utf-8'));
    expect(pkg.dependencies['@uaif/adapter-stripe']).toBeUndefined();

    consoleSpy.mockRestore();
  });

  it('should execute adapters list command', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await program.parseAsync(['node', 'cli.js', 'adapters', 'list']);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should execute adapters info command', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await program.parseAsync(['node', 'cli.js', 'adapters', 'info', 'stripe']);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should execute adapters compatibility command', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await program.parseAsync(['node', 'cli.js', 'adapters', 'compatibility']);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should execute adapters verify command', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await program.parseAsync(['node', 'cli.js', 'adapters', 'verify', 'stripe']);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
