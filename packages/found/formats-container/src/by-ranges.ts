// A container's directory read from the end of a file by ranges, for a file too large to hold.
import { readBounds } from "@civicsmith/found-runtime-limits";
import { readContainer } from "./zip.ts";

/** A file by ranges: its size, and its bytes at an offset, `null` where they were not given. */
export interface EndRead {
  readonly size: number;
  read(offset: number, length: number): Promise<Uint8Array | null>;
}

// The end records of a ZIP, as its specification writes them: the end record, and the ZIP64 record and its locator that
// stand before it where a field of the end record is all ones.
const END = 0x06054b50;
const END_BYTES = 22;
const COMMENT_MAX = 0xffff;
const LOCATOR = 0x07064b50;
const LOCATOR_BYTES = 20;
const WIDE_BYTES = 56;

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);
const wide = (v: DataView, at: number): number => Number(v.getBigUint64(at, true));

// `readContainer` takes bytes, not a source, and judges a directory by its end records: so it is given the directory
// and those records alone, the records saying that the directory starts at 0. Each entry's own offset is the file's
// and is left as it is. A directory that is over its limit, or does not stand before its records, is not read; the
// records then say it starts at 1, past what is given, and are refused as the file's own are. Everything else the
// records state is left for `readContainer` to judge.
/** The central directory of a file, read by ranges and never the whole file, or null when the source did not give its
 * bytes. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function containerByRanges(file: EndRead): Promise<ReturnType<typeof readContainer> | null> {
  if (file.size < END_BYTES) {
    const bytes = await file.read(0, file.size);
    return bytes === null ? null : readContainer(bytes);
  }
  const from = Math.max(0, file.size - END_BYTES - COMMENT_MAX);
  const tail = await file.read(from, file.size - from);
  if (tail === null) return null;
  const ends = viewOf(tail);
  let at = tail.length - END_BYTES;
  while (at >= 0 && ends.getUint32(at, true) !== END) at--;
  if (at < 0) return readContainer(tail);
  const end = tail.slice(at, at + END_BYTES);
  const endView = viewOf(end);
  endView.setUint16(20, 0, true);

  const directoryIn = async (start: number, length: number, before: number): Promise<Uint8Array | null> =>
    length <= readBounds.archive.directory.standard && start + length <= before
      ? file.read(start, length)
      : new Uint8Array(0);
  const joined = (parts: readonly Uint8Array[]): Uint8Array => {
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let to = 0;
    for (const p of parts) {
      all.set(p, to);
      to += p.length;
    }
    return all;
  };

  const ones = [8, 10].some((f) => endView.getUint16(f, true) === 0xffff);
  if (!ones && ![12, 16].some((f) => endView.getUint32(f, true) === 0xffffffff)) {
    const length = endView.getUint32(12, true);
    const start = endView.getUint32(16, true);
    const directory = await directoryIn(start, length, from + at);
    if (directory === null) return null;
    endView.setUint32(16, start + length <= from + at ? 0 : 1, true);
    return readContainer(joined([directory, end]));
  }

  const locatorAt = from + at - LOCATOR_BYTES;
  // An end record alone, a field of it all ones, is refused for the ZIP64 record it lacks.
  if (locatorAt < 0) return readContainer(end);
  const locator = (await file.read(locatorAt, LOCATOR_BYTES))?.slice();
  if (locator === undefined) return null;
  const locatorView = viewOf(locator);
  const recordAt = locatorView.getUint32(0, true) === LOCATOR ? wide(locatorView, 8) : Number.NaN;
  if (!(recordAt + WIDE_BYTES <= locatorAt)) return readContainer(end);
  const record = (await file.read(recordAt, WIDE_BYTES))?.slice();
  if (record === undefined) return null;
  const recordView = viewOf(record);
  const length = wide(recordView, 40);
  const start = wide(recordView, 48);
  const directory = await directoryIn(start, length, recordAt);
  if (directory === null) return null;
  if (Number.isSafeInteger(start)) recordView.setBigUint64(48, start + length <= recordAt ? 0n : 1n, true);
  // The record states its own length past its first 12 bytes, and must end where its locator begins.
  const fills = recordAt + 12 + wide(recordView, 4) === locatorAt;
  recordView.setBigUint64(4, fills ? BigInt(WIDE_BYTES - 12) : 0n, true);
  locatorView.setBigUint64(8, BigInt(directory.length), true);
  return readContainer(joined([directory, record, locator, end]));
}
