import fs from 'node:fs/promises';
import path from 'node:path';
import type { CacheEntry, ScanResult } from './types.js';
import { walkDir } from './walker.js';
import { expandPath, getSystemCachePaths, getBrowserCachePaths, getDevToolCachePaths } from './paths.js';

export interface ScanOptions {
  rootDir?: string;
  json: boolean;
  minSize?: number; // bytes
  includeSystem?: boolean;
  includeBrowser?: boolean;
  includeDev?: boolean;
  customPaths?: string[];
}

async function populateEntry(entry: CacheEntry): Promise<CacheEntry> {
  try {
    await fs.access(entry.path);
    entry.exists = true;
    const result = await walkDir(entry.path);
    entry.size = result.size;
    entry.fileCount = result.fileCount;
  } catch {
    entry.exists = false;
  }
  return entry;
}

export async function scan(options: ScanOptions): Promise<ScanResult> {
  const startTime = Date.now();

  let entries: CacheEntry[] = [];

  if (options.rootDir) {
    // Test mode: scan subdirectories of rootDir as cache entries
    const dirEntries = await fs.readdir(options.rootDir, { withFileTypes: true });
    for (const de of dirEntries) {
      if (de.isDirectory()) {
        const fullPath = path.join(options.rootDir, de.name);
        entries.push({
          name: de.name,
          path: fullPath,
          category: 'system',
          size: 0,
          fileCount: 0,
          exists: false,
        });
      }
    }
  } else {
    // Production mode: collect from known paths
    if (options.includeSystem !== false) {
      entries.push(...getSystemCachePaths());
    }
    if (options.includeBrowser !== false) {
      entries.push(...getBrowserCachePaths());
    }
    if (options.includeDev !== false) {
      entries.push(...getDevToolCachePaths());
    }
    if (options.customPaths) {
      for (const p of options.customPaths) {
        entries.push({
          name: path.basename(p),
          path: expandPath(p),
          category: 'custom',
          size: 0,
          fileCount: 0,
          exists: false,
        });
      }
    }
  }

  // Walk all entries concurrently
  entries = await Promise.all(entries.map(populateEntry));

  // Filter non-existent
  entries = entries.filter((e) => e.exists);

  // Filter by minSize
  if (options.minSize) {
    const minBytes = options.minSize * 1_048_576;
    entries = entries.filter((e) => e.size >= minBytes);
  }

  // Sort by size descending
  entries.sort((a, b) => b.size - a.size);

  const totalSize = entries.reduce((sum, e) => sum + e.size, 0);
  const totalCount = entries.reduce((sum, e) => sum + e.fileCount, 0);

  return {
    entries,
    totalSize,
    totalCount,
    scanTime: Date.now() - startTime,
  };
}
