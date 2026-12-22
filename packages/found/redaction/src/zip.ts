// A ZIP written afresh: each member's bytes in the order given, one fixed time, no comment, no extra field and nothing
// between members, so that no byte of the file it was made from stands in it but its members'.

import { crc32 } from "@civicsmith/found-formats-container";
import { concat, deflate, utf8 } from "./platform.ts";

/** A member to write: its name, its bytes, and whether it is kept uncompressed. */
export interface Member {
  readonly name: string;
  readonly bytes: Uint8Array;
  readonly stored: boolean;
}

// 1 January 1980, the first a ZIP can say.
const DATE = 0x21;
const UTF8_NAMES = 0x0800;

function record(fields: readonly (readonly [bytes: 2 | 4, value: number])[], name: Uint8Array): Uint8Array {
  const out = new Uint8Array(fields.reduce((n, [size]) => n + size, 0) + name.length);
  let at = 0;
  for (const [size, value] of fields) for (let i = 0; i < size; i++) out[at++] = (value >>> (8 * i)) & 0xff;
  out.set(name, at);
  return out;
}

/** The ZIP of `members`. */
export async function writeZip(members: readonly Member[]): Promise<Uint8Array> {
  const pieces: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  for (const m of members) {
    const name = utf8(m.name);
    const data = m.stored ? m.bytes : await deflate(m.bytes, "deflate-raw");
    const shared = [
      [2, UTF8_NAMES],
      [2, m.stored ? 0 : 8],
      [2, 0],
      [2, DATE],
      [4, crc32(m.bytes)],
      [4, data.length],
      [4, m.bytes.length],
      [2, name.length],
      [2, 0],
    ] as const;
    const head = record([[4, 0x04034b50], [2, 20], ...shared], name);
    directory.push(
      record([[4, 0x02014b50], [2, 20], [2, 20], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]], name),
    );
    pieces.push(head, data);
    at += head.length + data.length;
  }
  const size = directory.reduce((n, d) => n + d.length, 0);
  const end = record(
    [
      [4, 0x06054b50],
      [2, 0],
      [2, 0],
      [2, members.length],
      [2, members.length],
      [4, size],
      [4, at],
      [2, 0],
    ],
    new Uint8Array(0),
  );
  return concat([...pieces, ...directory, end]);
}
