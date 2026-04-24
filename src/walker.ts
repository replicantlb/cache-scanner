import fs from 'node:fs/promises';
import type { WalkResult } from './types.js';

export async function walkDir(dirPath: string): Promise<WalkResult> {
  let size = 0;
  let fileCount = 0;

  try {
    const stat = await fs.stat(dirPath);

    if (stat.isFile()) {
      return { size: stat.size, fileCount: 1, error: false };
    }

    if (!stat.isDirectory()) {
      return { size: 0, fileCount: 0, error: true };
    }

    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const tasks: Promise<WalkResult>[] = [];

    for (const entry of entries) {
      const fullPath = `${dirPath}/${entry.name}`;
      if (entry.isDirectory()) {
        tasks.push(walkDir(fullPath));
      } else if (entry.isFile()) {
        try {
          const s = await fs.stat(fullPath);
          size += s.size;
          fileCount++;
        } catch {
          // permission denied or broken symlink — skip
        }
      }
    }

    const results = await Promise.all(tasks);
    for (const r of results) {
      size += r.size;
      fileCount += r.fileCount;
    }

    return { size, fileCount, error: false };
  } catch {
    return { size: 0, fileCount: 0, error: true };
  }
}
