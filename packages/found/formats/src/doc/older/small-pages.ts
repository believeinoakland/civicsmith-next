// The pages of properties of the oldest Words, for DOS and for the Macintosh: 128 bytes each, one after another, and in
// place of Word 6's lists of changes a record of fixed fields, cut after the last that says anything. A page holds the
// place its first entry begins at; for each entry where it ends and, counted from the fourth byte, where its record
// stands, behind a byte of its length; and in its last byte how many entries it has.

export const SMALL_PAGE = 128;

/** What the two Words differ in: the order of a number's bytes, and what a record's fields say, given as Word 6's list of
 * changes. A record may be shorter than its fields, or empty, and what it lacks is as the Word has it by itself. */
export type SmallForm = {
  readonly littleEndian: boolean;
  readonly changes: (record: Uint8Array) => Uint8Array;
};

/** The bytes of the text an entry is of, by their places in the file, and its list of changes. */
export type SmallEntry = { readonly from: number; readonly to: number; readonly value: Uint8Array };

/** Gives the file's bytes from an offset: fewer than asked for where it ends. */
export type ReadBytes = (offset: number, length: number) => Promise<Uint8Array>;

const COUNT_AT = SMALL_PAGE - 1;
const FIRST_ENTRY = 4;
const ENTRY = 6;
const MOST = Math.floor((COUNT_AT - FIRST_ENTRY) / ENTRY);
const NO_RECORD = 0xffff;
const EMPTY = new Uint8Array(0);

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** The entries of a page, and whether it is all that its form allows: those from the first that goes back are left out,
 * and one whose record leaves the page has an empty one. */
export function smallEntriesOf(
  page: Uint8Array,
  { littleEndian, changes }: SmallForm,
): { readonly entries: readonly SmallEntry[]; readonly sound: boolean } {
  if (page.length < SMALL_PAGE) return { entries: [], sound: false };
  const v = viewOf(page);
  const count = v.getUint8(COUNT_AT);
  const entries: SmallEntry[] = [];
  let sound = count > 0 && count <= MOST;
  let from = v.getUint32(0, littleEndian);
  for (let n = 0; n < Math.min(count, MOST); n++) {
    const at = FIRST_ENTRY + n * ENTRY;
    const to = v.getUint32(at, littleEndian);
    if (to < from) return { entries, sound: false };
    const stated = v.getUint16(at + 4, littleEndian);
    let record: Uint8Array = EMPTY;
    if (stated !== NO_RECORD) {
      const start = FIRST_ENTRY + stated;
      const end = start < COUNT_AT ? start + 1 + v.getUint8(start) : Number.POSITIVE_INFINITY;
      if (end <= COUNT_AT) record = page.subarray(start + 1, end);
      else sound = false;
    }
    if (to > from) entries.push({ from, to, value: changes(record) });
    from = to;
  }
  return { entries, sound };
}

/** How many pages are read at once to find where each begins. */
const AT_ONCE = 256;

/** Where the text each page is of begins, from page `first` up to `end` and without it, or to the page that reaches
 * `limit`, where the text ends; and whether they reach it, each beginning no sooner than the one before it ends. The page
 * that does not is left out with all after it. */
export async function smallPagesOf(
  read: ReadBytes,
  { first, end, limit, littleEndian }: { first: number; end: number; limit: number; littleEndian: boolean },
): Promise<{ readonly pages: readonly { readonly from: number; readonly page: number }[]; readonly sound: boolean }> {
  const pages: { from: number; page: number }[] = [];
  let last = 0;
  for (let n = first; n < end; n += AT_ONCE) {
    const want = Math.min(AT_ONCE, end - n);
    const v = viewOf(await read(n * SMALL_PAGE, want * SMALL_PAGE));
    for (let i = 0; i < want; i++) {
      const at = i * SMALL_PAGE;
      if (at + SMALL_PAGE > v.byteLength) return { pages, sound: false };
      const count = v.getUint8(at + COUNT_AT);
      const from = v.getUint32(at, littleEndian);
      if (count === 0 || count > MOST || from < last) return { pages, sound: false };
      const to = v.getUint32(at + FIRST_ENTRY + (count - 1) * ENTRY, littleEndian);
      if (to < from) return { pages, sound: false };
      pages.push({ from, page: n + i });
      if (to >= limit) return { pages, sound: true };
      last = to;
    }
  }
  return { pages, sound: last >= limit };
}
