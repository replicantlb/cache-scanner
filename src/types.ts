export interface CacheEntry {
  name: string;
  path: string;
  category: 'system' | 'browser' | 'dev-tools' | 'custom';
  size: number; // bytes
  fileCount: number;
  exists: boolean;
}

export interface WalkResult {
  size: number;
  fileCount: number;
  error: boolean;
}

export interface ScanResult {
  entries: CacheEntry[];
  totalSize: number;
  totalCount: number;
  scanTime: number; // ms
}
