import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { scan } from '../src/scanner.js';

function createTestCaches(): string {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cache-scan-e2e-'));

  // Simulate: tmpDir/Library/Caches/App1 (500 bytes)
  const cachesDir = path.join(tmpDir, 'Library', 'Caches');
  fs.mkdirSync(cachesDir, { recursive: true });
  fs.mkdirSync(path.join(cachesDir, 'App1'));
  fs.writeFileSync(path.join(cachesDir, 'App1', 'data.bin'), 'X'.repeat(500));

  // Simulate: tmpDir/.npm/_cacache (300 bytes)
  const npmDir = path.join(tmpDir, '.npm', '_cacache');
  fs.mkdirSync(npmDir, { recursive: true });
  fs.writeFileSync(path.join(npmDir, 'package.tgz'), 'Y'.repeat(300));

  return tmpDir;
}

describe('scan', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = createTestCaches();
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('returns ScanResult with entries', async () => {
    const result = await scan({ rootDir: tmpDir, json: false });
    expect(result.entries.length).toBeGreaterThan(0);
    expect(result.totalSize).toBeGreaterThan(0);
    expect(result.totalCount).toBeGreaterThan(0);
    expect(result.scanTime).toBeGreaterThanOrEqual(0);
  });

  it('entries have correct category set', async () => {
    const result = await scan({ rootDir: tmpDir, json: false });
    for (const entry of result.entries) {
      expect(['system', 'browser', 'dev-tools', 'custom']).toContain(entry.category);
    }
  });

  it('filters by minSize', async () => {
    const result = await scan({ rootDir: tmpDir, json: false, minSize: 400 });
    for (const entry of result.entries) {
      expect(entry.size).toBeGreaterThanOrEqual(400);
    }
  });
});
