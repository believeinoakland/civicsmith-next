// What a font carried in the file would still tell of the letters removed: its map to letters, its widths, its named
// glyphs and its program are cut down to the codes the copy still shows. A program that holds only the letters its file
// used is often named so, by six letters and a plus, but need not be; so every one is cut.

import type { PdfValue } from "@civicsmith/found-formats-pdf";
import { bytesOf, latin1 } from "../platform.ts";
import { unproven } from "../refusal.ts";
import type { LeftOuts } from "../words.ts";
import { nameOfLetter } from "./carried.ts";
import type { FontUse } from "./content.ts";
import { emptyCompactGlyphs, emptyGlyphs, readTrueType } from "./font-file.ts";
import type { Code, Font } from "./fonts.ts";
import { compressed, copyOf, type Dict, dict, type Graph, isStream, list, name, ref, text } from "./graph.ts";

/** A font with the codes shown before, and what it says of each, and after. */
interface Cut {
  readonly font: Font;
  readonly before: ReadonlyMap<number, Pick<Code, "width" | "letters"> & { readonly bytes: number }>;
  readonly after: ReadonlySet<number>;
}

/** Cuts down every font that shows fewer letters than it did. Answers the fonts that show none, to be left out whole. */
export async function cutFonts(
  g: Graph,
  fonts: ReadonlyMap<number | string, FontUse>,
  leftOut: LeftOuts,
): Promise<Set<number>> {
  const gone = new Set<number>();
  for (const [key, held] of fonts) {
    if (held.after.size === held.before.size) continue;
    const font = await held.font();
    const before = new Map([...held.before].map(([code, bytes]) => [code, { ...font.told(code), bytes }]));
    const use: Cut = { font, before, after: held.after };
    const { dict: d, kind } = use.font;
    const descriptor = g.dict(
      kind === "composite" ? g.dict(g.array(d.DescendantFonts)?.[0])?.FontDescriptor : d.FontDescriptor,
    );
    const carried = descriptor !== null && ["FontFile", "FontFile2", "FontFile3"].some((k) => k in descriptor);
    if (!carried && kind !== "type3" && !d.ToUnicode) continue;
    // A font written where it is used, and not as an object of its own, is in no one place to be cut down.
    if (typeof key !== "number") throw unproven("font_tells");
    if (use.after.size === 0) {
      gone.add(key);
      continue;
    }
    const made = copyOf(d);
    if (d.ToUnicode) made.ToUnicode = ref(await g.addStream(copyOf({}), lettersMap(use)));
    if (kind === "composite") await cutComposite(g, use, made, descriptor, leftOut);
    else if (kind === "type3") cutProcedures(g, use, made);
    else await cutSimple(g, use, made, descriptor, leftOut);
    g.objects.set(key, dict(made));
  }
  return gone;
}

const hex = (n: number, digits: number): string => n.toString(16).padStart(digits, "0");

// A map from the codes still shown to their letters, its codes written as the font's own map wrote them: a reader may
// tell from that how many bytes a code of the page takes.
function lettersMap(use: Cut): Uint8Array {
  const was = use.font.toUnicode;
  const lines: string[] = [];
  for (const code of [...use.after].sort((a, b) => a - b)) {
    const { letters, bytes } = use.before.get(code)!;
    if (letters === null || (was && was.texts.get(code) === undefined && !was.runs.length)) continue;
    const to = [...Array(letters.length).keys()].map((i) => hex(letters.charCodeAt(i), 4)).join("");
    lines.push(`<${hex(code, 2 * Math.max(bytes, was?.written ?? 1))}> <${to}>`);
  }
  const spaces = (was?.spaces ?? []).map((r) => `<${hex(r.from, 2 * r.size)}> <${hex(r.to, 2 * r.size)}>`);
  const blocks: string[] = [];
  for (let i = 0; i < lines.length; i += 100) {
    const some = lines.slice(i, i + 100);
    blocks.push(`${some.length} beginbfchar\n${some.join("\n")}\nendbfchar`);
  }
  return bytesOf(
    `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /Letters def\n/CMapType 2 def\n${spaces.length} begincodespacerange\n${spaces.join("\n")}\nendcodespacerange\n${blocks.join("\n")}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n`,
  );
}

async function cutComposite(
  g: Graph,
  use: Cut,
  made: Dict,
  descriptor: Readonly<Record<string, PdfValue>> | null,
  leftOut: LeftOuts,
): Promise<void> {
  const inner = copyOf(g.dict(g.array(made.DescendantFonts)?.[0]) ?? {});
  const kept = new Map([...use.after].map((code) => [use.font.cid(code), use.before.get(code)!]));
  inner.W = list([...kept].flatMap(([cid, c]) => [cid, list([(c.width ?? 0) * 1000])]));
  const files = descriptor && (["FontFile2", "FontFile3", "FontFile"] as const).filter((k) => k in descriptor);
  if (descriptor && files?.length) {
    const next = copyOf(descriptor);
    delete next.CIDSet;
    const file = g.get(descriptor[files[0]!]);
    const program = isStream(file) ? await g.plain(file) : null;
    if (!program) throw unproven("font_tells");
    const map = g.get(inner.CIDToGIDMap);
    const mapped = isStream(map) ? await g.plain(map) : null;
    const glyph = (cid: number): number => (mapped ? mapped[2 * cid]! * 256 + mapped[2 * cid + 1]! : cid);
    const ordering = g.get(g.dict(inner.CIDSystemInfo)?.Ordering);
    // In a collection of a language's own a code is a letter, so the program's list of its codes would name them.
    const plain =
      ordering !== null && typeof ordering === "object" && ordering.t === "str" && latin1(ordering.raw) === "Identity";
    const parts = readTrueType(program);
    const cut = parts
      ? emptyGlyphs(parts, new Set([...kept.keys()].map(glyph)))
      : plain
        ? emptyCompactGlyphs(program, new Set(kept.keys()))
        : null;
    if (!cut || !isStream(file)) throw unproven("font_tells");
    const { Length1: _1, Length2: _2, Length3: _3, ...rest } = file.dict;
    next[files[0]!] = ref(g.add(await compressed(parts ? { ...rest, Length1: cut.length } : rest, cut)));
    leftOut.add("fonts");
    if (mapped) {
      const left = new Uint8Array(mapped.length);
      for (const cid of kept.keys()) left.set(mapped.subarray(2 * cid, 2 * cid + 2), 2 * cid);
      inner.CIDToGIDMap = ref(await g.addStream(copyOf({}), left));
    }
    inner.FontDescriptor = ref(g.add(dict(next)));
  }
  made.DescendantFonts = list([ref(g.add(dict(inner)))]);
}

// The glyphs of a font drawn by contents of its own, by the names its encoding gives them.
function cutProcedures(g: Graph, use: Cut, made: Dict): void {
  const names = cutEncoding(g, use, made);
  const procedures = g.dict(made.CharProcs) ?? {};
  made.CharProcs = dict(copyOf(Object.fromEntries(Object.entries(procedures).filter(([k]) => names.has(k)))));
  cutWidths(g, use, made);
}

// Takes the names of codes no longer shown out of an encoding; answers the names left.
function cutEncoding(g: Graph, use: Cut, made: Dict): Set<string> {
  const encoding = g.dict(made.Encoding);
  const names = new Set<string>();
  if (!encoding) return names;
  const left: PdfValue[] = [];
  let at = 0;
  for (const x of g.array(encoding.Differences) ?? []) {
    const v = g.get(x);
    if (typeof v === "number") at = v;
    else {
      const n = g.name(x) ?? "";
      if (use.after.has(at)) {
        left.push(at, name(n));
        names.add(n);
      }
      at++;
    }
  }
  made.Encoding = dict(copyOf({ ...encoding, Differences: list(left) }));
  return names;
}

function cutWidths(g: Graph, use: Cut, made: Dict): void {
  const first = g.number(made.FirstChar) ?? 0;
  const widths = g.array(made.Widths);
  if (widths) made.Widths = list(widths.map((w, i) => (use.after.has(first + i) ? w : 0)));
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
    const kept = new Set<number>();
    for (const code of use.after) {
      const letter = use.before.get(code)!.letters?.codePointAt(0);
      for (const m of parts.maps)
        for (const c of [code, 0xf000 + code, ...(letter === undefined ? [] : [letter])]) {
          const glyph = m.glyphs.get(c);
          if (glyph !== undefined) kept.add(glyph);
        }
    }
    const cut = emptyGlyphs(parts, kept);
    next.FontFile2 = ref(g.add(await compressed({ ...file.dict, Length1: cut.length }, cut)));
    return;
  }
  // The glyphs of the older programs are named by their letters, all through the program. Without it a reader shows the
  // letters in a font of its own, by their names.
  const named = [...use.after]
    .sort((a, b) => a - b)
    .map((code) => {
      const letters = use.before.get(code)!.letters;
      const n = letters === null ? null : nameOfLetter(letters);
      if (n === null) throw unproven("font_tells");
      return [code, name(n)] as const;
    });
  for (const k of ["FontFile", "FontFile2", "FontFile3"]) delete next[k];
  next.Flags = ((g.number(next.Flags) ?? 0) & ~4) | 32;
  made.Encoding = dict(copyOf({ Type: name("Encoding"), Differences: list(named.flat()) }));
  made.Subtype = name("Type1");
}

/** An empty text, for one that repeated a passage removed. */
export const emptyText = text(new Uint8Array(0));
