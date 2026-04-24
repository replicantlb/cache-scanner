import Table from 'cli-table3';
import chalk from 'chalk';
import type { ScanResult } from './types.js';

function formatSize(bytes: number): string {
  if (bytes >= 1_073_741_824) return `${(bytes / 1_073_741_824).toFixed(1)} GB`;
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(0)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${bytes} B`;
}

function colorSize(bytes: number): string {
  const label = formatSize(bytes);
  if (bytes >= 1_073_741_824) return chalk.red(label);
  if (bytes >= 104_857_600) return chalk.yellow(label);
  return chalk.green(label);
}

export function formatTable(result: ScanResult): string {
  const table = new Table({
    head: [
      chalk.cyan.bold('Name'),
      chalk.cyan.bold('Category'),
      chalk.cyan.bold('Size'),
      chalk.cyan.bold('Files'),
    ],
    colWidths: [20, 14, 12, 12],
  });

  for (const entry of result.entries) {
    table.push([
      chalk.white(entry.name),
      chalk.gray(entry.category),
      colorSize(entry.size),
      entry.fileCount.toLocaleString(),
    ]);
  }

  table.push([
    chalk.bold('Total'),
    '',
    colorSize(result.totalSize),
    chalk.bold(result.totalCount.toLocaleString()),
  ]);

  return table.toString();
}

export function formatJson(result: ScanResult): string {
  return JSON.stringify(
    {
      entries: result.entries.map((e) => ({
        name: e.name,
        path: e.path,
        category: e.category,
        size: e.size,
        fileCount: e.fileCount,
      })),
      totalSize: result.totalSize,
      totalCount: result.totalCount,
      scanTime: result.scanTime,
    },
    null,
    2,
  );
}
