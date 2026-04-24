import os from 'node:os';
import path from 'node:path';
import type { CacheEntry } from './types.js';

export function expandPath(p: string): string {
  if (p.startsWith('~')) {
    return path.join(os.homedir(), p.slice(2));
  }
  return p;
}

function entry(
  name: string,
  rawPath: string,
  category: CacheEntry['category'],
): CacheEntry {
  return {
    name,
    path: expandPath(rawPath),
    category,
    size: 0,
    fileCount: 0,
    exists: false,
  };
}

export function getSystemCachePaths(): CacheEntry[] {
  const base = '~/Library/Caches';
  return [
    entry('System Caches', base, 'system'),
  ];
}

export function getBrowserCachePaths(): CacheEntry[] {
  return [
    entry('Firefox', '~/Library/Caches/Firefox', 'browser'),
    entry('Chrome', '~/Library/Caches/Google/Chrome', 'browser'),
    entry('Safari', '~/Library/Caches/com.apple.Safari', 'browser'),
    entry('Edge', '~/Library/Caches/Microsoft Edge', 'browser'),
  ];
}

export function getDevToolCachePaths(): CacheEntry[] {
  return [
    entry('npm', '~/.npm/_cacache', 'dev-tools'),
    entry('Bun', '~/.bun/install', 'dev-tools'),
    entry('uv', '~/.cache/uv', 'dev-tools'),
    entry('pnpm', '~/Library/Caches/pnpm', 'dev-tools'),
    entry('Homebrew', '~/Library/Caches/Homebrew', 'dev-tools'),
    entry('Codex', '~/.cache/codex-runtimes', 'dev-tools'),
  ];
}
