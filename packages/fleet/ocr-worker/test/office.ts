// An office file's container as the tests make one, its members stored as they are.

import { crc32 } from "@civicsmith/found-formats-container";

type Field = readonly [width: 2 | 4, value: number];

/** A ZIP of the members, in their order. The bytes of one that is `damaged` are not those its checksum is of. */
export function office(
  members: readonly { readonly name: string; readonly bytes: Uint8Array; readonly damaged?: true }[],
): Uint8Array {
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  const record = (into: Uint8Array[], fields: readonly Field[], ...more: Uint8Array[]): number => {
    const head = new DataView(new ArrayBuffer(fields.reduce((n, [width]) => n + width, 0)));
    let to = 0;
    for (const [width, value] of fields) {
      if (width === 2) head.setUint16(to, value, true);
      else head.setUint32(to, value, true);
      to += width;
    }
    const pieces = [new Uint8Array(head.buffer), ...more];
    into.push(...pieces);
    return pieces.reduce((n, piece) => n + piece.length, 0);
  };
  for (const { name, bytes, damaged } of members) {
    const called = new TextEncoder().encode(name);
    // The version, no flag, stored, no time and no date; the checksum, the two sizes, and the name's length.
    const shared: readonly Field[] = [
      ...[20, 0, 0, 0, 0].map((value): Field => [2, value]),
      ...[damaged === true ? 1 : crc32(bytes), bytes.length, bytes.length].map((value): Field => [4, value]),
      [2, called.length],
      [2, 0],
    ];
    record(directory, [[4, 0x02014b50], [2, 20], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]], called);
    at += record(parts, [[4, 0x04034b50], ...shared], called, bytes);
  }
  const length = directory.reduce((n, piece) => n + piece.length, 0);
  const count = members.length;
  const end: Uint8Array[] = [];
  record(end, [
    [4, 0x06054b50],
    [2, 0],
    [2, 0],
    [2, count],
    [2, count],
    [4, length],
    [4, at],
    [2, 0],
  ]);
  const all = [...parts, ...directory, ...end];
  const out = new Uint8Array(all.reduce((n, piece) => n + piece.length, 0));
  let to = 0;
  for (const piece of all) {
    out.set(piece, to);
    to += piece.length;
  }
  return out;
}
