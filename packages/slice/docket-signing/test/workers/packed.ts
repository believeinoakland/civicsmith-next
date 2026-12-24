// An archive, as a ZIP file with nothing compressed.
import { bytesOf } from "@civicsmith/world";

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
type Field = readonly [size: 2 | 4, value: number];
function fields(...all: readonly Field[]): Uint8Array {
  const bytes = all.flatMap(([size, value]) => Array.from({ length: size }, (_, i) => (value >>> (8 * i)) & 0xff));
  return Uint8Array.from(bytes);
}
const joined = (parts: readonly Uint8Array[]): Uint8Array => Uint8Array.from(parts.flatMap((part) => Array.from(part)));

/** An archive of files by their names. */
export function packed(files: Readonly<Record<string, Uint8Array>>): Uint8Array {
  const entries: Uint8Array[] = [];
  const listed: Uint8Array[] = [];
  let at = 0;
  for (const [name, bytes] of Object.entries(files)) {
    const named = bytesOf(name);
    // Made by version 2.0, no flags, stored, at the format's first day.
    const facts: readonly Field[] = [
      [2, 20],
      [2, 0],
      [2, 0],
      [2, 0],
      [2, 0x21],
      [4, crc32(bytes)],
      [4, bytes.length],
      [4, bytes.length],
      [2, named.length],
      [2, 0],
    ];
    const entry = joined([fields([4, 0x04034b50], ...facts), named, bytes]);
    listed.push(fields([4, 0x02014b50], [2, 20], ...facts, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), named);
    entries.push(entry);
    at += entry.length;
  }
  const list = joined(listed);
  const count = Object.keys(files).length;
  const end = fields([4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, list.length], [4, at], [2, 0]);
  return joined([...entries, list, end]);
}
