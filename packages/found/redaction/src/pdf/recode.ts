// The numbers by which a file calls the letters of a font. Many programs give each letter the next number as it first
// comes, so that the font's own list of its letters, read by number, spells the first words written in it: "J", "a", "n",
// "e" for a covered name that came first. Taking the letters out of the page leaves that. So such a font's letters are
// numbered anew, by what they are, and every content that shows text in it is written again by those numbers.

import type { PdfValue } from "@civicsmith/found-formats-pdf";
import { bytesOf, concat } from "../platform.ts";
import { unproven } from "../refusal.ts";
import type { Walk } from "./content.ts";
import type { Code, Font } from "./fonts.ts";
import { compressed, type Graph, isStream, nameOf, refOf, text, valueText } from "./graph.ts";
import { operations } from "./syntax.ts";

/** By a code as it was, the code that it is now. */
export type Renumbered = ReadonlyMap<number, number>;
/** By a font's object, how its codes are numbered now, and how many bytes each takes. */
export type Recoded = ReadonlyMap<number, { readonly to: Renumbered; readonly bytes: number }>;

/** Of the numbers met for the first time, how many must be past all before them, for their order to be what tells. */
const RISING = 0.7;
/** Whether numbers, in the order in which each first came, were given in that order. */
export function areInOrder(numbers: readonly number[]): boolean {
  let [most, rising] = [-1, 0];
  for (const n of numbers) {
    if (n <= most) continue;
    most = n;
    rising++;
  }
  return numbers.length > 0 && rising >= RISING * numbers.length;
}

/** Codes in an order that only what is left of them tells: by their letters, and then by their width. */
export function byLetters(
  codes: Iterable<number>,
  told: (code: number) => Pick<Code, "width" | "letters">,
): readonly number[] {
  const key = new Map([...codes].map((code) => [code, told(code)] as const));
  return [...key.keys()].sort((a, b) => {
    const [x, y] = [key.get(a)!, key.get(b)!];
    const [p, q] = [x.letters ?? "\uffff", y.letters ?? "\uffff"];
    return p < q ? -1 : p > q ? 1 : (x.width ?? 0) - (y.width ?? 0) || a - b;
  });
}

/** Numbers for these codes, one after another. A blank whose code is the one byte 32 is what words are spaced by, so it
 *  stays, and no other becomes one. */
export function numbered(
  codes: readonly number[],
  kind: Font["kind"],
  told: (code: number) => Pick<Code, "letters">,
): Renumbered {
  const to = new Map<number, number>();
  const isSpaced = kind !== "composite";
  let next = 1;
  for (const code of codes) {
    if (code === 0 || (isSpaced && code === 32 && (told(code).letters ?? "").trim() === "")) {
      to.set(code, code);
      continue;
    }
    if (isSpaced && next === 32) next++;
    if (isSpaced && next > 255) throw unproven("font_tells");
    to.set(code, next++);
  }
  return to;
}

type Resources = PdfValue | undefined;

/** A content by the new numbers of its fonts, or null where it shows text in none of them. */
function recoded(g: Graph, plain: Uint8Array, resources: Resources, by: Recoded, isPage: boolean): Uint8Array | null {
  const fontOf = (v: PdfValue | undefined): number | null => refOf(v);
  const own = (kind: string, key: PdfValue | undefined): PdfValue | undefined =>
    g.dict(g.dict(resources)?.[kind])?.[nameOf(key) ?? ""];
  const out: Uint8Array[] = [];
  let at = 0;
  // A drawn group begins in the font of whatever paints it, which isn't known here.
  let font: number | null | "unknown" = isPage ? null : "unknown";
  const stack: (number | null | "unknown")[] = [];
  for (const o of operations(plain)) {
    switch (o.op) {
      case "q":
        stack.push(font);
        break;
      case "Q":
        if (stack.length > 0) font = stack.pop() ?? null;
        break;
      case "Tf": {
        const named = own("Font", o.args[0]);
        font = named === undefined && !isPage ? "unknown" : fontOf(named);
        break;
      }
      case "gs": {
        const set = g.array(g.dict(own("ExtGState", o.args[0]))?.Font);
        if (set) font = fontOf(set[0]);
        break;
      }
      case "Tj":
      case "TJ":
      case "'":
      case '"': {
        if (font === "unknown") throw unproven("font_tells");
        const use = font === null ? undefined : by.get(font);
        if (use === undefined) break;
        const args = o.args.map((v) => written(g, v, use));
        out.push(plain.subarray(at, o.from), bytesOf(`${args.map((v) => valueText(v, () => null)).join(" ")} ${o.op}`));
        at = o.to;
      }
    }
  }
  return at === 0 ? null : concat([...out, plain.subarray(at)]);
}

function written(g: Graph, v: PdfValue, use: NonNullable<ReturnType<Recoded["get"]>>): PdfValue {
  const o = g.get(v);
  if (o === null || typeof o !== "object") return v;
  if (o.t === "arr") return { t: "arr", items: o.items.map((x) => written(g, x, use)) };
  if (o.t !== "str") return v;
  const raw = new Uint8Array(o.raw.length);
  for (let i = 0; i < raw.length; i += use.bytes) {
    let code = 0;
    for (let k = 0; k < use.bytes; k++) code = code * 256 + (o.raw[i + k] ?? 0);
    const to = use.to.get(code);
    if (to === undefined || i + use.bytes > raw.length) throw unproven("font_tells");
    for (let k = use.bytes - 1, left = to; k >= 0; k--, left = Math.floor(left / 256)) raw[i + k] = left & 255;
  }
  return text(raw);
}

/** Writes every content that is painted by the new numbers of its fonts: the pages', by `contentOf`, `setContent` for
 *  one written again, and the drawings', those of the annotations among them. */
export async function recodeContents(
  g: Graph,
  walk: Walk,
  by: Recoded,
  drawn: Iterable<PdfValue>,
  rest: () => Promise<void>,
  {
    contentOf,
    setContent,
  }: {
    readonly contentOf: (page: number) => Promise<Uint8Array | null>;
    readonly setContent: (page: number, content: Uint8Array) => Promise<void>;
  },
): Promise<void> {
  if (by.size === 0) return;
  for (const page of g.pages) {
    await rest();
    const plain = await contentOf(page);
    const again = plain && recoded(g, plain, g.inherited(page, "Resources"), by, true);
    if (again) await setContent(page, again);
  }
  for (const n of new Set([...walk.painted, ...[...drawn].flatMap((v) => refOf(v) ?? [])])) {
    await rest();
    const s = g.get(g.objects.get(n));
    if (!isStream(s) || g.name(s.dict.Subtype) === "Image") continue;
    const plain = await g.plain(s);
    const again = plain && recoded(g, plain, s.dict.Resources, by, false);
    if (again) g.objects.set(n, await compressed(s.dict, again));
  }
}
