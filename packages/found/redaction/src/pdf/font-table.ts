// What may stand in a font that a copy cut, entry by entry, and how each is made to say the same whatever was covered. A
// font that a file carries mostly holds the letters used in the file alone, and many programs reckon its measures, its
// numbers and its lists from them. So such a font is written anew from these tables, and an entry that isn't in them
// doesn't stand. An entry is `left`: reckoned here from the letters left, or one value for every font; or it is `whole`,
// as it was. `whole` is not for what a font's design ought to fix, since nobody can know of every program that it didn't
// reckon it from the letters used. It is only for what the format has one or a few words for that a reader can't do
// without, and for the unit that outlines are drawn in, which they would tell by themselves. Nothing in this file is told
// which letters went.

import { bytesOf, concat, decodeAs, latin1 } from "../platform.ts";
import { unproven } from "../refusal.ts";
import { letterOf, nameOfLetter, oneOf } from "./carried.ts";
import { compactGlyphs, type NamedGlyph, packCompactGlyphs, packNamedGlyphs } from "./compact.ts";
import { standardName } from "./compact-names.ts";
import { type GlyphMap, packGlyphs, reachIn, readTrueType, type TrueType } from "./font-file.ts";
import type { Font } from "./fonts.ts";
import {
  compressed,
  copyOf,
  type Dict,
  dict,
  type Graph,
  isStream,
  list,
  name,
  nameOf,
  type PdfValue,
  ref,
  refOf,
  type Stream,
  steady,
  text,
  valueText,
} from "./graph.ts";
import { olderGlyphs } from "./older.ts";
import { operations } from "./syntax.ts";

type Entries = Readonly<Dict>;

/** A font by what is left of it. */
export interface LeftFont {
  readonly g: Graph;
  readonly font: Font;
  /** The codes still shown, in an order that they alone tell, and in how many bytes the pages write each. */
  readonly codes: readonly number[];
  readonly size: (code: number) => number;
  /** The code that the copy shows one by, and its number in the font's collection; whether they are others now. */
  readonly to: (code: number) => number;
  readonly cid: (code: number) => number;
  readonly isRenumbered: boolean;
  /** The six letters and the plus that part the font from others of its name. */
  readonly tag: string;
  /** Whether its own program stays, since that holds nothing but the letters left. */
  readonly isKept: boolean;
  /** Told of each glyph of a font drawn by contents of its own that was written anew, by its object. */
  readonly paints: (glyph: number) => void;
}

// ---- the tables ----

/** What an entry is in the copy, by what it was, and by what was reckoned of the letters left. */
type Rule = (was: PdfValue | undefined, left: Entries, key: string) => PdfValue | undefined;
type Table = Readonly<Record<string, Rule>>;

const whole: Rule = (was) => was;
const left: Rule = (_was, made, key) => made[key];
/** As it was, but where it was made anew. */
const either: Rule = (was, made, key) => made[key] ?? was;
/** What stands before a plus in a font's name. A program may reckon the six letters there from those that the font had, and
 *  others put something else there. */
const TAG = /^[^+]+\+(?=.)/;
/** A font's name without that, by which it is judged how the font looks. */
export const ownName = (said: string): string => said.replace(TAG, "");
/** A font's own name, with the letters by which one that carries some glyphs alone is known, or none. Whether it had such
 *  tells too: some programs give them only where few of a font's letters are used. */
const calledBy = (was: PdfValue | undefined, tag: string): PdfValue | undefined => {
  const said = nameOf(was);
  return said === null ? undefined : name(tag + ownName(said));
};

const SIMPLE: Table = {
  Type: whole,
  Subtype: either,
  BaseFont: left,
  Encoding: left,
  FirstChar: left,
  LastChar: left,
  Widths: left,
  ToUnicode: left,
  FontDescriptor: left,
};
/** A simple font that keeps its own program, and so its name and what describes it: every letter of these is left. */
const KEPT: Table = { ...SIMPLE, BaseFont: whole, FontDescriptor: whole };
const TYPE3: Table = {
  Type: whole,
  Subtype: whole,
  // The unit of the glyphs' outlines.
  FontMatrix: whole,
  FontBBox: left,
  Encoding: left,
  CharProcs: left,
  Resources: left,
  FirstChar: left,
  LastChar: left,
  Widths: left,
  ToUnicode: left,
};
const COMPOSITE: Table = {
  Type: whole,
  Subtype: whole,
  BaseFont: left,
  Encoding: left,
  DescendantFonts: left,
  ToUnicode: left,
};
/** How wide its other letters are (`DW`) is the commonest width of the letters used, by some programs. */
const DESCENDANT: Table = {
  Type: whole,
  Subtype: either,
  BaseFont: left,
  CIDSystemInfo: left,
  W: left,
  CIDToGIDMap: left,
  FontDescriptor: left,
};
/** Its family, weight and language say nothing that a reader draws by, and stand nowhere. */
const DESCRIPTOR: Table = {
  Type: whole,
  FontName: left,
  ItalicAngle: left,
  Flags: left,
  FontBBox: left,
  Ascent: left,
  Descent: left,
  CapHeight: left,
  StemV: left,
  FontFile2: left,
  FontFile3: left,
};
/** A map of the file's own from codes to a collection's numbers. */
const CODES: Table = { Type: whole, CMapName: left, CIDSystemInfo: left, WMode: left };

function byTable(table: Table, was: Entries, made: Readonly<Record<string, PdfValue | undefined>>): Dict {
  const out = copyOf({});
  const reckoned = copyOf(Object.fromEntries(Object.entries(made).filter(([, v]) => v !== undefined)) as Dict);
  for (const [key, rule] of Object.entries(table)) {
    const v = rule(was[key], reckoned, key);
    if (v !== undefined && v !== null) out[key] = v;
  }
  return out;
}

/** Whether a font says nothing of its letters: it is any reader's, as its name and an encoding everybody knows say. */
export const saysNothing = (g: Graph, d: Entries): boolean =>
  Object.keys(d).every(
    (key) => /^(?:Type|Subtype|Name|BaseFont)$/.test(key) || (key === "Encoding" && nameOf(g.get(d.Encoding)) !== null),
  ) && !TAG.test(g.name(d.BaseFont) ?? "");

/** The descriptor of a font, a composite one's by the font within it. */
export function describedBy(
  g: Graph,
  d: Entries,
): { readonly inner: Entries | null; readonly descriptor: Entries | null } {
  const inner = g.dict(g.array(d.DescendantFonts)?.[0]);
  return { inner, descriptor: g.dict((inner ?? d).FontDescriptor) };
}
export const PROGRAMS = ["FontFile", "FontFile2", "FontFile3"] as const;
/** Whether a file carries a font's glyphs. */
export const isCarried = (g: Graph, d: Entries): boolean => {
  const { descriptor } = describedBy(g, d);
  return descriptor !== null && PROGRAMS.some((k) => k in descriptor);
};

/** The font as the copy has it, or a refusal where it can't say the same whatever was covered. */
export async function fontAnew(one: LeftFont): Promise<Dict> {
  const { g, font } = one;
  const was = font.dict;
  const ToUnicode = was.ToUnicode === undefined ? undefined : ref(await g.addStream(copyOf({}), lettersMap(one)));
  if (font.kind === "composite") return byTable(COMPOSITE, was, { ...(await compositeOf(one)), ToUnicode });
  const widths = widthsOf(one);
  if (font.kind === "type3") return byTable(TYPE3, was, { ...(await proceduresOf(one)), ...widths, ToUnicode });
  if (one.isKept) return byTable(KEPT, was, { Encoding: encodingOf(one, "as they were").value, ...widths, ToUnicode });
  return byTable(SIMPLE, was, { ...(await simpleOf(one)), ...widths, ToUnicode });
}

// ---- codes and letters ----

const hex = (n: number, digits: number): string => n.toString(16).padStart(digits, "0");

// The ranges that codes are written in: every code of a length, or, where some are longer than others, those alone that
// are left, by which a reader tells how long each is.
const spacesOf = (codes: readonly (readonly [code: number, size: number])[]): readonly string[] =>
  new Set(codes.map(([, size]) => size)).size === 1
    ? [`<${"00".repeat(codes[0]![1])}> <${"ff".repeat(codes[0]![1])}>`]
    : codes.map(([code, size]) => `<${hex(code, 2 * size)}> <${hex(code, 2 * size)}>`);

// A map from the codes still shown to their letters, its codes written as long as the font's own map wrote them: a reader
// may tell from that how many bytes a code of the page takes.
function lettersMap({ font, codes, size, to }: LeftFont): Uint8Array {
  const was = font.toUnicode;
  const long = (code: number): number => Math.max(size(code), was?.written ?? 1);
  const lines = [...codes]
    .sort((a, b) => to(a) - to(b))
    .flatMap((code) => {
      const { letters } = font.told(code);
      if (letters === null || (was && was.texts.get(code) === undefined && !was.runs.length)) return [];
      const said = Array.from({ length: letters.length }, (_, i) => hex(letters.charCodeAt(i), 4)).join("");
      return [`<${hex(to(code), 2 * long(code))}> <${said}>`];
    });
  // How long the ranges say that codes are is the way of the program that wrote the file.
  const sizes = [...new Set((was?.spaces ?? []).map((r) => r.size))];
  const spaces = spacesOf(codes.map((code) => [to(code), sizes.length === 1 ? sizes[0]! : long(code)] as const));
  return mapText("/CMapName /Letters def\n/CMapType 2 def", spaces, "bfchar", lines);
}

function mapText(
  head: string,
  spaces: readonly string[],
  kind: "bfchar" | "cidchar",
  lines: readonly string[],
): Uint8Array {
  const inBlocks = (of: string, all: readonly string[]): string => {
    const blocks: string[] = [];
    for (let i = 0; i < all.length; i += 100) {
      const some = all.slice(i, i + 100);
      blocks.push(`${some.length} begin${of}\n${some.join("\n")}\nend${of}`);
    }
    return blocks.join("\n");
  };
  return bytesOf(
    `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n${head}\n${inBlocks("codespacerange", spaces)}\n${inBlocks(kind, lines)}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n`,
  );
}

/** The codes that an encoding names a glyph for by itself, and not by its base, with the names. */
export function namedIn(g: Graph, encoding: PdfValue | undefined): ReadonlyMap<number, string> {
  const named = new Map<number, string>();
  let at = 0;
  for (const x of g.array(g.dict(encoding)?.Differences) ?? []) {
    const v = g.get(x);
    if (typeof v === "number") at = v;
    else named.set(at++, nameOf(v) ?? "");
  }
  return named;
}

const [WINDOWS, MACINTOSH] = ["WinAnsiEncoding", "MacRomanEncoding"] as const;
/** The letter that a code is in one of these two; null for any other. */
const placed = (base: string, code: number): string | null =>
  base === WINDOWS || base === MACINTOSH
    ? decodeAs(Uint8Array.of(code), base === WINDOWS ? "windows-1252" : "macintosh")
    : null;

/** What a simple font calls its glyphs: its encoding, and the name of each code by it; null where its codes alone tell. */
interface Called {
  readonly value: PdfValue | undefined;
  readonly names: ReadonlyMap<number, string>;
}

// The names as a carried font has them may be numbers in the order in which its letters came, or among those used, so they
// are made anew "by letters": each letter's own, and one of the font's own for a second glyph of a letter, or for none.
// So they are for a compact program written anew ("for a program"), which names its glyphs by them: all are listed there.
// Without its program a reader shows the letters in a font of its own ("for a reader"), so that each must have its name.
// A font that isn't carried, or that keeps its program, is asked for its glyphs by the names "as they were".
// Which base an encoding rests on, and whether it lists any name beside that, may have been chosen by the letters used: so it
// is Windows' wherever that says the same of the letters left, and lists only what the base doesn't say. Where none was
// stated a program that is carried may have one of its own, so that each code left must have been listed.
function encodingOf(one: LeftFont, how: "by letters" | "for a program" | "for a reader" | "as they were"): Called {
  const { g, font, codes, to, isRenumbered } = one;
  const was = g.get(font.dict.Encoding);
  const isStated = nameOf(was) !== null || g.dict(was) !== null;
  const own = namedIn(g, font.dict.Encoding);
  const names = new Map<number, string>();
  const listed: (readonly [number, string])[] = [];
  const met = new Map<string, number>();
  const isListed = how === "for a reader" || how === "for a program";
  const isAlone = isRenumbered || isListed;
  if (!isStated && !isListed) return { value: undefined, names };
  const stated = isAlone ? null : (nameOf(was) ?? g.name(g.dict(was)?.BaseEncoding));
  const canBeWindows = stated === MACINTOSH || (stated === null && !isAlone);
  const isAsWindows = (code: number): boolean => stated !== null && font.named(code) === placed(WINDOWS, code);
  const base = canBeWindows && codes.every((code) => own.has(code) || isAsWindows(code)) ? WINDOWS : stated;
  for (const code of codes) {
    const isBase = !own.has(code) && !isAlone;
    const letters = isBase ? font.named(code) : font.told(code).letters;
    const letter = letters === null ? null : nameOfLetter(letters);
    if (isBase) {
      if (letter !== null) names.set(code, letter);
      continue;
    }
    let n = how === "as they were" ? (own.get(code) ?? letter) : letter;
    const isOwn = how === "by letters" || how === "for a program";
    if (n === null && !isOwn) throw unproven("font_tells");
    if (isOwn) {
      const point = letters !== null && [...letters].length === 1 ? letters.codePointAt(0)! : 0;
      n ??= point > 0 && point < 0x10000 ? `uni${hex(point, 4).toUpperCase()}` : `g${to(code)}`;
      const times = (met.get(n) ?? 0) + 1;
      met.set(n, times);
      if (times > 1) n = `${n}.v${times}`;
    }
    names.set(code, n!);
    // The glyphs that a font draws itself are all listed, as every reader asks.
    const said = font.kind === "type3" || base === null ? null : placed(base, code);
    if (said === null || nameOfLetter(said) !== n) listed.push([to(code), n!]);
  }
  if (listed.length === 0) return { value: base === null ? undefined : name(base), names };
  listed.sort(([a], [b]) => a - b);
  const value = dict(
    copyOf({
      Type: name("Encoding"),
      ...(base === null ? {} : { BaseEncoding: name(base) }),
      Differences: list(listed.flatMap(([code, n]) => [code, name(n)])),
    }),
  );
  return { value, names };
}

// The widths from the first code still shown to the last: how far they went before would tell of a letter past those.
function widthsOf({ g, font: { dict: was }, codes, to }: LeftFont): Dict {
  const widths = g.array(was.Widths);
  if (!widths) return copyOf({});
  const first = g.number(was.FirstChar) ?? 0;
  // One that was stated nowhere is as wide as the font says of such.
  const missing = g.number(g.dict(was.FontDescriptor)?.MissingWidth) ?? 0;
  const now = new Map(codes.map((code) => [to(code), g.number(widths[code - first]) ?? missing] as const));
  const [from, last] = [Math.min(...now.keys()), Math.max(...now.keys())];
  return copyOf({
    FirstChar: from,
    LastChar: last,
    Widths: list(Array.from({ length: last - from + 1 }, (_, i) => now.get(from + i) ?? 0)),
  });
}

// ---- what describes a font ----

/** What a program without a word of its own for it is taken to reach, in thousandths of an em; no letter goes past it. */
const LINE = [800, -200] as const;
const WIDEST = [-1000, -1000, 3000, 2000] as const;
/** Whether a font's letters have serifs, lean, or are as written by hand, by its own name alone. What the file says of it
 *  may be reckoned from the letters used, as from how wide an "I" is beside a full stop, or from where a colon stands. */
export const hasSerifs = (base: string): boolean =>
  /times|georgia|garamond|cambria|palat|bookman|century(?!.?gothic)|schoolbook|baskerville|caslon|minion|nimbusrom|termes|pagella|charter|utopia|constantia|didot|bodoni/i.test(
    base,
  ) ||
  /^(?:cm(?:r|b|ti|sl|csc)|sf(?:rm|bx|ti|sl)|lmroman)/i.test(base) ||
  (/serif/i.test(base) && !/sans/i.test(base));
const isLeaning = (base: string): boolean =>
  /italic|oblique|slanted/i.test(base) || /It$/.test(base) || /^(?:cm(?:ti|sl|bxti|mi)|sf(?:ti|sl))/i.test(base);
const isByHand = (base: string): boolean => /script|brush|handwrit/i.test(base);

function descriptorOf(
  { font, codes, tag }: LeftFont,
  was: Entries,
  g: Graph,
  of: {
    readonly isOfLetters: boolean;
    readonly program?: { readonly key: "FontFile2" | "FontFile3"; readonly stream: Stream };
    readonly reach?: ReturnType<typeof reachIn>;
  },
): PdfValue {
  const widths = new Set(codes.map((code) => font.told(code).width));
  const isEven = codes.length > 1 && widths.size === 1;
  const [ascent, descent] = of.reach?.line ?? LINE;
  const base = ownName(g.name(was.FontName) ?? "");
  const isItalic = isLeaning(base);
  const looks = (hasSerifs(base) ? 2 : 0) | (isByHand(base) ? 8 : 0) | (isItalic ? 64 : 0);
  const made = {
    ...(base === "" ? {} : { FontName: name((of.program ? tag : "") + base) }),
    Flags: (isEven ? 1 : 0) | (of.isOfLetters ? 32 : 4) | looks,
    ItalicAngle: isItalic ? -12 : 0,
    FontBBox: list([...(of.reach?.box ?? WIDEST)]),
    Ascent: ascent,
    Descent: descent,
    CapHeight: 700,
    StemV: /bold|black|heavy/i.test(base) ? 140 : 80,
    ...(of.program ? { [of.program.key]: ref(g.add(of.program.stream)) } : {}),
  };
  return ref(g.add(dict(byTable(DESCRIPTOR, was, made))));
}

const trueType = async (cut: Uint8Array): Promise<{ key: "FontFile2"; stream: Stream }> => ({
  key: "FontFile2",
  stream: await compressed({ Length1: cut.length }, cut),
});

// ---- simple fonts ----

async function simpleOf(one: LeftFont): Promise<Record<string, PdfValue | undefined>> {
  const { g, font, tag } = one;
  const descriptor = g.dict(font.dict.FontDescriptor);
  const BaseFont = calledBy(font.dict.BaseFont, "");
  if (!isCarried(g, font.dict)) {
    const { value } = encodingOf(one, "as they were");
    const isOfLetters = value !== undefined || one.codes.every((code) => font.named(code) !== null);
    return {
      BaseFont,
      Encoding: value,
      FontDescriptor: descriptor ? descriptorOf(one, descriptor, g, { isOfLetters }) : undefined,
    };
  }
  const file = g.get(descriptor!.FontFile2);
  const program = isStream(file) ? await g.plain(file) : null;
  const parts = program ? readTrueType(program) : null;
  if (parts?.maps.length) {
    const called = encodingOf(one, "by letters");
    const { order, maps, isOfLetters } = mapsOf(one, parts, called);
    const cut = packGlyphs(parts, order, maps);
    const reach = reachIn(readTrueType(cut)!);
    const FontDescriptor = descriptorOf(one, descriptor!, g, { isOfLetters, program: await trueType(cut), reach });
    const made = { Subtype: name("TrueType"), BaseFont: calledBy(font.dict.BaseFont, tag) };
    return { ...made, Encoding: called.value, FontDescriptor };
  }
  // One of the oldest kind (Type 1) is written anew as a compact one. Of two programs readers don't all take the same.
  const [other, ...more] = PROGRAMS.map((k) => g.get(descriptor![k])).filter(isStream);
  const plain = other && more.length === 0 && parts === null ? await g.plain(other) : null;
  const glyphs = plain && (compactGlyphs(plain) ?? olderGlyphs(plain));
  if (glyphs) {
    const { value, names } = encodingOf(one, "for a program");
    const cut = packNamedGlyphs(glyphs, namedGlyphs(one, names), `${tag}${nameOf(BaseFont) ?? ""}`);
    if (cut) {
      const stream = await compressed({ Subtype: name("Type1C") }, cut);
      const of = { isOfLetters: true, program: { key: "FontFile3" as const, stream } };
      const made = { Subtype: name("Type1"), BaseFont: calledBy(font.dict.BaseFont, tag), Encoding: value };
      return { ...made, FontDescriptor: descriptorOf(one, descriptor!, g, of) };
    }
  }
  // A program that isn't understood would tell its letters by the names of its glyphs, and by more. Without it a reader
  // shows the letters in a font of its own, by their names.
  return {
    Subtype: name("Type1"),
    BaseFont,
    Encoding: encodingOf(one, "for a reader").value,
    FontDescriptor: descriptorOf(one, descriptor!, g, { isOfLetters: true }),
  };
}

/** What a program is asked for each code left by: the name that the font lists for it, or that its base has; or the
 *  code alone, where the font leaves it to the program. */
function namedGlyphs({ g, font, codes, to }: LeftFont, names: ReadonlyMap<number, string>): readonly NamedGlyph[] {
  const own = namedIn(g, font.dict.Encoding);
  const was = g.get(font.dict.Encoding);
  const base = nameOf(was) ?? g.name(g.dict(was)?.BaseEncoding);
  const byBase = (code: number): string | null => {
    if (base === null) return null;
    // One that isn't known here is named as no glyph is.
    if (base !== WINDOWS && base !== MACINTOSH) return (base === "StandardEncoding" && standardName(code)) || "";
    return nameOfLetter(font.named(code) ?? "") ?? "";
  };
  return codes.map((code) => ({
    ...{ from: code, called: own.get(code) ?? byBase(code), to: to(code), name: names.get(code)! },
    isBlank: font.told(code).letters?.trim() === "",
  }));
}

/** The places of letters in the older of a program's two maps, which is by the Macintosh's own encoding. */
const macintosh = new Map(
  Array.from({ length: 224 }, (_, i) => [decodeAs(Uint8Array.of(i + 32), "macintosh"), i + 32] as const),
);

// Which glyph of a simple font's program a code shows, as most programs look it up: by the letter's name where the font
// names it, and else by its code; and by the letter that its map gives, where neither leads anywhere.
function glyphIn(parts: TrueType, { g, font }: LeftFont, code: number): number | undefined {
  const mapOf = (is: (m: GlyphMap) => boolean): ReadonlyMap<number, number> => parts.maps.find(is)?.glyphs ?? new Map();
  const unicode = mapOf((m) => m.platform === 0 || (m.platform === 3 && m.encoding !== 0));
  const signs = mapOf((m) => m.platform === 3 && m.encoding === 0);
  const older = mapOf((m) => m.platform === 1);
  const letter = g.get(font.dict.Encoding) === null ? null : font.named(code);
  const told = oneOf(font.told(code).letters ?? "");
  const byName = (letters: string | null): number | undefined =>
    letters === null
      ? undefined
      : (unicode.get(letters.codePointAt(0) ?? -1) ?? older.get(macintosh.get(letters) ?? -1));
  return (
    byName(letter) ??
    signs.get(code) ??
    signs.get(0xf000 + code) ??
    older.get(code) ??
    unicode.get(code) ??
    byName(told)
  );
}

// A program's maps for the codes left, in one of two forms: by the letters, where each code has one of its own by the
// font's encoding, or else by the codes.
function mapsOf(
  one: LeftFont,
  parts: TrueType,
  { value, names }: Called,
): { readonly order: readonly number[]; readonly maps: readonly GlyphMap[]; readonly isOfLetters: boolean } {
  const { codes, to } = one;
  const shown = codes.flatMap((code) => {
    const glyph = glyphIn(parts, one, code);
    return glyph === undefined ? [] : [{ code, glyph }];
  });
  const pointOf = (code: number): number | null => {
    const n = names.get(code) ?? "";
    return n.includes(".") ? null : (letterOf(n)?.codePointAt(0) ?? null);
  };
  const isOfLetters = value !== undefined && codes.every((code) => (pointOf(code) ?? 0x10000) < 0x10000);
  const by = (place: (code: number) => number): ReadonlyMap<number, number> =>
    new Map(shown.map(({ code, glyph }) => [place(code), glyph]));
  const maps = isOfLetters
    ? [{ platform: 3, encoding: 1, glyphs: by((code) => pointOf(code)!) }]
    : [
        { platform: 1, encoding: 0, glyphs: by(to) },
        { platform: 3, encoding: 0, glyphs: by((code) => 0xf000 + to(code)) },
      ];
  return { order: shown.map(({ glyph }) => glyph), maps, isOfLetters };
}

// ---- fonts drawn by contents of their own ----

/** What each operator that names a resource names. */
const NAMES: Readonly<Record<string, string>> = {
  ...{ Do: "XObject", gs: "ExtGState", sh: "Shading" },
  ...{ cs: "ColorSpace", CS: "ColorSpace", scn: "Pattern", SCN: "Pattern" },
};

async function proceduresOf(one: LeftFont): Promise<Record<string, PdfValue | undefined>> {
  const { g, font, codes } = one;
  const was = font.dict;
  const procedures = g.dict(was.CharProcs) ?? {};
  const called = encodingOf(one, "by letters");
  const own = namedIn(g, was.Encoding);
  const shared = g.dict(was.Resources) ?? {};
  const resources = new Map<string, Dict>();
  const given = new Map<string, string>();
  const made = copyOf({});
  let box: number[] | null = null;
  let isStated = true;

  // The resource of a kind by a name that says nothing of how many others there were.
  const give = (kind: string, key: string): string | null => {
    const v = g.dict(shared[kind])?.[key];
    if (v === undefined) return null;
    const had = given.get(`${kind} ${key}`);
    if (had !== undefined) return had;
    const s = g.get(v);
    // A form without resources of its own is drawn by these.
    if (kind === "XObject" && isStream(s) && g.name(s.dict.Subtype) === "Form" && s.dict.Resources === undefined)
      throw unproven("font_tells");
    const to = `R${given.size + 1}`;
    given.set(`${kind} ${key}`, to);
    const of = resources.get(kind) ?? copyOf({});
    of[to] = v;
    resources.set(kind, of);
    return to;
  };
  // Of a font that a glyph shows text in it isn't known here what is left.
  for (const v of Object.values(procedures)) {
    const s = g.get(v);
    const plain = isStream(s) ? await g.plain(s) : null;
    if (plain) for (const { op } of operations(plain)) if (op === "Tf") throw unproven("font_tells");
  }
  for (const code of codes) {
    const letter = font.named(code);
    const before = own.get(code) ?? (letter === null ? null : nameOfLetter(letter));
    const v = before === null || !Object.hasOwn(procedures, before) ? undefined : procedures[before];
    const s = g.get(v);
    if (v === undefined || !isStream(s)) {
      if (font.told(code).letters?.trim() === "") continue;
      throw unproven("font_tells");
    }
    const plain = await g.plain(s);
    if (!plain) throw unproven("font_tells");
    const pieces: Uint8Array[] = [];
    let at = 0;
    let isFirst = true;
    for (const o of operations(plain)) {
      if (isFirst && o.op !== "") {
        isFirst = false;
        const stated = o.op === "d1" ? o.args.slice(2, 6).map((x) => g.number(x)) : [];
        const [x0, y0, x1, y1] = stated;
        if (x0 == null || y0 == null || x1 == null || y1 == null) isStated = false;
        else if (x0 !== x1 && y0 !== y1) {
          const b: number[] = box ?? [x0, y0, x0, y0];
          box = [Math.min(b[0]!, x0, x1), Math.min(b[1]!, y0, y1), Math.max(b[2]!, x0, x1), Math.max(b[3]!, y0, y1)];
        } else if (!isBlank(plain)) isStated = false;
      }
      if (s.dict.Resources !== undefined) continue;
      if (o.op === "BI") {
        const spaces = g.dict(shared.ColorSpace);
        if (o.args.some((x) => spaces?.[nameOf(x) ?? ""] !== undefined)) throw unproven("font_tells");
        continue;
      }
      const kind = NAMES[o.op];
      const n = nameOf(o.args.at(-1));
      const to = kind === undefined || n === null ? null : give(kind, n);
      if (to === null) continue;
      const args = [...o.args.slice(0, -1), name(to)].map((x) => valueText(x, () => null));
      pieces.push(plain.subarray(at, o.from), bytesOf(`${args.join(" ")} ${o.op}`));
      at = o.to;
    }
    const to = called.names.get(code) ?? before!;
    const again = pieces.length === 0 ? null : await compressed(s.dict, concat([...pieces, plain.subarray(at)]));
    made[to] = again ? ref(g.add(again)) : v;
    if (again) one.paints(refOf(made[to])!);
  }
  return {
    Encoding: called.value,
    CharProcs: dict(made),
    Resources: dict(copyOf(Object.fromEntries([...resources].map(([kind, of]) => [kind, dict(of)])))),
    FontBBox: list(isStated && box ? box : usualBox(g, was, isStated)),
  };
}

/** Whether a glyph that says how large it is draws nothing. */
function isBlank(glyph: Uint8Array): boolean {
  for (const { op } of operations(glyph)) if (op !== "" && op !== "d1") return false;
  return true;
}
/** What a font whose glyphs don't say how large they are is said to reach, in ems: a line's height and no more. */
const REACH = [-1, -0.3, 3, 1] as const;
function usualBox(g: Graph, was: Entries, areBlank: boolean): number[] {
  const stated = g.numbers(was.FontBBox);
  if (stated?.length === 4 && stated[1] === stated[3]) return [0, 0, 0, 0];
  const [a = 0.001, , , d = 0.001] = g.numbers(was.FontMatrix) ?? [];
  const [x, y] = [
    [REACH[0] / a, REACH[2] / a].sort((p, q) => p - q),
    [REACH[1] / d, REACH[3] / d].sort((p, q) => p - q),
  ] as [number[], number[]];
  const isWithin = (n: number, [least, most]: number[]): boolean => n >= least! && n <= most!;
  // A reader may leave out what a glyph draws past it.
  if (!areBlank && !stated?.every((n, i) => isWithin(n, i % 2 === 0 ? x : y))) throw unproven("font_tells");
  return [x[0]!, y[0]!, x[1]!, y[1]!].map(steady);
}

// ---- composite fonts ----

/** The collections of a language's letters, each with its latest supplement: a program may state the first that has the
 *  letters used. */
const LANGUAGES: Readonly<Record<string, number>> = {
  ...{ Japan1: 7, Japan2: 0, GB1: 5, CNS1: 7, Korea1: 2, KR: 9, Manga1: 0 },
};
/** The language's collection that a composite font's codes are of, or null. */
function languageOf(g: Graph, d: Entries): string | null {
  const ordering = g.get(g.dict(describedBy(g, d).inner?.CIDSystemInfo)?.Ordering);
  const said = ordering !== null && typeof ordering === "object" && ordering.t === "str" ? latin1(ordering.raw) : "";
  return Object.keys(LANGUAGES).find((one) => said.startsWith(one)) ?? null;
}
/** Whether a composite font's codes are those of a language's own collection of letters. */
export const isOfLanguage = (g: Graph, d: Entries): boolean => languageOf(g, d) !== null;

/** Whether a map of codes of the file's own writes its letters from top to bottom. */
const isUpright = (said: string, { dict: d }: Stream, g: Graph): boolean =>
  g.number(d.WMode) === 1 || /\/WMode\s+1\b/.test(said);

async function compositeOf(one: LeftFont): Promise<Record<string, PdfValue | undefined>> {
  const { g, font, codes, to, cid, size, tag } = one;
  const was = font.dict;
  const described = describedBy(g, was);
  const [inner, descriptor] = [described.inner ?? {}, described.descriptor];
  const ordering = languageOf(g, was) ?? "Identity";
  const supplement = LANGUAGES[ordering] ?? 0;
  const said = (words: string): PdfValue => text(bytesOf(words));
  const CIDSystemInfo = dict(copyOf({ Registry: said("Adobe"), Ordering: said(ordering), Supplement: supplement }));
  let Encoding = was.Encoding;
  let isDown = /-V$/.test(g.name(Encoding) ?? "");
  const own = g.get(Encoding);
  if (isStream(own)) {
    const plain = await g.plain(own);
    const maps = plain ? latin1(plain) : "usecmap";
    // What another map says that it rests on isn't read here.
    if (own.dict.UseCMap !== undefined || /\busecmap\b/.test(maps)) throw unproven("font_tells");
    isDown = isUpright(maps, own, g);
    const lines = [...codes].sort((a, b) => to(a) - to(b)).map((c) => `<${hex(to(c), 2 * size(c))}> ${cid(c)}`);
    const head = `/CMapName /Codes def\n/CMapType 1 def\n/WMode ${isDown ? 1 : 0} def`;
    const spaces = spacesOf(codes.map((code) => [to(code), size(code)] as const));
    const says = byTable(CODES, own.dict, { CMapName: name("Codes"), CIDSystemInfo, WMode: isDown ? 1 : 0 });
    Encoding = ref(await g.addStream(says, mapText(head, spaces, "cidchar", lines)));
  }
  // How high each letter is, in lines from top to bottom, by its code; and how high most are.
  const usual = g.numbers(inner.DW2) ?? [880, -1000];
  if (isDown && (inner.W2 !== undefined || usual[0] !== 880 || usual[1] !== -1000)) throw unproven("font_tells");

  // By the codes of its collection as they are now, those they were, in the order of their letters.
  const kept = new Map(
    codes.map((code) => {
      const { width } = font.told(code);
      // One whose width isn't known here, as where a map of every reader's leads to it, would stand on the next.
      if (width === null) throw unproven("font_tells");
      return [cid(code), { from: font.cid(code), width }] as const;
    }),
  );
  const W = list([...kept].sort(([a], [b]) => a - b).flatMap(([c, { width }]) => [c, list([steady(width * 1000)])]));
  const files = PROGRAMS.filter((k) => descriptor !== null && k in descriptor);
  const named = files.length > 0 ? tag : "";
  const made: Record<string, PdfValue | undefined> = { W, CIDSystemInfo, BaseFont: calledBy(inner.BaseFont, named) };
  if (descriptor && files.length > 0) {
    const file = g.get(descriptor[files[0]!]);
    const program = isStream(file) ? await g.plain(file) : null;
    if (!program) throw unproven("font_tells");
    const parts = readTrueType(program);
    if (parts) {
      const map = g.get(inner.CIDToGIDMap);
      const mapped = isStream(map) ? await g.plain(map) : null;
      const glyphs = [...kept].map(([to, { from }]) => {
        const glyph = mapped ? (mapped[2 * from] ?? 0) * 256 + (mapped[2 * from + 1] ?? 0) : from;
        return [to, glyph] as const;
      });
      const cut = packGlyphs(
        parts,
        glyphs.map(([, glyph]) => glyph),
        [],
      );
      const placed = [...new Set([0, ...glyphs.map(([, glyph]) => glyph)])];
      // As long as its last code asks.
      const by = new Uint8Array(2 * Math.max(0, ...kept.keys()) + 2);
      for (const [to, glyph] of glyphs) {
        const at = placed.indexOf(glyph);
        by.set([at >> 8, at & 255], 2 * to);
      }
      made.Subtype = name("CIDFontType2");
      made.CIDToGIDMap = ref(await g.addStream(copyOf({}), by));
      const of = { isOfLetters: false, program: await trueType(cut), reach: reachIn(readTrueType(cut)!) };
      made.FontDescriptor = descriptorOf(one, descriptor, g, of);
    } else {
      const left = [...kept].map(([to, { from }]) => ({ from, to }));
      const cut = isStream(g.get(inner.CIDToGIDMap))
        ? null
        : packCompactGlyphs(program, left, { ordering, supplement, base: nameOf(made.BaseFont) ?? tag });
      if (!cut) throw unproven("font_tells");
      made.Subtype = name("CIDFontType0");
      const stream = await compressed({ Subtype: name("CIDFontType0C") }, cut);
      const of = { isOfLetters: false, program: { key: "FontFile3" as const, stream } };
      made.FontDescriptor = descriptorOf(one, descriptor, g, of);
    }
  } else if (descriptor) made.FontDescriptor = descriptorOf(one, descriptor, g, { isOfLetters: false });
  const DescendantFonts = list([ref(g.add(dict(byTable(DESCENDANT, inner, made))))]);
  return { BaseFont: calledBy(was.BaseFont, named), Encoding, DescendantFonts };
}
