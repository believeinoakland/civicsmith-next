// TAR: 512-byte headers, each followed by its file's bytes padded to 512, closed by blocks of zeros. Three dialects are
// read (POSIX with its extended headers, GNU, and the first form without a mark). A header's size decides where the next
// header is looked for, so wherever two dialects would step differently the archive is refused rather than one chosen.

import { archiveDirectoryMax, archiveNameMax, archiveTotalMax } from "../zip.ts";
import { type Found, membersMax } from "./row.ts";
import { Ambiguous, Fault, type Input, Over } from "./stream.ts";

export const blockSize = 512;
// The largest size the header's own field can state; a larger one stands in an extended header alone.
const octalMax = 0o77777777777;

const ascii = (b: Uint8Array): string => String.fromCharCode(...b);

function text(b: Uint8Array, at: number, length: number): Uint8Array {
  const field = b.subarray(at, at + length);
  const end = field.indexOf(0);
  return end < 0 ? field : field.subarray(0, end);
}

// A number field: octal digits, or binary where its first bit is set. Null where it is blank, NaN where it is neither.
function numberField(b: Uint8Array, at: number, length: number): number | null {
  if (b[at]! & 0x80) {
    let v = b[at]! & 0x7f;
    for (let i = 1; i < length; i++) v = v * 256 + b[at + i]!;
    return Number.isSafeInteger(v) ? v : Number.NaN;
  }
  const digits = ascii(text(b, at, length)).trim();
  if (digits === "") return null;
  return /^[0-7]+$/.test(digits) ? Number.parseInt(digits, 8) : Number.NaN;
}

/** Whether a block is a header: its stated checksum is the sum of its bytes, as some old tools took it with signs. */
export function isHeader(b: Uint8Array): boolean {
  if (b.length < blockSize) return false;
  let sum = 0;
  let signed = 0;
  for (let i = 0; i < blockSize; i++) {
    const x = i >= 148 && i < 156 ? 0x20 : b[i]!;
    sum += x;
    signed += x > 127 ? x - 256 : x;
  }
  const stated = numberField(b, 148, 8);
  return stated === sum || stated === signed;
}

const isZero = (b: Uint8Array): boolean => b.every((x) => x === 0);

// An extended header's records, each `length key=value` and a line's end, its length counting itself.
function readRecords(b: Uint8Array, into: Map<string, Uint8Array>): void {
  for (let at = 0; at < b.length; ) {
    const space = b.indexOf(0x20, at);
    const digits = space < 0 ? "" : ascii(b.subarray(at, Math.min(space, at + 20)));
    const end = at + Number(digits);
    if (!/^[1-9]\d*$/.test(digits) || end > b.length || b[end - 1] !== 0x0a) throw new Fault("corrupt");
    const equals = b.indexOf(0x3d, space);
    if (equals < 0 || equals >= end || equals - space > archiveNameMax) throw new Fault("corrupt");
    into.set(ascii(b.subarray(space + 1, equals)), b.slice(equals + 1, end - 1));
    at = end;
  }
}

const decimal = (v: Uint8Array | undefined): number | null => {
  if (!v?.length) return null;
  const s = ascii(v.subarray(0, 32));
  return /^\d+(\.\d+)?$/.test(s) && Number.isSafeInteger(Math.floor(Number(s))) ? Number(s) : Number.NaN;
};

const joined = (a: Uint8Array, b: Uint8Array): Uint8Array => {
  const out = new Uint8Array(a.length + 1 + b.length);
  out.set(a);
  out[a.length] = 0x2f;
  out.set(b, a.length + 1);
  return out;
};

/** Every entry from the input's place to the archive's end. While one is held the input stands where its bytes begin, and
 * may be moved on over them; the rest are passed over when the next is asked for. */
export async function* tarEntries(input: Input): AsyncGenerator<Found, void, void> {
  let count = 0;
  const everywhere = new Map<string, Uint8Array>();
  let here = new Map<string, Uint8Array>();
  let longName: Uint8Array | null = null;
  let headerBytes = 0;
  let total = 0;

  const padded = (size: number): number => Math.ceil(size / blockSize) * blockSize;
  // What a header adds to the next one's, held whole; all of an archive's together are held to the directory's limit.
  const states = (size: number): void => {
    headerBytes += size;
    if (headerBytes > archiveDirectoryMax) throw new Over("limit.archive.directory", archiveDirectoryMax);
  };
  const added = async (size: number): Promise<Uint8Array> => {
    states(size);
    return (await input.take(padded(size))).subarray(0, size);
  };

  for (;;) {
    const b = await input.take(blockSize);
    if (isZero(b)) {
      // Tools stop at the zeros, or read on past them; only where nothing follows do they read the same files.
      if (!(await input.onlyZerosLeft())) throw new Ambiguous("data-after-end");
      return;
    }
    if (!isHeader(b)) throw new Fault("corrupt");
    const type = b[156] === 0 ? "0" : String.fromCharCode(b[156]!);
    const headerSize = numberField(b, 124, 12);
    if (Number.isNaN(headerSize)) throw new Fault("corrupt");
    const ownSize = headerSize ?? 0;

    if (type === "x" || type === "X") {
      readRecords(await added(ownSize), here);
      continue;
    }
    if (type === "g") {
      readRecords(await added(ownSize), everywhere);
      continue;
    }
    if (type === "L") {
      const name = await added(ownSize);
      longName = text(name, 0, name.length).slice();
      continue;
    }
    if (type === "K") {
      await added(ownSize);
      continue;
    }
    if (type === "M") throw new Fault("volumes");
    // A label names the archive and is no entry of it; one with bytes is a file to some tools.
    if (type === "V") {
      if (ownSize > 0) throw new Ambiguous("entry-carries-data");
      continue;
    }

    const said = (key: string): Uint8Array | undefined => {
      const v = here.get(key) ?? everywhere.get(key);
      return v?.length ? v : undefined;
    };
    const saidSize = decimal(said("size"));
    const size = saidSize ?? ownSize;
    if (!Number.isSafeInteger(size)) throw new Fault("corrupt");
    if (saidSize !== null && headerSize !== null && headerSize !== saidSize && saidSize <= octalMax)
      throw new Ambiguous("sizes-disagree");

    const own = text(b, 0, 100);
    // The field before the name is a prefix to it only under POSIX's own mark; GNU keeps other things there.
    const prefix = ascii(b.subarray(257, 263)) === "ustar\0" ? text(b, 345, 155) : own.subarray(0, 0);
    const sparseIn = [...here.keys()].some((k) => k.startsWith("GNU.sparse."));
    // An extended header is UTF-8, unless it says its names are bytes of no stated encoding.
    const extended = said("GNU.sparse.name") ?? said("path");
    const encoding =
      extended && ascii(said("hdrcharset")?.subarray(0, 16) ?? own.subarray(0, 0)) !== "BINARY" ? "utf-8" : null;
    const name = (extended ?? longName ?? (prefix.length > 0 ? joined(prefix, own) : own)).slice();
    if (name.length > archiveNameMax) throw new Over("limit.archive.name", archiveNameMax);
    // A name one header gives to every entry is held again for each, as if each had stated it.
    if (extended && extended === (everywhere.get("GNU.sparse.name") ?? everywhere.get("path"))) states(name.length);

    let kind: Found["kind"];
    if (type === "0" || type === "7") kind = name[name.length - 1] === 0x2f ? "dir" : "file";
    else if (type === "S") kind = "file";
    else if (type === "1") kind = "hard-link";
    else if (type === "2") kind = "symlink";
    else if (type === "5" || type === "D") kind = "dir";
    else kind = "special";
    // Some tools pass over bytes a link, folder or device says it has, and some read the next header in their place.
    if (size > 0 && kind !== "file" && /[0-7]/.test(type)) throw new Ambiguous("entry-carries-data");

    let sparse = sparseIn;
    let stated = size;
    if (type === "S") {
      sparse = true;
      stated = numberField(b, 483, 12) ?? size;
      for (let more = b[482]; more; ) more = (await input.take(blockSize))[504];
    } else if (sparseIn) stated = decimal(said("GNU.sparse.realsize") ?? said("GNU.sparse.size")) ?? size;
    if (!Number.isSafeInteger(stated)) throw new Fault("corrupt");

    if (count++ === membersMax) throw new Over("limit.archive.members", membersMax);
    if (kind === "file") total += stated;
    if (total > archiveTotalMax) throw new Over("limit.archive.unpacked_bytes", archiveTotalMax);
    const time = decimal(said("mtime")) ?? numberField(b, 136, 12);
    const end = input.at + padded(size);
    yield {
      name,
      encoding,
      kind,
      size: kind === "file" ? stated : 0,
      crc32: null,
      modified: time,
      encrypted: false,
      unread: sparse,
      offset: input.at,
    };
    await input.skip(end - input.at);
    here = new Map();
    longName = null;
  }
}
