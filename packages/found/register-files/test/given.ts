// What the tests make by hand: files cut into pieces, and a file read to its end in stretches.

import { createHash } from "node:crypto";
import { crc32, deflateRawSync } from "node:zlib";
import { type FileTold, type ReadFrom, type RegisterFileAsked, type RowStated, readStretch } from "../contract.ts";

export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const digestOf = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");

/** A file asked for, its bytes in pieces of so many. */
export const asked = (
  bytes: Uint8Array | string,
  how: Partial<Omit<RegisterFileAsked, "bytes">> & { readonly piece?: number } = {},
): RegisterFileAsked => {
  const { piece = 7, ...rest } = how;
  const whole = typeof bytes === "string" ? bytesOf(bytes) : bytes;
  return {
    inside: null,
    form: null,
    headings: null,
    ...rest,
    bytes: {
      size: whole.length,
      from: async function* (offset) {
        for (let at = offset; at < whole.length; at += piece) yield whole.subarray(at, at + piece);
      },
    },
  };
};

export type Read = {
  readonly told: FileTold;
  readonly rows: readonly RowStated[];
  readonly bytes: number;
  readonly sha256: string;
  readonly stretches: number;
};

/** Reads a file to its end in stretches of about so many bytes. */
export async function read(file: RegisterFileAsked, bytes = 1_000_000): Promise<Read | { readonly code: string }> {
  const rows: RowStated[] = [];
  let from: ReadFrom | null = null;
  for (let stretches = 1; ; stretches++) {
    const came = await readStretch(file, from, bytes);
    if (!came.ok) {
      const { ok: _, ...refused } = came;
      return refused;
    }
    const { told, next } = came.value;
    rows.push(...came.value.rows);
    if (next === null) return { told, rows, bytes: came.value.bytes, sha256: came.value.sha256, stretches };
    from = next;
  }
}

/** The rows of a file that can be read, each as its cells or as why it was not read. */
export async function rowsOf(file: RegisterFileAsked, bytes?: number) {
  const came = await read(file, bytes);
  if ("code" in came) throw new Error(came.code);
  return came.rows.map((row) => ("cells" in row ? row.cells : row.unread));
}

type Packed = { readonly name: string; readonly bytes: Uint8Array };

/** How a ZIP is made: with each file's sizes after its bytes, or with one thing in it that is not as it should be. */
type Made = { readonly isFollowed?: boolean; readonly isLocked?: boolean; readonly listsOther?: boolean };

/** A ZIP archive of files, deflated. */
export function zipOf(
  files: readonly Packed[],
  { isFollowed = false, isLocked = false, listsOther = false }: Made = {},
): Uint8Array {
  const parts: Buffer[] = [];
  const list: Buffer[] = [];
  let at = 0;
  const add = (part: Buffer): void => {
    parts.push(part);
    at += part.length;
  };
  for (const { name, bytes } of files) {
    const packed = deflateRawSync(bytes);
    const flags = (isFollowed ? 8 : 0) | (isLocked ? 1 : 0);
    const numbers = Buffer.alloc(12);
    numbers.writeUInt32LE(crc32(bytes), 0);
    numbers.writeUInt32LE(packed.length, 4);
    numbers.writeUInt32LE(bytes.length, 8);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(flags, 6);
    head.writeUInt16LE(8, 8);
    if (!isFollowed) numbers.copy(head, 14);
    head.writeUInt16LE(name.length, 26);
    const listed = Buffer.alloc(46);
    listed.writeUInt32LE(0x02014b50, 0);
    listed.writeUInt16LE(flags, 8);
    listed.writeUInt16LE(8, 10);
    numbers.copy(listed, 16);
    listed.writeUInt16LE(name.length, 28);
    listed.writeUInt32LE(at, 42);
    list.push(listed, Buffer.from(listsOther ? name.toUpperCase() : name));
    add(head);
    add(Buffer.from(name));
    add(packed);
    if (isFollowed) add(Buffer.concat([Buffer.from("PK\u0007\u0008", "latin1"), numbers]));
  }
  const from = at;
  for (const one of list) add(one);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(at - from, 12);
  end.writeUInt32LE(from, 16);
  add(end);
  return Buffer.concat(parts);
}
