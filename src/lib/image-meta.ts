import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface ImageMeta {
  width: number;
  height: number;
  type: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
}

const cache = new Map<string, ImageMeta | null>();

const pngSize = (buffer: Buffer) => {
  if (buffer.length < 24 || buffer.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
};

const jpegSize = (buffer: Buffer) => {
  let offset = 2;

  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = buffer[offset + 1];

    if (marker === 0xff) {
      offset += 1;
      continue;
    }

    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }

    if (marker === 0xd9 || marker === 0xda) break;

    const length = buffer.readUInt16BE(offset + 2);
    const isStartOfFrame =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isStartOfFrame) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }

    offset += 2 + length;
  }

  return null;
};

const webpSize = (buffer: Buffer) => {
  if (
    buffer.length < 30 ||
    buffer.toString('ascii', 0, 4) !== 'RIFF' ||
    buffer.toString('ascii', 8, 12) !== 'WEBP'
  ) {
    return null;
  }

  const chunk = buffer.toString('ascii', 12, 16);

  if (chunk === 'VP8X') {
    return {
      width: 1 + buffer.readUIntLE(24, 3),
      height: 1 + buffer.readUIntLE(27, 3),
    };
  }

  if (chunk === 'VP8 ' && buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a) {
    return {
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }

  if (chunk === 'VP8L') {
    const bits = buffer.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }

  return null;
};

const detectType = (buffer: Buffer): ImageMeta['type'] | null => {
  if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer.length >= 8 && buffer.toString('ascii', 1, 4) === 'PNG') {
    return 'image/png';
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  if (buffer.length >= 4 && buffer.toString('ascii', 0, 4) === 'GIF8') {
    return 'image/gif';
  }
  return null;
};

/**
 * Lit les dimensions d'une image locale servie depuis `public/`.
 * Retourne `null` pour les fichiers distants, les SVG ou les formats inconnus.
 */
export const getImageMeta = (src: string): ImageMeta | null => {
  if (cache.has(src)) return cache.get(src) ?? null;

  const path = src.split(/[?#]/)[0];
  if (!path.startsWith('/') || path.startsWith('//')) {
    cache.set(src, null);
    return null;
  }

  const file = join(process.cwd(), 'public', path);
  if (!existsSync(file)) {
    cache.set(src, null);
    return null;
  }

  const buffer = readFileSync(file);
  const type = detectType(buffer);
  const size =
    type === 'image/png'
      ? pngSize(buffer)
      : type === 'image/jpeg'
        ? jpegSize(buffer)
        : type === 'image/webp'
          ? webpSize(buffer)
          : null;

  if (!type || !size || size.width <= 0 || size.height <= 0) {
    cache.set(src, null);
    return null;
  }

  const meta: ImageMeta = { ...size, type };
  cache.set(src, meta);
  return meta;
};
