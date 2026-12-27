// Whether a file's own format accounts for its bytes: what is joined to one may be a second file that another program
// opens, and a file is said to be checked only where nothing of it was passed over. What such bytes are isn't looked at.
import { type ArchiveRow, listArchive, type RangeSource } from "@civicsmith/found-formats-container";

/** What a file is told as where bytes that are no part of it are joined to it, or stand between its parts. */
export const JOINED = "joined-bytes";

const read = async (source: RangeSource, from: number, length: number): Promise<DataView> => {
  const bytes = (await source.read(from, length)) as Uint8Array;
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
};
const isIn = (view: DataView, marks: readonly number[]): boolean => marks.every((mark, i) => view.getUint8(i) === mark);

/** The same file, read a stretch at a time: the headers of a ZIP's entries are many small ranges, one after another, and
 *  each range is a call of the storage. */
export function inStretches(source: RangeSource): RangeSource {
  const STRETCH = 262_144;
  let from = 0;
  let held: Uint8Array = new Uint8Array();
  return {
    size: source.size,
    read: async (offset, length) => {
      if (length > STRETCH) return source.read(offset, length);
      if (offset < from || offset + length > from + held.length) {
        held = (await source.read(offset, Math.min(STRETCH, Math.max(length, source.size - offset)))) as Uint8Array;
        from = offset;
      }
      return held.subarray(offset - from, offset - from + length);
    },
  };
}

// ---- ZIP ----

const LOCAL_FILE = [0x50, 0x4b, 3, 4];
const END = 0x06054b50;
const END_LENGTH = 22;
/** The place of the directory is written in a longer record, which a locator before the end record leads to. */
const PLACED_ELSEWHERE = 0xffffffff;
const LOCATOR_LENGTH = 20;
/** What may follow an entry's data, where a flag of it says so: its checksum and sizes. */
const HAS_DESCRIPTOR = 8;
const DESCRIPTOR_LENGTHS: readonly number[] = [12, 16, 20, 24];

/** Where the directory of a ZIP that `listArchive` has read begins. */
async function directoryPlace(source: RangeSource): Promise<number> {
  const from = Math.max(0, source.size - END_LENGTH - 0xffff);
  const tail = await read(source, from, source.size - from);
  let end = tail.byteLength - END_LENGTH;
  while (
    end > 0 &&
    !(tail.getUint32(end, true) === END && end + END_LENGTH + tail.getUint16(end + 20, true) === tail.byteLength)
  )
    end -= 1;
  const place = tail.getUint32(end + 16, true);
  if (place !== PLACED_ELSEWHERE) return place;
  const locator = await read(source, from + end - LOCATOR_LENGTH, LOCATOR_LENGTH);
  const record = await read(source, Number(locator.getBigUint64(8, true)), 56);
  return Number(record.getBigUint64(48, true));
}

/** Whether the entries of a listed ZIP, one after another, fill it from its first byte to its directory. That the
 *  directory then reaches the end, and that there is one end, `listArchive` has seen. */
export async function isZipCovered(source: RangeSource, entries: readonly ArchiveRow[]): Promise<boolean> {
  let reach = 0;
  let mayFollow = false;
  const meets = (place: number): boolean =>
    place === reach || (mayFollow && DESCRIPTOR_LENGTHS.includes(place - reach));
  for (const row of [...entries].sort((a, b) => a.localOffset - b.localOffset)) {
    if (row.dataOffset === null || !meets(row.localOffset)) return false;
    reach = row.dataOffset + row.compressed;
    mayFollow = (row.flags & HAS_DESCRIPTOR) !== 0;
  }
  return meets(await directoryPlace(source));
}

// ---- compound files ----

const COMPOUND = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const HEADER_LENGTH = 512;
/** In the table of sectors, one that nothing uses. */
const FREE = 0xffffffff;
/** How many sectors of the table the header places itself; the others are placed by a chain of lists. */
const IN_HEADER = 109;

/** Whether nothing but zeros stands after the last sector of a compound file that its table says is in use; true, too,
 *  where the table can't be followed, which its reader has then said. What a program left in a sector that it uses no
 *  more, among the others, is told by nothing: Word leaves such. */
async function isCompoundCovered(source: RangeSource, header: DataView): Promise<boolean> {
  const sector = 2 ** header.getUint16(30, true);
  if (sector !== 512 && sector !== 4096) return true;
  const perSector = sector / 4;
  const sectors = Math.ceil(source.size / sector) - 1;
  const most = Math.min(header.getUint32(44, true), Math.ceil(sectors / perSector));
  const placeOf = (one: number): number => (one + 1) * sector;
  const isThere = (one: number): boolean => placeOf(one) + sector <= source.size;
  const table: number[] = [];
  for (let i = 0; i < Math.min(most, IN_HEADER); i += 1) table.push(header.getUint32(76 + i * 4, true));
  for (let list = header.getUint32(68, true); table.length < most; ) {
    if (!isThere(list)) return true;
    const held = await read(source, placeOf(list), sector);
    for (let i = 0; i < perSector - 1 && table.length < most; i += 1) table.push(held.getUint32(i * 4, true));
    list = held.getUint32(sector - 4, true);
  }
  // Its last sectors are in the table's last, so few of it are read.
  let used = -1;
  for (let at = table.length - 1; at >= 0 && used === -1; at -= 1) {
    const place = table[at] ?? FREE;
    if (!isThere(place)) return true;
    const held = await read(source, placeOf(place), sector);
    for (let i = perSector - 1; i >= 0 && used === -1; i -= 1)
      if (held.getUint32(i * 4, true) !== FREE && at * perSector + i < sectors) used = at * perSector + i;
  }
  const WINDOW = 1_048_576;
  for (let from = placeOf(used + 1); from < source.size; from += WINDOW) {
    const bytes = (await source.read(from, Math.min(WINDOW, source.size - from))) as Uint8Array;
    if (bytes.some((byte) => byte !== 0)) return false;
  }
  return true;
}

/** Why an office or OpenDocument file is not all accounted for; null where it is. */
export async function unaccountedIn(source: RangeSource): Promise<string | null> {
  if (source.size < HEADER_LENGTH) return null;
  const header = await read(source, 0, HEADER_LENGTH);
  if (isIn(header, COMPOUND)) return (await isCompoundCovered(source, header)) ? null : JOINED;
  if (!isIn(header, LOCAL_FILE)) return null;
  const inPart = inStretches(source);
  const listed = await listArchive(inPart);
  if (!listed.ok) return listed.code === "over-limit" ? listed.key : listed.code;
  return (await isZipCovered(inPart, listed.entries)) ? null : JOINED;
}

// ---- text ----

/** Looks for a NUL that a text's encoding doesn't explain and that anything but NULs follows, which no text holds:
 *  `take` is given the file's characters, one for each byte, in order, and all but the last an even number of them. In
 *  UTF-16 every other byte of plain letters is one, but no whole character. */
export function nulFinder(): { take(text: string): void; found(): boolean } {
  let isWide: boolean | null = null;
  let [hasNul, found] = [false, false];
  return {
    take(text) {
      // What the first characters are was told by the file's kind: a text that has a NUL there is one of UTF-16.
      isWide ??= /^(?:\xff\xfe|\xfe\xff)/.test(text) || text.slice(0, 1024).includes("\0");
      let at = hasNul ? 0 : text.indexOf("\0");
      if (!hasNul && isWide)
        while (at !== -1 && (at % 2 === 1 || text[at + 1] !== "\0")) at = text.indexOf("\0", at + 1);
      if (at === -1) return;
      hasNul = true;
      found ||= /[^\0]/.test(text.slice(at));
    },
    found: () => found,
  };
}
