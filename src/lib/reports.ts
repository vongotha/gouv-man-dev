import { stat } from 'node:fs/promises';
import path from 'node:path';

export interface ReportFileInfo {
  size: string;
  bytes: number;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;

  const megabytes = bytes / (1024 * 1024);
  return `${megabytes.toFixed(1).replace('.', ',')} Mo`;
}

export function formatPages(pages?: number): string {
  if (!pages) return '';
  return `${pages} page${pages > 1 ? 's' : ''}`;
}

export async function getReportFileInfo(file: string): Promise<ReportFileInfo | null> {
  if (!file.startsWith('/')) return null;

  try {
    const filePath = path.join(process.cwd(), 'public', file);
    const info = await stat(filePath);

    return {
      size: formatFileSize(info.size),
      bytes: info.size,
    };
  } catch {
    return null;
  }
}
