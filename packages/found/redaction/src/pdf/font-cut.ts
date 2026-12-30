// What a font would still tell of the letters removed. A program that holds only the letters its file used is often named
// so, by six letters and a plus, but need not be; so every font in which a letter was taken out is written anew, by the
// tables of `font-table.ts`, and with it every other that shares a part of it. Here it is told which fonts those are, by
// which numbers each calls the letters left, and what is left of it. No part of a font that was written anew stands in
// the copy, whatever names it.

import { decodeAs } from "../platform.ts";
import { unproven } from "../refusal.ts";
import type { LeftOuts } from "../words.ts";
import type { FontUse } from "./content.ts";
import {
  describedBy,
  fontAnew,
  isCarried,
  isOfLanguage,
  type LeftFont,
  namedIn,
  PROGRAMS,
  saysNothing,
} from "./font-table.ts";
import type { Font } from "./fonts.ts";
import { type Dict, dict, type Graph, isStream, nameOf, ref, refOf, text } from "./graph.ts";
import { byLetters, numbered, type Recoded } from "./recode.ts";

/** What a font that was cut still shows: the letters that a code of it stands for alone, and its codes. */
export interface Left {
  readonly letters: ReadonlySet<string>;
  readonly codes: ReadonlySet<number>;
}

/** What became of a file's fonts. */
export interface CutFonts {
  /** Those that show nothing any longer, to be left out whole. */
  readonly gone: ReadonlySet<number>;
  /** Those written anew, each with what is left of it, or null where it hangs on a program's own way whether it finds a
   *  letter there, since the codes or the glyphs are numbered anew. */
  readonly cut: ReadonlyMap<number, Left | null>;
  /** The parts of both, to be left out too: whatever else names one may have it no longer. */
  readonly spent: ReadonlySet<number>;
  /** The glyphs drawn by contents of their own that were written anew. */
  readonly painted: ReadonlySet<number>;
}

/** Writes anew every font that a letter was taken out in, also where it shows as many as it did: one left whole there
 *  would say that each letter that went stands elsewhere too; `recoded` is told of those whose codes are others now.
 *  `named` are the fonts of words taken out that nothing in the file draws, so that their codes aren't known. */
export async function cutFonts(
  g: Graph,
  fonts: ReadonlyMap<number | string, FontUse>,
  leftOut: LeftOuts,
  recoded: Map<number, NonNullable<ReturnType<Recoded["get"]>>>,
  named: ReadonlySet<number>,
): Promise<CutFonts> {
  const gone = new Set([...named].filter((n) => !fonts.has(n) && !saysNothing(g, g.dict(ref(n)) ?? {})));
  const cut = new Map<number, Left | null>();
  const [painted, spent] = [new Set<number>(), new Set<number>()];
  for (const n of gone) for (const part of partsOf(g, g.dict(ref(n)) ?? {}).own) spent.add(part);
  const keeping = await alsoCut(g, fonts, named, [...spent]);
  for (const [key, held] of fonts) {
    if (!held.isCut) continue;
    const font = await held.font();
    const { dict: d, kind } = font;
    // One that says nothing of its letters is any reader's.
    if (saysNothing(g, d)) continue;
    const parts = partsOf(g, d);
    const isKept = keeping.has(held);
    for (const n of parts.own) if (!isKept || !parts.program.includes(n)) spent.add(n);
    if (held.after.size === 0) {
      // One written where it is used is left out there (`Walk.isGone`).
      if (typeof key === "number") gone.add(key);
      continue;
    }
    // A font written where it is used, and not as an object of its own, is in no one place to be written anew.
    if (typeof key !== "number") throw unproven("font_tells");
    const size = (code: number): number => held.before.get(code) ?? 1;
    const codes = byLetters(held.after, (code) => font.told(code));
    const isOwn = areOwn(g, font, codes, isKept);
    const sizes = new Set(codes.map(size));
    // Where its codes are written in a way of the file's own they can't be given others.
    if (!isOwn && (sizes.size > 1 || !isNumberable(g, font))) throw unproven("font_tells");
    // One of the codes is for none.
    if (!isOwn && kind === "composite" && codes.length >= 256 ** size(codes[0]!)) throw unproven("font_tells");
    const to = isOwn ? null : numbered(codes, kind, (code) => font.told(code));
    if (to) recoded.set(key, { to, bytes: size(codes[0]!) });
    // The numbers that a map of the file's own leads to may be given as those of codes are.
    const hasMap = kind === "composite" && isStream(g.get(d.Encoding)) && isCarried(g, d) && !isOfLanguage(g, d);
    const one: LeftFont = {
      ...{ g, font, codes, size, isKept, isRenumbered: to !== null, tag: tagOf(cut.size) },
      to: (code) => to?.get(code) ?? code,
      cid: (code) => to?.get(code) ?? (hasMap ? codes.indexOf(code) + 1 : font.cid(code)),
      paints: (n) => painted.add(n),
    };
    if (isCarried(g, d) && !isKept) leftOut.add("fonts");
    g.objects.set(key, dict(await fontAnew(one)));
    const isAnew = to !== null || (kind === "composite" && isCarried(g, d));
    cut.set(key, isAnew ? null : leftOf(font, codes));
  }
  return { gone, cut, spent, painted };
}

function leftOf(font: Font, codes: readonly number[]): Left {
  const alone = codes.flatMap((code) => {
    const letters = [...(font.told(code).letters ?? "")];
    return letters.length === 1 ? letters : [];
  });
  return { letters: new Set(alone), codes: new Set(codes) };
}

/** The six letters that part a font's name from others of the same, by their number. */
const tagOf = (n: number): string =>
  `${[5, 4, 3, 2, 1, 0].map((i) => String.fromCharCode(65 + (Math.floor(n / 26 ** i) % 26))).join("")}+`;

/** Whether a letter's code is its place in an encoding everybody knows. */
const isPlace = (letters: string | null, code: number): boolean =>
  letters !== null &&
  code < 256 &&
  (["windows-1252", "macintosh"].some((one) => decodeAs(Uint8Array.of(code), one) === letters) ||
    (code === 0x27 && letters === "\u2019") ||
    (code === 0x60 && letters === "\u2018"));

/** Whether a font's codes say nothing but which letters they are. Any others may be numbers that a program gave as the
 *  letters came, or in their order among those used, and so tell how many of the others there were. */
function areOwn(g: Graph, font: Font, codes: readonly number[], isKept: boolean): boolean {
  const { dict: d, kind } = font;
  if (kind === "composite")
    return (
      isOfLanguage(g, d) ||
      !isCarried(g, d) ||
      codes.every((code) => String.fromCodePoint(Math.min(code, 0x10ffff)) === font.told(code).letters)
    );
  const encoding = g.get(d.Encoding);
  const listed = namedIn(g, d.Encoding);
  const hasBase = nameOf(encoding) !== null || g.name(g.dict(encoding)?.BaseEncoding) !== null;
  // A program that stays is asked for a glyph that the font doesn't name by the code as it is.
  const isAsked = (kind === "simple" && !isCarried(g, d)) || hasBase || isKept;
  return codes.every((code) => (isAsked && !listed.has(code)) || isPlace(font.told(code).letters, code));
}
/** Whether a font's codes can be given other numbers: a map that every reader has can't be changed. */
const isNumberable = (g: Graph, { dict: d, kind }: Font): boolean =>
  kind !== "composite" || isStream(g.get(d.Encoding)) || /^Identity-[HV]$/.test(g.name(d.Encoding) ?? "");

/** The objects that a font is of: its program's, with what describes it, and all but those that the design fixes or that
 *  a page may have too (its resources). */
function partsOf(
  g: Graph,
  d: Readonly<Dict>,
): { readonly own: readonly number[]; readonly program: readonly number[]; readonly resources: readonly number[] } {
  const { inner, descriptor } = describedBy(g, d);
  const numbers = (all: readonly (Dict[string] | undefined)[]): number[] => all.flatMap((v) => refOf(v) ?? []);
  const files = numbers(PROGRAMS.map((k) => descriptor?.[k]));
  const program = [...files, ...numbers([d.FontDescriptor])];
  const lists = [d.Encoding, d.Widths, d.ToUnicode, d.CharProcs, d.DescendantFonts, g.array(d.DescendantFonts)?.[0]];
  const within = [
    inner?.FontDescriptor,
    inner?.W,
    inner?.W2,
    inner?.CIDToGIDMap,
    descriptor?.CharSet,
    descriptor?.CIDSet,
  ];
  return { own: [...program, ...numbers([...lists, ...within])], program, resources: numbers([d.Resources]) };
}

/** Counts as cut the shown ones of `named`, and every font that shares a part with one that is cut, whole or by others
 *  between them, or has one of the parts `lost`: by it the letters that went would still be told. Answers those that keep their own program all the same:
 *  they lost nothing and share only lists, as every font does that some programs write, and what such a program holds of
 *  letters is all left. Those are of the older kind, whose glyphs are asked for by their names. */
async function alsoCut(
  g: Graph,
  fonts: ReadonlyMap<number | string, FontUse>,
  named: ReadonlySet<number>,
  lost: readonly number[],
): Promise<ReadonlySet<FontUse>> {
  for (const n of named) {
    const use = fonts.get(n);
    if (use) use.isCut = true;
  }
  const losing = new Set([...fonts.values()].filter((use) => use.isCut));
  const keeping = new Set<FontUse>();
  if (losing.size === 0 && lost.length === 0) return keeping;
  const by = new Map<number, FontUse[]>();
  const programs = new Map<FontUse, readonly number[]>();
  const parts = new Map<FontUse, readonly number[]>();
  for (const [key, use] of fonts) {
    const d = typeof key === "number" ? (g.dict(ref(key)) ?? {}) : (await use.font()).dict;
    const { own, program, resources } = partsOf(g, d);
    const all = [...own, ...resources];
    parts.set(use, all);
    for (const n of all) {
      const uses = by.get(n);
      if (uses) uses.push(use);
      else by.set(n, [use]);
    }
    const descriptor = g.dict(d.FontDescriptor);
    const isOlder = descriptor !== null && !("FontFile2" in descriptor) && isCarried(g, d) && !("CharProcs" in d);
    if (isOlder && typeof key === "number" && !losing.has(use)) programs.set(use, program);
  }
  const queue = [lost, ...[...losing].map((use) => parts.get(use)!)];
  for (let shared = queue.pop(); shared !== undefined; shared = queue.pop())
    for (const n of shared) {
      for (const use of by.get(n) ?? []) {
        if (use.isCut) continue;
        use.isCut = true;
        queue.push(parts.get(use)!);
        if (programs.has(use)) keeping.add(use);
      }
      by.delete(n);
    }
  // One whose program another has that doesn't keep it can't either.
  for (let before = -1; before !== keeping.size; ) {
    before = keeping.size;
    const others = [...fonts.values()].flatMap((use) => (use.isCut && !keeping.has(use) ? parts.get(use)! : []));
    const cut = new Set([...others, ...lost]);
    for (const use of [...keeping]) if (programs.get(use)!.some((n) => cut.has(n))) keeping.delete(use);
  }
  return keeping;
}

/** An empty text, for one that repeated a passage removed. */
export const emptyText = text(new Uint8Array(0));
