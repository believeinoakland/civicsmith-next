// The one entry that takes text from anywhere and reads it: a bare string, or a producer's text field (`document`,
// itemized `pages` or `paragraphs`, undetermined markers, counts). A tier that could not decode says so; text nobody
// decoded is a failed reading, never a fabricated one; a partial decode reads with its shortfall stated. Where each
// stretch of the flat text came from in the container is kept as a segment map, and a reader is handed one total
// locator over it, which is the only source of a position it may emit. The stack axis run over extracted text is
// advisory context, never a verdict about the document.

import type {
  Locate,
  ReadContext,
  ReadInput,
  Reading,
  Recognisers,
  Segment,
  SizeRefusal,
  SourceRef,
  SuppliedText,
  TextFlattened,
  TextReading,
} from "../contract.ts";
import { viewOf } from "./content/held.ts";
import { segmentsOver } from "./content/view.ts";

const isCount = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;

// A part's name is the producer's own, when it gave one; none is made here (contract `SourceRef`).
const pdfPageSource = (page: number): SourceRef => ({ kind: "pdf-page", ref: null, page, rect: null });
const docParaSource = (para: number, ref: unknown): SourceRef => ({
  kind: "doc-para",
  ref: typeof ref === "string" && ref ? ref : null,
  para,
  run: null,
});

// An itemized array joined as documented (non-empty items, newline-joined), each surviving item's span recorded: an
// empty page contributes no separator, so offsets from page numbers would be wrong after a blank page.
function joinItemised<I>(
  items: readonly I[],
  textOf: (i: I) => string,
  sourceOf: (i: I, n: number) => SourceRef | null,
): { text: string; segments: Segment[] } {
  const segments: Segment[] = [];
  let text = "";
  for (let i = 0; i < items.length; i++) {
    const item = items[i] as I;
    const t = textOf(item);
    if (!t || !t.length) continue;
    if (text.length) text += "\n";
    const start = text.length;
    text += t;
    const source = sourceOf(item, i);
    if (source) segments.push({ start, end: text.length, source });
  }
  return { text, segments };
}

const isSpace = (c: number): boolean =>
  c === 0x20 ||
  (c >= 0x9 && c <= 0xd) ||
  c === 0xa0 ||
  c === 0x1680 ||
  (c >= 0x2000 && c <= 0x200a) ||
  c === 0x2028 ||
  c === 0x2029 ||
  c === 0x202f ||
  c === 0x205f ||
  c === 0x3000 ||
  c === 0xfeff;

/** The decoded glyphs of a text: a code point that is not white space, U+FFFD or NUL; a surrogate pair counts once. */
export function glyphs(text: string): number {
  const len = text.length;
  let n = 0;
  for (let i = 0; i < len; i++) {
    const c = text.charCodeAt(i);
    if (c === 0x20 || (c >= 0x9 && c <= 0xd)) continue;
    if (c >= 0xa0 && isSpace(c)) continue;
    if (c === 0xfffd || c === 0) continue;
    n++;
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < len) {
      const d = text.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) i++;
    }
  }
  return n;
}

type Marker = {
  readonly reason?: unknown;
  readonly why?: unknown;
  readonly count?: unknown;
  readonly size?: unknown;
  readonly bound?: unknown;
  readonly guard?: unknown;
};

// A marker saying `over_size_bound` states the file's size and the limit: a size refusal, never an undecodable region.
function sizeRefusal(markers: readonly Marker[]): SizeRefusal | null {
  for (const m of markers) {
    if (!m || typeof m !== "object" || m.why !== "over_size_bound") continue;
    const g = (m.guard && typeof m.guard === "object" ? m.guard : m) as Marker;
    const size = Number(g.size ?? m.size);
    const bound = Number(g.bound ?? m.bound);
    if (Number.isFinite(size) && Number.isFinite(bound)) return { size, bound };
  }
  return null;
}

const textOfItem = (p: unknown): string => {
  const t = p && typeof p === "object" ? (p as { text?: unknown }).text : undefined;
  return typeof t === "string" ? t : "";
};
const pageOf = (p: unknown): SourceRef | null => {
  const n = p && typeof p === "object" ? (p as { page?: unknown }).page : undefined;
  return Number.isInteger(n) ? pdfPageSource(n as number) : null;
};
const paraOf = (p: unknown, i: number): SourceRef => {
  const o = (p && typeof p === "object" ? p : {}) as { para?: unknown; ref?: unknown };
  return docParaSource(Number.isInteger(o.para) ? (o.para as number) : i, o.ref);
};

/** A producer's text field flattened to the one string the recognizers read, with its segment map, or why it has
 *  none. The document string is preferred; a map is laid over it only when its items join to it byte for byte. */
export function flattenText(supplied: unknown): TextFlattened {
  if (typeof supplied === "string")
    return {
      text: supplied,
      source: "string",
      chars: glyphs(supplied),
      undetermined: 0,
      reasons: [],
      sizeRefusal: null,
      segments: [],
      positionWhy: "bare_string",
    };
  if (!supplied || typeof supplied !== "object")
    return {
      text: "",
      source: null,
      chars: 0,
      undetermined: 0,
      reasons: [],
      sizeRefusal: null,
      segments: [],
      positionWhy: "nothing_supplied",
    };
  const s = supplied as SuppliedText;
  let text = "";
  let source: TextFlattened["source"] = null;
  let segments: Segment[] = [];
  let positionWhy: TextFlattened["positionWhy"] = null;
  const pages = Array.isArray(s.pages) ? s.pages : null;
  const paras = Array.isArray(s.paragraphs) ? s.paragraphs : null;
  if (typeof s.document === "string" && s.document.length) {
    text = s.document;
    source = "document";
    if (pages?.length) {
      const found = segmentsOver(text, pages, textOfItem, pageOf);
      if (found) segments = found;
      else positionWhy = "document_not_pages_joined";
    } else if (paras?.length) {
      const found = segmentsOver(text, paras, textOfItem, paraOf);
      if (found) segments = found;
      else positionWhy = "document_not_paragraphs_joined";
    } else positionWhy = "document_without_items";
  } else if (pages?.length) {
    const j = joinItemised(pages, textOfItem, pageOf);
    text = j.text;
    segments = j.segments;
    source = "pages";
  } else if (paras?.length) {
    const j = joinItemised(paras, textOfItem, paraOf);
    text = j.text;
    segments = j.segments;
    source = "paragraphs";
  }
  // A producer that itemized but named no part per item had the structure and did not name it.
  if (!segments.length && !positionWhy && source) positionWhy = "items_without_index";
  // The producer's own count when it is a count, else summed from its markers; never invented. A count that is not a
  // whole number at least zero is outside data that does not say what it claims, and is not taken; a marker's count
  // is checked the same way, and a marker without a count counts one.
  const markers = (Array.isArray(s.undetermined) ? s.undetermined : []) as Marker[];
  const c = s.counts && typeof s.counts === "object" ? (s.counts as { undetermined?: unknown }) : null;
  const undetermined =
    c && isCount(c.undetermined)
      ? c.undetermined
      : markers.reduce((n, m) => n + (m && isCount(m.count) ? m.count : 1), 0);
  const reasons = [
    ...new Set(
      markers
        .map((m) => (m ? (m.reason ?? m.why) : null))
        .filter((r): r is string => typeof r === "string" && r.length > 0),
    ),
  ];
  return {
    text,
    source,
    chars: glyphs(text),
    undetermined,
    reasons,
    sizeRefusal: sizeRefusal(markers),
    segments,
    positionWhy: segments.length ? null : positionWhy,
  };
}

/** The total locator over a segment map: an offset outside every segment, or not a number, answers null. */
export function makeLocator(segments: readonly Segment[]): Locate {
  const segs = Array.isArray(segments) ? segments : [];
  return (offset) => {
    if (!segs.length || typeof offset !== "number" || !Number.isFinite(offset) || offset < 0) return null;
    let lo = 0;
    let hi = segs.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const s = segs[mid] as Segment;
      if (offset < s.start) hi = mid - 1;
      else if (offset >= s.end) lo = mid + 1;
      else return s.source;
    }
    return null;
  };
}

export function readText(supplied: unknown, ctx: ReadInput, recognisers: Recognisers): TextReading {
  const flat = flattenText(supplied);
  const base = {
    chars: flat.chars,
    undetermined: flat.undetermined,
    reasons: flat.reasons,
    sizeRefusal: flat.sizeRefusal,
  };
  if (!flat.chars)
    return {
      determined: false,
      partial: false,
      ...base,
      chars: 0,
      why: flat.sizeRefusal ? "size_refused" : flat.undetermined > 0 ? "text_undetermined" : "no_text",
    };
  // More undetermined than decoded is essentially nothing: a reading over the fragment would misrepresent the document.
  if (flat.undetermined > flat.chars)
    return {
      determined: false,
      partial: true,
      ...base,
      why: flat.sizeRefusal ? "size_refused" : "mostly_undetermined",
    };
  const structure = supplied && typeof supplied === "object" ? (supplied as SuppliedText) : null;
  const pages = structure && Array.isArray(structure.pages) ? structure.pages : [];
  const view = viewOf(ctx.view);
  const stack = recognisers.stacks.identify({ ...ctx, text: flat.text });
  const sheets = structure && Array.isArray(structure.sheets) ? structure.sheets : null;
  const classification = recognisers.types.classify({
    ...ctx,
    text: flat.text,
    view,
    pages,
    ...(sheets ? { sheets } : {}),
    handler: stack.handler,
    ...(stack.kind !== undefined ? { kind: stack.kind } : {}),
  });
  let parsed: Reading | null = null;
  let parseError: "no_reader" | "reader_threw" | null = null;
  const type = classification.type;
  if (typeof type.parse === "function") {
    const readCtx: ReadContext = {
      ...ctx,
      text: flat.text,
      view,
      pages,
      handler: stack.handler,
      at: ctx.at ?? null,
      locate: makeLocator(flat.segments),
      alsoSatisfies: () => classification.also.map((x) => x.key),
      supplied: structure,
    };
    try {
      parsed = type.parse(readCtx);
    } catch {
      parseError = "reader_threw";
    }
  } else parseError = "no_reader";
  const partial = flat.undetermined > 0;
  return {
    determined: true,
    partial,
    ...base,
    textFrom: flat.source,
    positionParts: flat.segments.length,
    positionWhy: flat.positionWhy,
    stack,
    classification,
    parsed,
    parseError,
    ...(classification.classifiedOver ? { classifiedOver: classification.classifiedOver } : {}),
    why: partial ? "partial_decode" : "full_decode",
  };
}
