import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { walkDir } from '../src/walker.js';

function createTmpTree(): string {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cache-scanner-test-'));
  // Create: tmpDir/
  //   file1.txt (100 bytes)
  //   subdir/
  //     file2.txt (200 bytes)
  //     nested/
  //       file3.bin (50 bytes)
  fs.writeFileSync(path.join(tmpDir, 'file1.txt'), 'A'.repeat(100));
  fs.mkdirSync(path.join(tmpDir, 'subdir'));
  fs.writeFileSync(path.join(tmpDir, 'subdir', 'file2.txt'), 'B'.repeat(200));
  fs.mkdirSync(path.join(tmpDir, 'subdir', 'nested'));
  fs.writeFileSync(path.join(tmpDir, 'subdir', 'nested', 'file3.bin'), 'C'.repeat(50));
  return tmpDir;
}

describe('walkDir', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = createTmpTree();
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('counts total size of all files recursively', async () => {
    const result = await walkDir(tmpDir);
    expect(result.size).toBe(350); // 100 + 200 + 50
  });

  it('counts total number of files recursively', async () => {
    const result = await walkDir(tmpDir);
    expect(result.fileCount).toBe(3);
  });

  it('returns error=false for valid directory', async () => {
    const result = await walkDir(tmpDir);
    expect(result.error).toBe(false);
  });

  it('returns error=true for non-existent path', async () => {
    const result = await walkDir('/nonexistent/path/xyz');
    expect(result.error).toBe(true);
  });

  it('handles empty directory', async () => {
    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'empty-'));
    const result = await walkDir(emptyDir);
    expect(result.size).toBe(0);
    expect(result.fileCount).toBe(0);
    expect(result.error).toBe(false);
    fs.rmSync(emptyDir, { recursive: true });
  });

  it('handles single file as input', async () => {
    const filePath = path.join(tmpDir, 'file1.txt');
    const result = await walkDir(filePath);
    expect(result.size).toBe(100);
    expect(result.fileCount).toBe(1);
  });
});
