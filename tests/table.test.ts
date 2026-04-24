import { describe, it, expect } from 'vitest';
import { formatTable, formatJson } from '../src/table.js';
import type { ScanResult } from '../src/types.js';

const sampleResult: ScanResult = {
  entries: [
    { name: 'npm', path: '~/.npm', category: 'dev-tools', size: 2_200_000_000, fileCount: 50000, exists: true },
    { name: 'Firefox', path: '~/Library/Caches/Firefox', category: 'browser', size: 1_000_000_000, fileCount: 30000, exists: true },
    { name: 'Homebrew', path: '~/Library/Caches/Homebrew', category: 'system', size: 65_000_000, fileCount: 200, exists: true },
  ],
  totalSize: 3_265_000_000,
  totalCount: 80200,
  scanTime: 1234,
};

describe('formatTable', () => {
  it('renders a table with cache entries', () => {
    const output = formatTable(sampleResult);
    const stripped = output.replace(/\x1b\[[0-9;]*m/g, '');
    expect(stripped).toContain('npm');
    expect(stripped).toContain('Firefox');
    expect(stripped).toContain('Homebrew');
  });

  it('includes total summary row', () => {
    const output = formatTable(sampleResult);
    const stripped = output.replace(/\x1b\[[0-9;]*m/g, '');
    expect(stripped).toContain('Total');
  });

  it('handles empty result', () => {
    const empty: ScanResult = { entries: [], totalSize: 0, totalCount: 0, scanTime: 10 };
    const output = formatTable(empty);
    expect(typeof output).toBe('string');
  });
});

describe('formatJson', () => {
  it('outputs valid JSON', () => {
    const output = formatJson(sampleResult);
    const parsed = JSON.parse(output);
    expect(parsed).toHaveProperty('entries');
    expect(parsed).toHaveProperty('totalSize');
    expect(parsed).toHaveProperty('totalCount');
  });

  it('includes all entry data', () => {
    const output = formatJson(sampleResult);
    const parsed = JSON.parse(output);
    expect(parsed.entries).toHaveLength(3);
    expect(parsed.entries[0].name).toBe('npm');
    expect(parsed.totalSize).toBe(3_265_000_000);
  });
});
