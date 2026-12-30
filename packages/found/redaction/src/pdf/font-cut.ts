// What a font carried in the file would still tell of the letters removed: its map to letters, its widths, its named
// glyphs and its program are cut down to the codes the copy still shows. A program that holds only the letters its file
// used is often named so, by six letters and a plus, but need not be; so every one is cut.

import type { PdfValue } from "@civicsmith/found-formats-pdf";
import { bytesOf, decodeAs, latin1 } from "../platform.ts";
import { Refused, unproven } from "../refusal.ts";
import type { LeftOuts } from "../words.ts";
import { nameOfLetter, oneOf } from "./carried.ts";
import type { FontUse } from "./content.ts";
import {
  emptyGlyphs,
  type GlyphMap,
  namesInCompact,
  packCompactGlyphs,
  packGlyphs,
  readTrueType,
  type TrueType,
} from "./font-file.ts";
import type { Code, CodeMap, Font } from "./fonts.ts";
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
  ref,
  refOf,
  text,
} from "./graph.ts";
import { areInOrder, byLetters, numbered, type Recoded } from "./recode.ts";

/** A font with the codes shown before, in the order in which each first came, and what it says of each; those shown
 *  after, by their letters; and by which code the copy shows each of these. */
interface Cut {
  readonly font: Font;
  readonly before: ReadonlyMap<number, Pick<Code, "width" | "letters"> & { readonly bytes: number }>;
  readonly after: ReadonlySet<number>;
  readonly to: (code: number) => number;
  readonly isRenumbered: boolean;
  /** Whether the glyphs of its program stand in the order in which each first came, so that they are put in another. */
  readonly isPacked: boolean;
}

/** Whether what a font's codes are says nothing of when they came: they are its letters' own, by an encoding everybody
 *  knows. */
function areLetters(g: Graph, font: Font, codes: Iterable<number>): boolean {
  const { dict: d, kind } = font;
  if (kind === "composite") return isOfLanguage(g, font);
  const encoding = g.dict(d.Encoding);
  if (nameOf(g.get(d.Encoding)) === null && g.get(encoding?.BaseEncoding) === null) return false;
  const named = namedIn(g, encoding);
  return ![...codes].some((code) => named.has(code));
}
/** The codes that an encoding names a glyph for by itself, and not by its base. */
function namedIn(g: Graph, encoding: Readonly<Record<string, PdfValue>> | null): ReadonlySet<number> {
  const named = new Set<number>();
  let at = 0;
  for (const x of g.array(encoding?.Differences) ?? []) {
    const v = g.get(x);
    if (typeof v === "number") at = v;
    else named.add(at++);
  }
  return named;
}

/** What a font that was cut still shows: the letters that a code of it stands for alone, and its codes. */
export interface Left {
  readonly letters: ReadonlySet<string>;
  readonly codes: ReadonlySet<number>;
}

/** Cuts down every font that a letter was taken out in, also where it shows as many as it did: one left whole there would
 *  say that each letter that went stands elsewhere too; `recoded` is told of those whose codes are others now. Answers
 *  the fonts that show none (`gone`), to be left out whole, and those cut, each with what is left of it, or null where
 *  it hangs on a program's own way whether it finds a letter there, since the codes or the glyphs are numbered anew.
 *  `named` are the fonts of words taken out that nothing in the file draws, so that their codes aren't known. */
export async function cutFonts(
  g: Graph,
  fonts: ReadonlyMap<number | string, FontUse>,
  leftOut: LeftOuts,
  recoded: Map<number, NonNullable<ReturnType<Recoded["get"]>>>,
  named: ReadonlySet<number>,
): Promise<{ readonly gone: ReadonlySet<number>; readonly cut: ReadonlyMap<number, Left | null> }> {
  const gone = new Set<number>();
  const cut = new Map<number, Left | null>();
  const { shared, beside } = await alsoCut(g, fonts, named);
  for (const [key, held] of fonts) {
    if (!held.isCut) continue;
    const font = await held.font();
    const before = new Map([...held.before].map(([code, bytes]) => [code, { ...font.told(code), bytes }]));
    const { dict: d, kind } = font;
    const descriptor = g.dict(
      kind === "composite" ? g.dict(g.array(d.DescendantFonts)?.[0])?.FontDescriptor : d.FontDescriptor,
    );
    const carried = descriptor !== null && ["FontFile", "FontFile2", "FontFile3"].some((k) => k in descriptor);
    // One that says nothing of its letters is any reader's.
    if (!carried && kind !== "type3" && !["ToUnicode", "Widths", "DescendantFonts"].some((k) => k in d)) continue;
    const codes = [...before.keys()];
    const isByOrder = (carried || kind === "type3") && areInOrder(codes) && !areLetters(g, font, codes);
    const isPacked = isByOrder || (await areGlyphsInOrder(g, font, before, descriptor));
    // One that loses no letter and can't be cut stays whole, and refuses no copy, unless it has another's program.
    const isWhole = !shared.has(held) && held.after.size === held.before.size && !isPacked;
    if (isWhole && typeof key !== "number") continue;
    if (held.after.size === 0) {
      // One written where it is used is left out there (`Walk.isGone`).
      if (typeof key === "number") gone.add(key);
      continue;
    }
    // A font written where it is used, and not as an object of its own, is in no one place to be cut down.
    if (typeof key !== "number") throw unproven("font_tells");
    const [size = 1, ...others] = new Set([...before.values()].map(({ bytes }) => bytes));
    // Where its codes are written in a way of the file's own they can't be given others.
    if (isByOrder && (others.length > 0 || (kind === "composite" && nameOf(g.get(d.Encoding)) !== "Identity-H")))
      throw unproven("font_tells");
    const after = byLetters(held.after, (code) => before.get(code)!);
    const to = isByOrder ? numbered(after, kind, (code) => before.get(code)!) : null;
    if (to) recoded.set(key, { to, bytes: size });
    const use: Cut = {
      ...{ font, before, after: new Set(after), isPacked, isRenumbered: to !== null },
      to: (code) => to?.get(code) ?? code,
    };
    const made = copyOf(d);
    if (d.ToUnicode) made.ToUnicode = ref(await g.addStream(copyOf({}), lettersMap(use)));
    try {
      if (kind === "composite") await cutComposite(g, use, made, descriptor, leftOut);
      else if (kind === "type3") cutProcedures(g, use, made);
      else await cutSimple(g, use, made, descriptor, leftOut);
    } catch (e) {
      if (isWhole && e instanceof Refused && e.refusal.detail === "font_tells") continue;
      throw e;
    }
    g.objects.set(key, dict(tagged(g, made, tagOf(cut.size))));
    const isAnew = to !== null || (kind === "composite" && isPacked);
    cut.set(key, isAnew ? null : leftOf(use));
  }
  for (const [key, held] of beside) {
    if (typeof key !== "number") throw unproven("font_tells");
    if (held.after.size === 0) {
      gone.add(key);
      continue;
    }
    const font = await held.font();
    const before = new Map([...held.before].map(([code, bytes]) => [code, { ...font.told(code), bytes }]));
    const use: Cut = { font, before, after: held.after, to: (code) => code, isPacked: false, isRenumbered: false };
    const made = copyOf(font.dict);
    cutEncoding(g, use, made);
    cutWidths(g, use, made);
    g.objects.set(key, dict(made));
    cut.set(key, leftOf(use));
  }
  return { gone, cut };
}

function leftOf({ before, after }: Cut): Left {
  const alone = [...after].flatMap((code) => {
    const letters = [...(before.get(code)?.letters ?? "")];
    return letters.length === 1 ? letters : [];
  });
  return { letters: new Set(alone), codes: after };
}

const TAG = /^[A-Z]{6}\+/;
/** The six letters that part a font's name from others of the same, by their number. */
const tagOf = (n: number): string =>
  `${[5, 4, 3, 2, 1, 0].map((i) => String.fromCharCode(65 + (Math.floor(n / 26 ** i) % 26))).join("")}+`;
/** A font, or a part of one, whose name has another tag where it had one: some programs reckon it from the letters that
 *  the font had, so that whoever guesses at those that went could try them by it. */
function tagged(g: Graph, d: Readonly<Dict>, tag: string): Dict {
  const made = copyOf(d);
  for (const k of ["BaseFont", "FontName"]) {
    const was = g.name(made[k]);
    if (was !== null && TAG.test(was)) made[k] = name(was.replace(TAG, tag));
  }
  const [descriptor, inner] = [g.dict(made.FontDescriptor), g.dict(g.array(made.DescendantFonts)?.[0])];
  if (descriptor) made.FontDescriptor = ref(g.add(dict(tagged(g, descriptor, tag))));
  if (inner) made.DescendantFonts = list([ref(g.add(dict(tagged(g, inner, tag))))]);
  return made;
}

/** Counts as cut every font that shares its program, its map or its glyphs with one that is, whole or by others between
 *  them, and the shown ones of `named`: by them the letters that went would still be told. Answers those, and the others
 *  that share with one that is cut only the list of its letters' names or widths (`beside`), as every font does that some
 *  programs write: they keep all but what that says of letters that aren't theirs. */
async function alsoCut(
  g: Graph,
  fonts: ReadonlyMap<number | string, FontUse>,
  named: ReadonlySet<number>,
): Promise<{ readonly shared: ReadonlySet<FontUse>; readonly beside: ReadonlyMap<number | string, FontUse> }> {
  const shared = new Set<FontUse>();
  const beside = new Map<number | string, FontUse>();
  for (const n of named) {
    const use = fonts.get(n);
    if (!use) continue;
    use.isCut = true;
    shared.add(use);
  }
  const queue = [...fonts.values()].filter((use) => use.isCut);
  if (queue.length === 0) return { shared, beside };
  const parts = new Map<FontUse, readonly number[]>();
  const lists = new Map<FontUse, readonly number[]>();
  const by = new Map<number, FontUse[]>();
  for (const [key, use] of fonts) {
    const d = typeof key === "number" ? (g.dict(ref(key)) ?? {}) : (await use.font()).dict;
    const below = g.array(d.DescendantFonts)?.[0];
    const inner = g.dict(below);
    const descriptor = g.dict((inner ?? d).FontDescriptor);
    const files = [descriptor?.FontFile, descriptor?.FontFile2, descriptor?.FontFile3];
    const codes = isStream(g.get(d.Encoding)) ? d.Encoding : undefined;
    const own = [d.ToUnicode, d.CharProcs, codes, below, inner?.W, inner?.W2, inner?.CIDToGIDMap, ...files];
    const numbers = own.flatMap((v) => refOf(v) ?? []);
    parts.set(use, numbers);
    lists.set(
      use,
      [d.Encoding, d.Widths].flatMap((v) => refOf(v) ?? []),
    );
    for (const n of numbers) {
      const uses = by.get(n);
      if (uses) uses.push(use);
      else by.set(n, [use]);
    }
  }
  for (let one = queue.pop(); one !== undefined; one = queue.pop())
    for (const n of parts.get(one)!) {
      for (const use of by.get(n) ?? []) {
        if (use.isCut) continue;
        use.isCut = true;
        shared.add(use);
        queue.push(use);
      }
      by.delete(n);
    }
  const told = new Set([...lists].flatMap(([use, numbers]) => (use.isCut ? numbers : [])));
  for (const [key, use] of fonts) if (!use.isCut && lists.get(use)!.some((n) => told.has(n))) beside.set(key, use);
  return { shared, beside };
}

/** Whether a composite font's codes are those of a language's own collection of letters. */
function isOfLanguage(g: Graph, { dict: d }: Font): boolean {
  const ordering = g.get(g.dict(g.dict(g.array(d.DescendantFonts)?.[0])?.CIDSystemInfo)?.Ordering);
  const said = ordering !== null && typeof ordering === "object" && ordering.t === "str" ? latin1(ordering.raw) : "";
  return /^(?:Japan|GB|CNS|Korea|KR|Manga)/.test(said);
}

/** Whether the glyphs of a font's program stand in the order in which its letters first came, whatever their codes. */
async function areGlyphsInOrder(
  g: Graph,
  font: Font,
  before: Cut["before"],
  descriptor: Readonly<Record<string, PdfValue>> | null,
): Promise<boolean> {
  const compact = g.get(descriptor?.FontFile3);
  if (font.kind === "simple" && isStream(compact)) {
    // Its glyphs are numbered by their names: a program that puts them in no order of those took them as they came.
    const names = namesInCompact((await g.plain(compact)) ?? new Uint8Array(0));
    return names.length > 0 && !areInOrder(names);
  }
  const file = g.get(descriptor?.FontFile2);
  const program = isStream(file) ? await g.plain(file) : null;
  const parts = program ? readTrueType(program) : null;
  if (!parts) return false;
  if (font.kind === "composite") {
    const glyph = await glyphBy(g, g.dict(g.array(font.dict.DescendantFonts)?.[0]) ?? {});
    return areInOrder([...before.keys()].map((code) => glyph(font.cid(code))));
  }
  return areInOrder(
    [...before].flatMap(([code, { letters }]) => {
      const codes = [code, 0xf000 + code, letters?.codePointAt(0) ?? code];
      return parts.maps.flatMap((m) => codes.flatMap((c) => m.glyphs.get(c) ?? [])).slice(0, 1);
    }),
  );
}
/** Which glyph of its program a code of a composite font's collection shows. */
async function glyphBy(g: Graph, inner: Readonly<Record<string, PdfValue>>): Promise<(cid: number) => number> {
  const map = g.get(inner.CIDToGIDMap);
  const mapped = isStream(map) ? await g.plain(map) : null;
  return (cid) => (mapped ? (mapped[2 * cid] ?? 0) * 256 + (mapped[2 * cid + 1] ?? 0) : cid);
}

const hex = (n: number, digits: number): string => n.toString(16).padStart(digits, "0");

// A map from the codes still shown to their letters, its codes written as the font's own map wrote them: a reader may
// tell from that how many bytes a code of the page takes.
function lettersMap(use: Cut): Uint8Array {
  const was = use.font.toUnicode;
  const lines: string[] = [];
  for (const code of [...use.after].sort((a, b) => use.to(a) - use.to(b))) {
    const { letters, bytes } = use.before.get(code)!;
    if (letters === null || (was && was.texts.get(code) === undefined && !was.runs.length)) continue;
    const to = [...Array(letters.length).keys()].map((i) => hex(letters.charCodeAt(i), 4)).join("");
    lines.push(`<${hex(use.to(code), 2 * Math.max(bytes, was?.written ?? 1))}> <${to}>`);
  }
  const sizes = [...new Set((was?.spaces ?? []).map((r) => r.size))];
  const spaces = use.isRenumbered
    ? sizes.map((size) => `<${"00".repeat(size)}> <${"ff".repeat(size)}>`)
    : spacesOf(was?.spaces ?? []);
  return mapText("/CMapName /Letters def\n/CMapType 2 def", spaces, "bfchar", lines);
}
const spacesOf = (spaces: CodeMap["spaces"]): string[] =>
  spaces.map((r) => `<${hex(r.from, 2 * r.size)}> <${hex(r.to, 2 * r.size)}>`);
function mapText(
  head: string,
  spaces: readonly string[],
  kind: "bfchar" | "cidchar",
  lines: readonly string[],
): Uint8Array {
  const blocks: string[] = [];
  for (let i = 0; i < lines.length; i += 100) {
    const some = lines.slice(i, i + 100);
    blocks.push(`${some.length} begin${kind}\n${some.join("\n")}\nend${kind}`);
  }
  return bytesOf(
    `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n${head}\n${spaces.length} begincodespacerange\n${spaces.join("\n")}\nendcodespacerange\n${blocks.join("\n")}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n`,
  );
}

// A map of the file's own from the codes to the glyphs of its collection, with those of the codes still shown alone.
async function cutCodes(g: Graph, use: Cut, made: Dict): Promise<void> {
  const own = g.get(made.Encoding);
  if (!isStream(own)) return;
  const plain = await g.plain(own);
  const said = plain ? latin1(plain) : "usecmap";
  // What another map says that it rests on isn't read here.
  if (own.dict.UseCMap !== undefined || /\busecmap\b/.test(said)) throw unproven("font_tells");
  const mode = g.number(own.dict.WMode) === 1 || /\/WMode\s+1\b/.test(said) ? 1 : 0;
  const lines = [...use.after]
    .sort((a, b) => a - b)
    .map((code) => `<${hex(code, 2 * use.before.get(code)!.bytes)}> ${use.font.cid(code)}`);
  const d = { ...own.dict, CMapName: name("Codes"), WMode: mode };
  const head = `/CMapName /Codes def\n/CMapType 1 def\n/WMode ${mode} def`;
  made.Encoding = ref(
    await g.addStream(copyOf(d), mapText(head, spacesOf(use.font.encoding?.spaces ?? []), "cidchar", lines)),
  );
}

async function cutComposite(
  g: Graph,
  use: Cut,
  made: Dict,
  descriptor: Readonly<Record<string, PdfValue>> | null,
  leftOut: LeftOuts,
): Promise<void> {
  await cutCodes(g, use, made);
  const inner = copyOf(g.dict(g.array(made.DescendantFonts)?.[0]) ?? {});
  // How high each letter is, in lines from top to bottom, by its code.
  if (inner.W2 !== undefined && !/-H$/.test(g.name(made.Encoding) ?? "")) throw unproven("font_tells");
  delete inner.W2;
  // By the codes of its collection as they were, in the order of their letters, the codes they are now.
  const kept = new Map(
    [...use.after].map((code) => {
      const cid = use.font.cid(code);
      return [cid, { to: use.isRenumbered ? use.to(code) : cid, width: use.before.get(code)!.width }] as const;
    }),
  );
  inner.W = list([...kept.values()].sort((a, b) => a.to - b.to).flatMap((c) => [c.to, list([(c.width ?? 0) * 1000])]));
  const files = descriptor && (["FontFile2", "FontFile3", "FontFile"] as const).filter((k) => k in descriptor);
  if (descriptor && files?.length) {
    const next = copyOf(descriptor);
    delete next.CIDSet;
    const file = g.get(descriptor[files[0]!]);
    const program = isStream(file) ? await g.plain(file) : null;
    if (!program) throw unproven("font_tells");
    const glyph = await glyphBy(g, inner);
    const parts = readTrueType(program);
    const glyphs = [...kept.keys()].map(glyph);
    const isPacked = parts !== null && use.isPacked;
    // In a collection of a language's own a code is a letter, so the program's list of its codes would name them.
    const cut = parts
      ? isPacked
        ? packGlyphs(parts, glyphs, [])
        : emptyGlyphs(parts, new Set(glyphs))
      : !isOfLanguage(g, use.font)
        ? packCompactGlyphs(program, new Map([...kept].map(([cid, { to }]) => [cid, to])))
        : null;
    if (!cut || !isStream(file)) throw unproven("font_tells");
    const { Length1: _1, Length2: _2, Length3: _3, ...rest } = file.dict;
    next[files[0]!] = ref(g.add(await compressed(parts ? { ...rest, Length1: cut.length } : rest, cut)));
    leftOut.add("fonts");
    if (isPacked || isStream(g.get(inner.CIDToGIDMap))) {
      // As long as its last code asks, or its length would tell of one that went.
      const left = new Uint8Array(2 * Math.max(0, ...[...kept.values()].map(({ to }) => to)) + 2);
      const packed = [0, ...new Set(glyphs.filter((one) => one !== 0))];
      for (const [cid, { to }] of kept) {
        const one = isPacked ? packed.indexOf(glyph(cid)) : glyph(cid);
        left.set([one >> 8, one & 255], 2 * to);
      }
      inner.CIDToGIDMap = ref(await g.addStream(copyOf({}), left));
    }
    inner.FontDescriptor = ref(g.add(dict(next)));
  }
  made.DescendantFonts = list([ref(g.add(dict(inner)))]);
}

// The glyphs of a font drawn by contents of its own, by the names its encoding gives them.
function cutProcedures(g: Graph, use: Cut, made: Dict): void {
  const procedures = Object.entries(g.dict(made.CharProcs) ?? {});
  // A letter whose glyph the encoding's base alone names would lose it.
  const encoding = g.dict(made.Encoding);
  const hasBase = nameOf(g.get(made.Encoding)) !== null || g.get(encoding?.BaseEncoding) !== null;
  const own = namedIn(g, encoding);
  if (hasBase && [...use.after].some((code) => !own.has(code) && use.before.get(code)!.letters?.trim() !== ""))
    throw unproven("font_tells");
  // They may be numbered too as each first came.
  const names = cutEncoding(g, use, made, use.isRenumbered);
  made.CharProcs = dict(
    copyOf(Object.fromEntries(procedures.flatMap(([k, v]) => [...(names.get(k) ?? [])].map((to) => [to, v] as const)))),
  );
  cutWidths(g, use, made);
}

// Takes the names of codes no longer shown out of an encoding; answers the names left, each with those it has now, which
// are others where `isNamedAnew`.
function cutEncoding(g: Graph, use: Cut, made: Dict, isNamedAnew = false): ReadonlyMap<string, ReadonlySet<string>> {
  const encoding = g.dict(made.Encoding);
  const names = new Map<string, Set<string>>();
  if (!encoding) return names;
  const left: [number, string][] = [];
  let at = 0;
  for (const x of g.array(encoding.Differences) ?? []) {
    const v = g.get(x);
    if (typeof v === "number") at = v;
    else {
      const n = g.name(x) ?? "";
      if (use.after.has(at)) {
        const to = isNamedAnew ? `g${use.to(at)}` : n;
        left.push([use.to(at), to]);
        names.set(n, (names.get(n) ?? new Set()).add(to));
      }
      at++;
    }
  }
  // A letter that the encoding's base told by its code alone has another code now, and so is named.
  const told = new Set(left.map(([code]) => code));
  if (use.isRenumbered && !isNamedAnew)
    for (const code of use.after) {
      const { letters } = use.before.get(code)!;
      if (told.has(use.to(code)) || letters === null) continue;
      const n = nameOfLetter(letters);
      if (n === null) throw unproven("font_tells");
      left.push([use.to(code), n]);
    }
  left.sort(([a], [b]) => a - b);
  made.Encoding = dict(copyOf({ ...encoding, Differences: list(left.flatMap(([code, n]) => [code, name(n)])) }));
  return names;
}

// The widths from the first code still shown to the last: how far they went before would tell of a letter past those.
function cutWidths(g: Graph, use: Cut, made: Dict): void {
  const first = g.number(made.FirstChar) ?? 0;
  const widths = g.array(made.Widths);
  if (!widths) return;
  const now = new Map([...use.after].map((code) => [use.to(code), widths[code - first] ?? null] as const));
  const [from, to] = [Math.min(...now.keys()), Math.max(...now.keys())];
  made.FirstChar = from;
  made.LastChar = to;
  // One that was stated nowhere stays so, as every reader has it by the font's own word.
  made.Widths = list(
    Array.from({ length: to - from + 1 }, (_, i) => {
      const w = now.get(from + i);
      return w === null ? (g.number(g.dict(made.FontDescriptor)?.MissingWidth) ?? 0) : (w ?? 0);
    }),
  );
}

/** The places of letters in the older of a program's two maps, which is by the Macintosh's own encoding. */
const macintosh = new Map(
  Array.from({ length: 224 }, (_, i) => [decodeAs(Uint8Array.of(i + 32), "macintosh"), i + 32] as const),
);

/** Where a program's map has these letters, as a reader looks one up that the font names; undefined where it is read by
 *  the font's codes alone. */
function placeIn(m: GlyphMap, letters: string | null): number | undefined {
  const one = letters === null ? null : oneOf(letters);
  if (one === null) return undefined;
  if (m.platform === 1) return macintosh.get(one);
  return m.platform === 0 || m.encoding !== 0 ? one.codePointAt(0) : undefined;
}

/** By each code shown before, the place in one of a program's maps where a reader finds its letter: by its name, where the
 *  font names it and the map has it, and else by the code; null for one that another of the maps has by its name. */
type Homes = ReadonlyMap<number, number | null>;
function homesIn(use: Cut, maps: readonly GlyphMap[], m: GlyphMap, isNamed: boolean): Homes {
  const named = (one: GlyphMap, letters: string | null): number | null => {
    const place = isNamed ? placeIn(one, letters) : undefined;
    return place !== undefined && one.glyphs.has(place) ? place : null;
  };
  return new Map(
    [...use.before].map(([code, { letters }]) => {
      const isElsewhere = maps.some((one) => named(one, letters) !== null);
      return [code, named(m, letters) ?? (isElsewhere ? null : code)];
    }),
  );
}
/** Whether a map's place is where a reader finds the letters of another code, and not this one's: what stands there may
 *  be a letter that went, and the copy's program would still tell of it. */
const isAnothers = (use: Cut, homes: Homes, place: number, code: number): boolean =>
  place !== homes.get(code) &&
  [...homes].some(
    ([other, home]) =>
      home !== null &&
      (home === place || home + 0xf000 === place) &&
      use.before.get(other)!.letters !== use.before.get(code)!.letters,
  );

// The maps of a simple font's program by the codes its letters have now, and the glyphs they lead to, by their letters.
// A font that names its letters is read by these names, and by its codes where a map has none of them; any other by its
// codes, as they are or past 0xf000.
function mapsBy(
  use: Cut,
  parts: TrueType,
  isNamed: boolean,
): { readonly glyphs: readonly number[]; readonly maps: readonly GlyphMap[] } {
  const glyphs: number[] = [];
  const maps = parts.maps.map((m) => {
    const now = new Map<number, number>();
    const homes = homesIn(use, parts.maps, m, isNamed);
    const put = (at: number, glyph: number | undefined): void => {
      if (glyph !== undefined && !now.has(at)) now.set(at, glyph);
    };
    const places = [...use.after].map((code) => {
      const place = placeIn(m, use.before.get(code)!.letters);
      const isIts = place !== undefined && !isAnothers(use, homes, place, code);
      return { code, place, glyph: isIts ? m.glyphs.get(place) : undefined };
    });
    const byName = (): void => {
      for (const { place, glyph } of places) if (place !== undefined) put(place, glyph);
    };
    // Where a letter's place is another's code, what is read first is right.
    if (isNamed) byName();
    for (const { code, place, glyph } of places) {
      if (isNamed && glyph !== undefined) continue;
      for (const past of [0, 0xf000]) {
        const own = isAnothers(use, homes, past + code, code) ? undefined : m.glyphs.get(past + code);
        put(past + use.to(code), own);
        // A letter that only its code told may be named now.
        if (isNamed && use.isRenumbered && place !== undefined) put(place, own);
      }
    }
    if (!isNamed) byName();
    glyphs.push(...now.values());
    return { ...m, glyphs: now };
  });
  return { glyphs, maps };
}

async function cutSimple(
  g: Graph,
  use: Cut,
  made: Dict,
  descriptor: Readonly<Record<string, PdfValue>> | null,
  leftOut: LeftOuts,
): Promise<void> {
  cutEncoding(g, use, made);
  cutWidths(g, use, made);
  if (!descriptor) return;
  const next = copyOf(descriptor);
  delete next.CharSet;
  made.FontDescriptor = ref(g.add(dict(next)));
  if (!["FontFile", "FontFile2", "FontFile3"].some((k) => k in descriptor)) return;
  leftOut.add("fonts");
  const file = g.get(descriptor.FontFile2);
  const program = isStream(file) ? await g.plain(file) : null;
  const parts = program ? readTrueType(program) : null;
  if (parts?.maps.length && isStream(file)) {
    const isNamed = g.get(use.font.dict.Encoding) !== null;
    if (use.isPacked) {
      const { glyphs, maps } = mapsBy(use, parts, isNamed);
      const packed = packGlyphs(parts, glyphs, maps);
      next.FontFile2 = ref(g.add(await compressed({ ...file.dict, Length1: packed.length }, packed)));
      return;
    }
    const kept = new Set<number>();
    for (const m of parts.maps) {
      const homes = homesIn(use, parts.maps, m, isNamed);
      for (const code of use.after) {
        const { letters } = use.before.get(code)!;
        for (const c of [code, 0xf000 + code, oneOf(letters ?? "")?.codePointAt(0), placeIn(m, letters)]) {
          const glyph = c === undefined || isAnothers(use, homes, c, code) ? undefined : m.glyphs.get(c);
          if (glyph !== undefined) kept.add(glyph);
        }
      }
    }
    const cut = emptyGlyphs(parts, kept);
    next.FontFile2 = ref(g.add(await compressed({ ...file.dict, Length1: cut.length }, cut)));
    return;
  }
  // The glyphs of the older programs are named by their letters, all through the program. Without it a reader shows the
  // letters in a font of its own, by their names.
  const named = [...use.after]
    .sort((a, b) => use.to(a) - use.to(b))
    .map((code) => {
      const letters = use.before.get(code)!.letters;
      const n = letters === null ? null : nameOfLetter(letters);
      if (n === null) throw unproven("font_tells");
      return [use.to(code), name(n)] as const;
    });
  for (const k of ["FontFile", "FontFile2", "FontFile3"]) delete next[k];
  next.Flags = ((g.number(next.Flags) ?? 0) & ~4) | 32;
  made.Encoding = dict(copyOf({ Type: name("Encoding"), Differences: list(named.flat()) }));
  made.Subtype = name("Type1");
}

/** An empty text, for one that repeated a passage removed. */
export const emptyText = text(new Uint8Array(0));
