import { describe, it, expect } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import { expandPath, getSystemCachePaths, getBrowserCachePaths, getDevToolCachePaths } from '../src/paths.js';

describe('expandPath', () => {
  it('expands ~ to home directory', () => {
    const result = expandPath('~/Library/Caches');
    expect(result).toBe(path.join(os.homedir(), 'Library', 'Caches'));
  });

  it('leaves absolute paths unchanged', () => {
    expect(expandPath('/tmp/cache')).toBe('/tmp/cache');
  });
});

describe('getSystemCachePaths', () => {
  it('returns entries with correct category', () => {
    const entries = getSystemCachePaths();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(entry.category).toBe('system');
      expect(entry.name).toBeTruthy();
      expect(entry.path).toBeTruthy();
    }
  });

  it('includes ~/Library/Caches/', () => {
    const entries = getSystemCachePaths();
    const hasLibCaches = entries.some((e) =>
      e.path.includes('Library/Caches'),
    );
    expect(hasLibCaches).toBe(true);
  });
});

describe('getBrowserCachePaths', () => {
  it('returns entries with browser category', () => {
    const entries = getBrowserCachePaths();
    for (const entry of entries) {
      expect(entry.category).toBe('browser');
    }
  });

  it('includes known browsers (Firefox, Chrome, Safari)', () => {
    const entries = getBrowserCachePaths();
    const names = entries.map((e) => e.name);
    expect(names).toContain('Firefox');
    expect(names).toContain('Chrome');
    expect(names).toContain('Safari');
  });
});

describe('getDevToolCachePaths', () => {
  it('returns entries with dev-tools category', () => {
    const entries = getDevToolCachePaths();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(entry.category).toBe('dev-tools');
    }
  });

  it('includes npm cache path', () => {
    const entries = getDevToolCachePaths();
    const hasNpm = entries.some((e) => e.name === 'npm');
    expect(hasNpm).toBe(true);
  });
});
