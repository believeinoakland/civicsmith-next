// The properties of runs, paragraphs and table rows, each written as a list of changes: a code, and a value whose
// length the code tells. Word 6 numbered them otherwise and told their lengths by a table; its codes are read here as
// Word 97's, so nothing after this knows two forms.

/** The changes read. Each keeps Word 97's code. */
export const SPRM = {
  deleted: 0x0800,
  inserted: 0x0801,
  data: 0x0806,
  object: 0x080a,
  plain: 0x2a33,
  hidden: 0x083c,
  /** Words struck out: asked of the Words whose files don't tell a tracked deletion from them. */
  struck: 0x0837,
  special: 0x0855,
  embedded: 0x0856,
  characterStyle: 0x4a30,
  /** A run's style, or a paragraph's, made another by a table of them (`mappedStyle`); and a heading's level, or a
   * paragraph's outline level, made so many deeper. */
  mappedCharacterStyle: 0xca31,
  mappedStyle: 0xc601,
  deeperHeading: 0x2602,
  /** A run's formatting taken away; and what of it is as a list of changes says given back to the style, in two codes. */
  unformatted: 0x2a32,
  likeStyle: 0xca47,
  likeStyleOnce: 0xca4c,
  /** The font of a run, by its place in the file's list of them, and the font of its East Asian characters. */
  font: 0x4a4f,
  eastFont: 0x4a50,
  /** The character set of a run where it is not its font's. */
  charset: 0xea08,
  insertedBy: 0x4804,
  deletedBy: 0x4863,
  insertedAt: 0x6805,
  deletedAt: 0x6864,
  symbol: 0x6a09,
  pictureAt: 0x6a03,
  style: 0x4600,
  inTable: 0x2416,
  rowEnd: 0x2417,
  innerCellEnd: 0x244b,
  innerRowEnd: 0x244c,
  depth: 0x6649,
  deeper: 0x664a,
  outline: 0x2640,
  list: 0x460b,
  listLevel: 0x260a,
  /** Word 6's own way to number a paragraph, which later ones keep beside theirs. */
  numbered: 0x2601,
  longParagraph: 0x6646,
  /** The code the first files of Word 97's form give the same change. */
  longParagraphOnce: 0x6645,
  longRow: 0x646b,
  row: 0xd608,
  mergeAcross: 0x5624,
  mergeDown: 0xd62b,
  /** Which headers and footers a section of a Word 6 file has of its own. */
  headerKinds: 0x500a,
} as const;

/** A change as read: its code, and where its value stands. */
export type Sprm = { readonly code: number; readonly at: number; readonly size: number };

/** The lists of changes a value's length is written before, by one byte or by two. */
type Length = number | "byte" | "word";

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const OLD_LENGTHS: ReadonlyMap<number, Length> = new Map<number, Length>([
  ...[0, 83].map((c): [number, Length] => [c, 0]),
  ...[
    ...range(4, 11),
    ...[13, 14, 24, 25, 29, 37, 44, 50, 51, 65, 66, 67, 71, 75],
    ...range(85, 92),
    ...[94, 98, 100, 102, 104, 117, 118, 119, 185, 186],
    ...[131, 132, 138, 139, 142, 143, 146, 147, 150, 151, 152, 153, 158, 159, 162, 163],
  ].map((c): [number, Length] => [c, 1]),
  ...[
    ...[2, 16, 17, 18, 19, 21, 22, 26, 27, 28],
    ...range(30, 36),
    ...range(38, 43),
    ...range(45, 49),
    ...[69, 72, 80, 93, 96, 97, 99, 101, 107, 109, 110],
    ...range(113, 116),
    ...range(121, 124),
    ...[140, 141, 144, 145, 148, 149, 154, 155, 156, 157, 160, 161],
    ...range(164, 171),
    ...[182, 183, 184, 189, 195, 197, 198],
  ].map((c): [number, Length] => [c, 2]),
  ...[73, 95, 136, 137].map((c): [number, Length] => [c, 3]),
  ...[20, 70, 192, 194, 196, 200].map((c): [number, Length] => [c, 4]),
  ...[193, 199].map((c): [number, Length] => [c, 5]),
  [187, 12],
  ...[3, 12, 15, 23, 52, 64, 68, 74, 77, 79, 81, 82, 103, 105, 106, 108, 111, 112, 120, 133, 191].map(
    (c): [number, Length] => [c, "byte"],
  ),
  ...[188, 190].map((c): [number, Length] => [c, "word"]),
]);

/** Word 6's codes for the changes read. The codes a piece of a file saved in haste names its one change by are these
 * too, whichever Word wrote it. */
const OLD = {
  style: 2,
  mappedStyle: 3,
  deeperHeading: 4,
  numbered: 13,
  inTable: 24,
  rowEnd: 25,
  deleted: 65,
  inserted: 66,
  pictureAt: 68,
  insertedBy: 69,
  insertedAt: 70,
  data: 71,
  charset: 73,
  symbol: 74,
  object: 75,
  characterStyle: 80,
  mappedCharacterStyle: 81,
  unformatted: 82,
  plain: 83,
  struck: 87,
  hidden: 92,
  font: 93,
  likeStyle: 103,
  likeStyleOnce: 108,
  eastFont: 112,
  special: 117,
  embedded: 118,
  headerKinds: 153,
  row: 190,
  mergeAcross: 197,
} as const satisfies { readonly [N in keyof typeof SPRM]?: number };
const OLD_CODES: ReadonlyMap<number, number> = new Map(
  Object.entries(OLD).map(([name, code]) => [code, SPRM[name as keyof typeof OLD]]),
);

/** A change to be written: its name, and its value, as a number, the low byte first, or as its bytes. */
export type OldChange = readonly [name: keyof typeof OLD, value: number | ArrayLike<number>];

/** Changes written as Word 6 lists them, for what a Word before it says in a form of its own. A number takes the bytes
 * its change has, and four in one that states its own length. */
export function list(changes: readonly OldChange[]): Uint8Array {
  const out: number[] = [];
  for (const [name, value] of changes) {
    const code = OLD[name];
    const length = OLD_LENGTHS.get(code) ?? 0;
    const size = typeof length === "number" ? length : typeof value === "number" ? 4 : value.length;
    out.push(code);
    if (length === "byte") out.push(size);
    // Such a length counts one byte more than follows it.
    else if (length === "word") out.push((size + 1) & 0xff, (size + 1) >>> 8);
    for (let i = 0; i < size; i++) out.push((typeof value === "number" ? value >>> (8 * i) : (value[i] ?? 0)) & 0xff);
  }
  return Uint8Array.from(out);
}

/** Whether Word 6's own way to number a paragraph gives it a number: 0 is none and 11 a bullet, which says none. */
export const isNumber = (stated: number): boolean => stated !== 0 && stated !== 11;

/** The number of the list a paragraph's change names, 0 for none. One below zero names the list of the opposite number,
 * its paragraph keeping an indent of its own; the last such, of a list no file can hold, is none. */
export const listOfChange = (stated: number): number =>
  stated === NO_LIST ? 0 : stated > NO_LIST ? 0x1_0000 - stated : stated;
const NO_LIST = 0xf801;

/** What a piece's short form names in a file of Word 97 or later alone. */
const SHORT: ReadonlyMap<number, number> = new Map([
  [12, SPRM.listLevel],
  [120, SPRM.outline],
]);

/** The change a piece's own short form names, or null for one not read. */
export const codeOfShort = (code: number, old: boolean): number | null =>
  (old ? null : SHORT.get(code)) ?? OLD_CODES.get(code) ?? null;

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);

/** What a table of styles makes of one: it states the first style and the last it is of, then the new one of each, in two
 * bytes each. One byte stands before them, or by another description two, which the table's length tells. Null for a
 * table that is not as long as it says. */
export function mappedStyle(list: Uint8Array, { at, size }: Sprm, style: number): number | null {
  const from = at + 2 - (size & 1);
  const [first, last] = [u16(list, from), u16(list, from + 2)];
  if (last < first || from + 4 + 2 * (last - first + 1) !== at + size) return null;
  return style < first || style > last ? style : u16(list, from + 4 + 2 * (style - first));
}

// What the top three bits of a Word 97 code say of its value's length; 6 is one that states its own.
const LENGTHS = [1, 1, 2, 4, 2, 2, 0, 3];
const TAB_STOPS = 0xc615;

/** The changes in a list, in order. One that runs past its list, or whose code Word 6's table has not, ends it. */
export function* sprmsOf(b: Uint8Array, old: boolean): Generator<Sprm> {
  const byte = (at: number): number => b[at] ?? 0;
  for (let p = 0; p + (old ? 1 : 2) <= b.length; ) {
    let code: number | null;
    let length: Length | undefined;
    if (old) {
      code = OLD_CODES.get(byte(p)) ?? null;
      length = OLD_LENGTHS.get(byte(p));
      p += 1;
      // A list is filled to an even length with a zero.
      if (length === undefined) return;
    } else {
      code = byte(p) | (byte(p + 1) << 8);
      p += 2;
      length = code >>> 13 === 6 ? (code === SPRM.row ? "word" : "byte") : (LENGTHS[code >>> 13] ?? 0);
    }
    let size: number;
    if (length === "word") {
      // The length of a row's definition counts one byte more than follows it.
      size = Math.max(0, (byte(p) | (byte(p + 1) << 8)) - 1);
      p += 2;
    } else if (length === "byte") {
      size = byte(p);
      p += 1;
      if (code === TAB_STOPS && size === 255) {
        const removed = byte(p);
        size = 2 + 4 * removed + 3 * byte(p + 1 + 4 * removed);
      }
    } else size = length;
    if (p + size > b.length) return;
    if (code !== null) yield { code, at: p, size };
    p += size;
  }
}
