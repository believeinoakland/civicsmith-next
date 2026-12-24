// The properties of Word 3 to 5 for the Macintosh, given as Word 6's lists of changes: the record of a run, the list of
// changes of a paragraph, a section, a row or a piece, and the style sheet. Its numbers have the high byte first.

import { list, type OldChange } from "../sprm.ts";
import { row, type StyleMade, styles } from "./form.ts";

export const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);
/** A number of two bytes, those past the end being zeros. */
export const u16 = (b: Uint8Array, at: number): number => ((b[at] ?? 0) << 8) | (b[at + 1] ?? 0);

/** What a run's record may be told to do to its style: nothing, or the opposite of what the style says. */
const OPPOSITE = 0x81;

/** The changes a run's record makes. No description tells of tracked changes, so words struck out may be deleted ones, as
 * those of another Word whose file was saved in this form. Its flags turn over those of the style: one description says so of styles alone and
 * that a run's are added to its style's, which could never show a word of a hidden style; the other Words of the time
 * turn a run's over too, and that is followed. */
export function changesOfRun(record: Uint8Array): OldChange[] {
  const changes: OldChange[] = [];
  if (((record[0] ?? 0) & 0x01) !== 0) changes.push(["hidden", OPPOSITE]);
  if (((record[0] ?? 0) & 0x20) !== 0) changes.push(["struck", 1]);
  const font = u16(record, 2);
  if (font !== 0 || ((record[1] ?? 0) & 0x10) !== 0) changes.push(["font", font]);
  return changes;
}

/** What every run is told beside its own: that its marks are marks, since nothing in the file tells them from text. Its
 * pictures are told by where it begins, one place for each, since they are stated and not read; and the one character a
 * run of marks would lose is named as itself. */
export const ofMarks = (from: number): readonly OldChange[] => [
  ["special", 1],
  ["symbol", [0, 0, 0x28, 0]],
  ["pictureAt", from],
];

/** The bytes of a change's value: so many, or a list behind its length, in one byte or in two that count one more. */
type Length = number | "byte" | "word" | "tabs";
const lengths = (all: readonly (readonly [Length, ...(number | readonly [number, number])[]])[]): Map<number, Length> =>
  new Map(
    all.flatMap(([length, ...codes]) =>
      codes.flatMap((code): [number, Length][] => {
        const [from, to] = typeof code === "number" ? [code, code] : code;
        return Array.from({ length: to - from + 1 }, (_, i) => [from + i, length]);
      }),
    ),
  );

// Those of Word 1 and 2 for Windows, which share the numbers, are taken for 0x04, 0x0c, 0x0d and 0x12, which no description of
// the Macintosh's has.
const LENGTHS = lengths([
  [0, 0x3a],
  [1, 0x02, [0x04, 0x0e], [0x18, 0x19], 0x1d, 0x34, 0x39, [0x3c, 0x43], 0x45, 0x47, 0x49, 0x4a, 0x4c, 0x4d, 0x5e],
  [1, 0x75, 0x76, 0x79, 0x7d, 0x7e, 0x80],
  [2, [0x10, 0x16], [0x1a, 0x1c], [0x1e, 0x24], 0x44, 0x77, 0x78, 0x7b, 0x7c, [0x82, 0x84], [0x92, 0x94], 0x99, 0x9f],
  [3, 0x38, 0x4f, 0x50],
  [4, 0x9e, 0xa0],
  [5, 0x9d, 0xa3],
  ["byte", 0x03, 0x4e, 0x53, 0x5f, 0x9a],
  ["tabs", 0x0f, 0x17],
  ["word", 0x98],
]);
/** What a section's changes are numbered in Word 3, where later ones have other changes. */
const LENGTHS_OF_3 = lengths([
  [2, [0x36, 0x45]],
  [1, 0x36, 0x37, 0x3a, 0x3b, [0x3e, 0x41]],
]);
export const KINDS = { later: 0x80, of3: 0x41 } as const;

/** Each change in a list, by its code, with its value; `lost` is told where one's length is not known, which ends it.
 * A list may be filled to an even length with a zero. */
export function* changesIn(
  b: Uint8Array,
  lost: () => void,
  section3 = false,
): Generator<readonly [number, Uint8Array]> {
  for (let at = 0; at < b.length; ) {
    const code = b[at++] ?? 0;
    if (code === 0) return;
    const length = (section3 ? LENGTHS_OF_3.get(code) : undefined) ?? LENGTHS.get(code);
    let size = typeof length === "number" ? length : (b[at] ?? 0);
    if (length === "word") {
      size = Math.max(0, u16(b, at) - 1);
      at += 2;
    } else if (typeof length !== "number") at += 1;
    if (length === "tabs" && code === 0x17 && size === 0xff) {
      const removed = b[at] ?? 0;
      size = 2 + 4 * removed + 3 * (b[at + 1 + 4 * removed] ?? 0);
    }
    if (length === undefined || at + size > b.length) return lost();
    yield [code, b.subarray(at, at + size)];
    at += size;
  }
}

/** A list of changes as Word 6's: what it says of style, table, font and hiding. */
export function changesOf(b: Uint8Array, lost: () => void): OldChange[] {
  const out: OldChange[] = [];
  for (const [code, value] of changesIn(b, lost)) {
    const first = value[0] ?? 0;
    if (code === 0x02) out.push(["style", first]);
    else if (code === 0x18) out.push(["inTable", first]);
    else if (code === 0x19) out.push(["rowEnd", first]);
    else if (code === 0x39) out.push(["unformatted", 0]);
    else if (code === 0x3a) out.push(["plain", 0]);
    else if (code === 0x3e) out.push(["struck", first]);
    // What the values of the style's own word and of its opposite are, the descriptions say each way: Word 6's are taken.
    else if (code === 0x43) out.push(["hidden", first]);
    else if (code === 0x44) out.push(["font", u16(value, 0)]);
    else if (code === 0x4e || code === 0x53) out.push(...changesOfRun(value));
    else if (code === 0x98) {
      const cells = value[0] ?? 0;
      if (cells === 0 || 1 + 2 * (cells + 1) > value.length) {
        lost();
        continue;
      }
      const edges = Array.from({ length: cells + 1 }, (_, i) => u16(value, 1 + 2 * i));
      const merged = edges.slice(1).map((_, i) => u16(value, 3 + 2 * cells + 10 * i) >>> 14);
      // The first of a set of merged cells has the highest bit, and the others the next.
      out.push([
        "row",
        row(
          edges,
          merged.map((bits) => ((bits & 2) !== 0 ? 1 : bits)),
        ),
      ]);
    } else if (code === 0x9f) out.push(["mergeAcross", value]);
  }
  return out;
}

/** Whether a piece's list makes styles others by a table, or a heading deeper, in a form no description gives. */
export function restyles(b: Uint8Array): boolean {
  for (const [code] of changesIn(b, () => {})) if (code === 0x03 || code === 0x04) return true;
  return false;
}

const NO_STYLE = 0xde;
const NONE = 0xff;
/** The number of the style that is Word's first heading; those of the next eight go down from it. The descriptions of the
 * Macintosh's do not say which style is a heading: this is Windows Word's numbering, whose table is the same. */
const HEADING = 0xfe;
const LEVELS = 9;

/** The style sheet in Word 6's form, each style at the place of the one byte that names it, or null for one that is
 * damaged. `fixed` is the bytes of a paragraph's record before its changes. */
export function styleSheet(b: Uint8Array, fixed: number, lost: () => void): Uint8Array | null {
  const own = u16(b, 0);
  const zones: (readonly (Uint8Array | null)[])[] = [];
  let at = 2;
  for (let zone = 0; zone < 3; zone++) {
    const end = at + u16(b, at);
    if (end < at + 2 || end > b.length) return null;
    const records: (Uint8Array | null)[] = [];
    for (let p = at + 2; p < end && records.length < 0x100; ) {
      const length = b[p++] ?? 0;
      if (length === NONE) records.push(null);
      else {
        if (p + length > end) return null;
        records.push(b.subarray(p, p + length));
        p += length;
      }
    }
    zones.push(records);
    at = end;
  }
  const [names = [], runs = [], paragraphs = []] = zones;
  if (own > names.length) return null;
  const all: (StyleMade | null)[] = Array.from({ length: 0x100 }, () => null);
  for (const [n, name] of names.entries()) {
    const code = (n - own) & 0xff;
    const [run, paragraph] = [runs[n] ?? null, paragraphs[n] ?? null];
    if (name === null && run === null && paragraph === null) continue;
    // Two bytes for each style follow a count of them: the style of the next paragraph, and the one it is based on.
    const base = n < u16(b, at) ? (b[at + 3 + 2 * n] ?? NO_STYLE) : NO_STYLE;
    const level = HEADING - code + 1;
    all[code] = {
      name: name ?? new Uint8Array(0),
      builtIn: n < own && level >= 1 && level <= LEVELS ? level : null,
      basedOn: base === NO_STYLE || base === code ? null : base,
      paragraph: list(changesOf((paragraph ?? new Uint8Array(0)).subarray(fixed), lost)),
      run: list(changesOfRun(run ?? new Uint8Array(0))),
    };
  }
  return styles(all);
}
