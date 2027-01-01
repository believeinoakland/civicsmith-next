// Tier-1 text: a page's text-showing operators read from its content and every Form XObject it paints, each shown run
// decoded through its font's `/ToUnicode` map. A code the map does not cover, or a font with no map, is a marker naming
// the font and the bytes, never a substituted character. A line breaks when the text line's baseline moves in device
// space, never on every positioning operator; a jump along the baseline is judged against the pen's tracked position
// and inserts one space past a measured gap, and where the pen's advance cannot be established no gap is judged.

import type { DocumentText, Marker, MarkerReason, PageText, PdfDictMap, Rect } from "../contract.ts";
import { getBound, SAVED_WEIGHT } from "./bounds.ts";
import { bytesToHex } from "./bytes.ts";
import { TOKENIZE_COST, type Token, tokenize, unreadIn } from "./content.ts";
import type { PdfDoc } from "./document.ts";
import { bytesToCodes, type Font, FontCache, loadFont, nameOfIn } from "./fonts.ts";
import { LinePlaces } from "./line-places.ts";
import { FORM_DEPTH_LIMIT, matrixOf, type PageContent, pageContent, pageResources, showsText } from "./pages.ts";
import { readProducer } from "./producer.ts";
import { Scope } from "./scope.ts";
import { isArr, isRef, isStream, type Obj } from "./values.ts";

/** The most work a region's compute does before it gives the thread back, in units: a content token is one, a font's
 *  code-map entries an eighth each, 64 characters counted one. A count, never a time. */
export const SLICE_UNITS = 4096;

/** What a region's compute carries to give the thread back on a bounded slice. */
export interface Slicer {
  n: number;
  go(): Promise<void>;
  add(k: number): Promise<void>;
}

/** A slicer awaiting `tick` each SLICE_UNITS of work. */
export function slicerOf(tick: () => Promise<void>): Slicer {
  const sl: Slicer = {
    n: 0,
    async go() {
      sl.n = 0;
      await tick();
    },
    async add(k) {
      sl.n += k;
      if (sl.n >= SLICE_UNITS) await sl.go();
    },
  };
  return sl;
}

/** How many ranges of codes are compared at the cost of one byte read. */
const RANGES_A_BYTE = 8;

/** What a page's reading holds beside its content, in bytes: a marker, the same said again, and each character after the
 *  first that one code stands for; a code itself is one. */
const MARK_WEIGHT = 512;
const MARK_AGAIN_WEIGHT = 8;
const CHAR_WEIGHT = 4;
/** The most glyphs whose places are kept, at some 100 bytes each: far more than an ordinary page shows. */
const PLACED_MAX = 250_000;

type Matrix = readonly number[];

/** What `q` saves and `Q` gives back of the state text is shown by (ISO 32000-1 §8.4.1, §9.3.1). The text's own matrices
 *  are no part of it. */
interface TextState {
  readonly ctm: Matrix;
  readonly curFont: Font | null;
  readonly curFontName: string | null;
  readonly tfs: number;
  readonly tc: number;
  readonly tw: number;
  readonly th: number;
  readonly leading: number;
}
const IDENTITY: Matrix = Object.freeze([1, 0, 0, 1, 0, 0]);

/** `a` then `b`, the order every PDF operator composes in (ISO 32000-1 §8.3.3). */
export function matMul(a: Matrix, b: Matrix): number[] {
  const [a0, a1, a2, a3, a4, a5] = a as [number, number, number, number, number, number];
  const [b0, b1, b2, b3, b4, b5] = b as [number, number, number, number, number, number];
  return [
    a0 * b0 + a1 * b2,
    a0 * b1 + a1 * b3,
    a2 * b0 + a3 * b2,
    a2 * b1 + a3 * b3,
    a4 * b0 + a5 * b2 + b4,
    a4 * b1 + a5 * b3 + b5,
  ];
}

/** The device-space y of a text line matrix under a CTM: the baseline. */
const baselineOf = (tlm: Matrix, ctm: Matrix): number => tlm[4]! * ctm[1]! + tlm[5]! * ctm[3]! + ctm[5]!;
/** Float slack only: any baseline move a document can show is far above it. */
const BASELINE_EPS = 1e-6;
/** The word gap between runs, in ems of the text it follows, either direction: the valley of a measured distribution
 *  of same-baseline jumps, clear of the floor where float noise reads as a gap. */
const WORD_GAP_EM = 0.25;
/** The word gap inside one shown run, as a forward `TJ` displacement in ems: the midpoint of an empty measured valley
 *  (0.020 to 0.180 em). A backward displacement inside one run is tightening, never a new word. */
const TJ_WORD_GAP_EM = 0.1;

/** A page whose content, its forms counted each time they are painted, passes the page ceiling. */
export class PageOverBound {
  readonly size: number;
  readonly bound: number;
  constructor(size: number, bound: number) {
    this.size = size;
    this.bound = bound;
  }
}

/** Pieces of a page's text. Only the last can be taken back, so older pieces are joined into flat chunks as they go:
 *  an array of a pointer a character would be 40 MB for an 8 MB page of text. A page with a link keeps the array. */
class PieceList {
  private readonly chunks: string[] = [];
  private block: string[] = [];
  private count = 0;
  get length(): number {
    return this.count;
  }
  push(p: string): void {
    this.block.push(p);
    this.count++;
    if (this.block.length >= 4096) {
      const keep = this.block.splice(this.block.length - 2);
      this.chunks.push(this.block.join(""));
      this.block = keep;
    }
  }
  pop(): void {
    this.count--;
    this.block.pop();
  }
  last(): string | undefined {
    return this.block[this.block.length - 1];
  }
  join(): string {
    return this.chunks.join("") + this.block.join("");
  }
}

class PieceArray {
  readonly items: string[] = [];
  get length(): number {
    return this.items.length;
  }
  push(p: string): void {
    this.items.push(p);
  }
  pop(): void {
    this.items.pop();
  }
  last(): string | undefined {
    return this.items[this.items.length - 1];
  }
  join(): string {
    return this.items.join("");
  }
}

/** A glyph's ink point: mid-advance, 0.35 em above the baseline, in default user space. */
export interface Box {
  readonly c: readonly [number, number];
}

/** The placed glyphs of a page with a link: the pieces with their ink points (null for a separator, or a glyph shown
 *  while the pen was unknown, which is counted in `unpositioned`, as a stream of the page that was not read is), and the
 *  ink points of codes that decoded to nothing. */
export interface Placed {
  readonly pieces: readonly string[];
  readonly boxes: readonly (Box | null)[];
  readonly undecodedCenters: readonly (readonly [number, number])[];
  readonly unpositioned: number;
}

/** One page's reading. */
export interface PageReading {
  readonly text: string;
  readonly undetermined: Marker[];
  readonly placed: Placed | null;
  /** The place of each line of the text, `null` for a blank one; or `null`, where not all are known. */
  readonly lines: readonly (Rect | null)[] | null;
}

const marker = (
  page: number | null,
  reason: MarkerReason,
  font: string | null = null,
  codes = "",
  count = 0,
): Marker => ({
  page,
  reason,
  font,
  codes,
  count,
});

/** Reads one page's tier-1 text. `wantPlaced` keeps the glyphs' ink points for a page a link sits on; `given` is its
 *  content already decoded; `slice` gives the thread back on a bounded slice. */
export async function extractPageText(
  doc: PdfDoc,
  pageIdx: number,
  pageMap: PdfDictMap,
  fontCache: FontCache,
  wantPlaced: boolean,
  given: PageContent | null = null,
  slice: Slicer | null = null,
): Promise<PageReading> {
  const resources = pageResources(doc, pageMap);
  const fontDict = resources ? doc.dictOf(resources.Font) : null;
  const content = given ?? (await pageContent(doc, pageMap));
  if (content.over) {
    return {
      text: "",
      undetermined: [
        {
          ...marker(pageIdx, "page-over-bound"),
          size: content.over.size,
          bound: content.over.bound,
          key: "limit.pdf.page_content",
        },
      ],
      placed: null,
      lines: null,
    };
  }
  let pieceArray = wantPlaced ? new PieceArray() : null;
  let pieces: PieceList | PieceArray = pieceArray ?? new PieceList();
  const boxes: (Box | null)[] = [];
  const undecodedCenters: (readonly [number, number])[] = [];
  // A page of more glyphs than are placed keeps its text, and the words under its links are said not to be read.
  const placeNoMore = (): void => {
    if (pieceArray === null || boxes.length + undecodedCenters.length <= PLACED_MAX) return;
    const list = new PieceList();
    for (const piece of pieceArray.items) list.push(piece);
    [pieces, pieceArray] = [list, null];
    boxes.length = 0;
    undecodedCenters.length = 0;
  };
  const pushBox = (b: Box | null): void => {
    if (pieceArray === null) return;
    boxes.push(b);
    placeNoMore();
  };
  const popBox = (): void => {
    if (pieceArray !== null) boxes.pop();
  };
  const pushUndecoded = ({ c }: Box): void => {
    if (pieceArray === null) return;
    undecodedCenters.push(c);
    placeNoMore();
  };
  let unpositioned = 0;
  const undetermined: Marker[] = content.unread.map((reason) => marker(pageIdx, reason));
  // Identical markers are one frozen object: a page that shows ten thousand unmapped codes of one font holds one
  // object per distinct marker and a reference where each was said.
  const markers = new Map<string, Marker>();
  const mark = (reason: MarkerReason, font: string | null, codes: string, count: number): void => {
    const key = `${font ?? "\u0001"}\u0000${reason}\u0000${codes}\u0000${count}`;
    let m = markers.get(key);
    grow(m ? MARK_AGAIN_WEIGHT : MARK_WEIGHT);
    if (!m) {
      m = Object.freeze(marker(pageIdx, reason, font, codes, count));
      markers.set(key, m);
    }
    undetermined.push(m);
  };
  let curFont: Font | null = null;
  let curFontName: string | null = null;
  const stack: Token[] = [];

  // The resources in scope move into a Form XObject's own and back.
  let curFontDict = fontDict;
  let curXObjects = resources ? doc.dictOf(resources.XObject) : null;
  let curStates = resources ? doc.dictOf(resources.ExtGState) : null;
  const getFont = async (name: string): Promise<Font | null> => {
    if (!curFontDict || !(name in curFontDict)) return null;
    return fontAt(curFontDict[name]);
  };
  const fontAt = async (ref: Obj | undefined): Promise<Font | null> => {
    const key = fontCache.keyOf(ref);
    if (key === null) return null;
    const had = fontCache.get(key);
    if (had !== undefined) return had;
    const f = await loadFont(doc, ref);
    fontCache.set(key, f);
    if (slice && f?.toUni) await slice.add(Math.ceil(f.toUni.size / 8));
    return f;
  };

  let ctm: Matrix = IDENTITY;
  // The states saved and not given back, and how many of them were saved before the form that is being painted.
  const saved: TextState[] = [];
  let savedBefore = 0;
  let tlm: Matrix = IDENTITY;
  let leading = 0;
  let lineY: number | null = null;
  let tmat: Matrix = IDENTITY;
  let penKnown = true;
  let tfs = 0;
  let tc = 0;
  let tw = 0;
  let th = 1;
  const textState = (): TextState => ({ ctm, curFont, curFontName, tfs, tc, tw, th, leading });
  const giveBack = (was: TextState): void => {
    ({ ctm, curFont, curFontName, tfs, tc, tw, th, leading } = was);
  };
  // `softAt` is `pieces.length` just after the last separator inserted here; the ink's end is held in device space so
  // it survives `ET`, `Q` and `BT` (a producer writing one `BT … ET` a run with its own `cm` would otherwise measure
  // every gap from its origin); `inkEm` is one em of the text last shown, the text a gap follows.
  let softAt = -1;
  let inkX = 0;
  let inkEm: number | null = null;
  let inkValid = false;
  const places = new LinePlaces();

  const breakLine = (): void => {
    // A separator inserted here that then separated nothing is withdrawn.
    if (softAt === pieces.length && pieces.length) {
      pieces.pop();
      popBox();
      softAt = -1;
    }
    pieces.push("\n");
    pushBox(null);
    places.ended();
    lineY = baselineOf(tlm, ctm);
  };
  const deviceX = (m: Matrix): number => m[4]! * ctm[0]! + m[5]! * ctm[2]! + ctm[4]!;
  // One em of the current text state in device space: a gap is judged in ems, never points.
  const emDevice = (): number => {
    const m = matMul(tmat, ctm);
    return Math.abs(tfs) * th * Math.hypot(m[0]!, m[1]!);
  };
  // The glyph's em box (the pen's advance across, one em up), not its outline: the most placed without inventing.
  const glyphBox = (m0: Matrix, m1: Matrix): Box => {
    const a = matMul(m0, ctm);
    const b = matMul(m1, ctm);
    const pt = (m: number[], x: number, y: number): [number, number] => [
      x * m[0]! + y * m[2]! + m[4]!,
      x * m[1]! + y * m[3]! + m[5]!,
    ];
    const p0 = pt(a, 0, 0);
    const p1 = pt(b, 0, 0);
    const q0 = pt(a, 0, tfs);
    return { c: [(p0[0] + p1[0]) / 2 + 0.35 * (q0[0] - p0[0]), (p0[1] + p1[1]) / 2 + 0.35 * (q0[1] - p0[1])] };
  };
  const softSpace = (): void => {
    if (!pieces.length) return;
    const last = pieces.last() ?? "";
    if (last.endsWith(" ") || last.endsWith("\n")) return;
    pieces.push(" ");
    pushBox(null);
    softAt = pieces.length;
  };
  // A jump along the baseline after decoded text whose end is unknown (its font states no widths): whether a word gap
  // lies there is undetermined, and is counted so the page says so rather than read the join as one word.
  let joinsUnjudged = 0;
  const judgeGap = (toX: number): void => {
    if (!inkValid) {
      const last = pieces.last();
      if (last !== undefined && !/\s$/.test(last)) joinsUnjudged++;
      return;
    }
    const em = inkEm ?? emDevice();
    if (!(em > 0) || !Number.isFinite(em)) return;
    if (Math.abs((toX - inkX) / em) > WORD_GAP_EM) softSpace();
  };
  const markInk = (): void => {
    if (!penKnown) {
      inkValid = false;
      return;
    }
    inkX = deviceX(tmat);
    inkValid = true;
  };
  const endRun = (): void => {
    markInk();
    if (penKnown) inkEm = emDevice();
  };
  const advanceOne = (code: number): void => {
    if (!penKnown) return;
    const w0 = curFont?.widths ? curFont.widths(code) : null;
    if (w0 === null || !Number.isFinite(w0)) {
      penKnown = false;
      return;
    }
    const spacing = tc + (curFont?.width === 1 && code === 32 ? tw : 0);
    tmat = matMul([1, 0, 0, 1, (w0 * tfs + spacing) * th, 0], tmat);
  };
  // Each code is looked for in every range that its font states for codes of several widths.
  const spendCodes = (bytes: Uint8Array): void => {
    const ranges = curFont?.spaces?.list.length ?? 0;
    doc.objs.spend((bytes.length * ranges) / RANGES_A_BYTE);
  };
  const advanceOver = (bytes: Uint8Array): void => {
    if (!penKnown) return;
    if (!curFont?.widths) {
      penKnown = false;
      return;
    }
    spendCodes(bytes);
    for (let from: number | null = 0; from !== null; ) {
      const { codes, leftover, next } = bytesToCodes(bytes, curFont.width, curFont.spaces, from);
      for (const code of codes) advanceOne(code);
      if (leftover) penKnown = false;
      from = next;
    }
  };
  const advanceBy = (adj: number): void => {
    if (!penKnown) return;
    tmat = matMul([1, 0, 0, 1, (-adj / 1000) * tfs * th, 0], tmat);
  };
  const penToLine = (): void => {
    tmat = tlm.slice();
    penKnown = true;
    markInk();
  };

  const show = (bytes: Uint8Array): void => {
    if (bytes.length === 0) return;
    if (!curFont) {
      penKnown = false;
      inkValid = false;
      unpositioned += bytes.length;
      mark(curFontName ? "font-not-in-resources" : "no-current-font", curFontName, bytesToHex(bytes), bytes.length);
      return;
    }
    const font = curFont;
    const fontName = font.baseFont ?? curFontName;
    if (!font.toUni) {
      // The text is undecodable and the advance is not: a width is looked up by code, so the run is still placed.
      const before = pieceArray !== null && penKnown ? tmat.slice() : null;
      advanceOver(bytes);
      if (before && penKnown) pushUndecoded(glyphBox(before, tmat));
      else unpositioned += Math.ceil(bytes.length / (font.width || 1));
      endRun();
      mark(
        font.isType0 ? "cid-font-no-tounicode" : "no-tounicode",
        fontName,
        bytesToHex(bytes),
        Math.ceil(bytes.length / (font.width || 1)),
      );
      return;
    }
    spendCodes(bytes);
    let left = 0;
    for (let from: number | null = 0; from !== null; ) {
      const { codes, lens, leftover, next } = bytesToCodes(bytes, font.width, font.spaces, from);
      showCodes(font, fontName, codes, lens);
      left = leftover;
      from = next;
    }
    endRun();
    if (left) {
      penKnown = false;
      inkValid = false;
      mark("code-width-misaligned", fontName, bytesToHex(bytes.slice(bytes.length - left)), left);
    }
  };
  const showCodes = (font: Font, fontName: string | null, codes: number[], lens: number[]): void => {
    grow(codes.length);
    // Where its first letter begins, and its last, whose code says how far that reaches.
    let first: Matrix | null = null;
    let last: { readonly at: Matrix; readonly code: number } | null = null;
    for (let ci = 0; ci < codes.length; ci++) {
      const code = codes[ci]!;
      const at = penKnown ? tmat : null;
      const before = pieceArray !== null ? at : null;
      advanceOne(code);
      const box = before && penKnown ? glyphBox(before, tmat) : null;
      if (!box) unpositioned++;
      const u = font.toUni?.get(code);
      if (u === undefined) {
        if (box) pushUndecoded(box);
        mark("unmapped-code", fontName, code.toString(16).padStart(lens[ci]! * 2, "0"), 1);
      } else {
        // A separator this reader added is withdrawn when the document supplies its own.
        if (softAt === pieces.length && /^\s/.test(u)) {
          pieces.pop();
          popBox();
          softAt = -1;
        }
        if (u.length > 1) grow(CHAR_WEIGHT * (u.length - 1));
        pieces.push(u);
        pushBox(box);
        places.shown(u);
        if (!/\S/u.test(u)) continue;
        if (at === null || !penKnown || !font.hasEm) {
          places.unplaced();
          continue;
        }
        first ??= at;
        last = { at, code };
      }
    }
    if (first === null || last === null) return;
    const em = tfs;
    places.placed(matMul(first, ctm), 0, em);
    places.placed(matMul(last.at, ctm), (font.widths?.(last.code) ?? 0) * em * th, em);
  };

  const lastOfType = <T extends Token["t"]>(type: T): Extract<Token, { t: T }> | null => {
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i]!.t === type) return stack[i] as Extract<Token, { t: T }>;
    return null;
  };
  // The last `n` numeric operands in the order written, or null.
  const numArgs = (n: number): number[] | null => {
    const out: number[] = [];
    for (let i = stack.length - 1; i >= 0 && out.length < n; i--) {
      const t = stack[i]!;
      if (t.t === "num") out.unshift(t.v);
    }
    return out.length === n ? out : null;
  };
  const operandsMax = getBound("operands");

  // What the page's content expands to as it is run, each form counted every time it is painted and what is told beside
  // the text by its weight, is held to the page ceiling; a form is decoded once a page while the decoded forms held stay
  // within it.
  const pageBound = getBound("page_content");
  let expanded = content.data.length;
  const grow = (size: number): void => {
    expanded += size;
    if (expanded > pageBound) throw new PageOverBound(expanded, pageBound);
  };
  const scope = new Scope(doc, pageMap, resources, ["Font", "XObject", "ExtGState"]);
  let formBytesHeld = 0;
  const formData = new Map<number, Uint8Array | null>();
  let paintsImage = false;

  const run = async (toks: Iterable<Token>, depth: number, chain: readonly number[]): Promise<void> => {
    for (const tk of toks) {
      if (slice && ++slice.n >= SLICE_UNITS) await slice.go();
      if (tk.t !== "op") {
        // Operands past the ceiling are not held; the operator they were for sees none.
        if (stack.length >= operandsMax) {
          stack.length = 0;
          doc.noteOnce(`over-bound:operands:${operandsMax + 1}:${operandsMax}`, true, "over-bound:operands");
        }
        stack.push(tk);
        continue;
      }
      switch (tk.v) {
        case "Do": {
          const nameTok = lastOfType("name");
          stack.length = 0;
          await paintForm(nameTok ? nameTok.v : null, depth, chain);
          break;
        }
        case "Tf": {
          const nameTok = lastOfType("name");
          curFontName = nameTok ? nameTok.v : null;
          curFont = curFontName ? await getFont(curFontName) : null;
          const sz = numArgs(1);
          if (sz) tfs = sz[0]!;
          break;
        }
        case "BI":
          paintsImage = true;
          break;
        case "Tj": {
          const st = lastOfType("str");
          if (st) show(st.bytes);
          break;
        }
        case "TJ": {
          let inArr = false;
          for (const it of stack) {
            if (it.t === "arr_open") inArr = true;
            else if (it.t === "arr_close") inArr = false;
            else if (!inArr) continue;
            else if (it.t === "str") show(it.bytes);
            else if (it.t === "num") {
              // `-v / 1000` is the displacement in ems: the horizontal scale cancels.
              if (-it.v / 1000 > TJ_WORD_GAP_EM) softSpace();
              advanceBy(it.v);
            }
          }
          break;
        }
        case "'":
        case '"': {
          // Both are `T*` then `Tj`; `"` first sets word and character spacing.
          if (tk.v === '"') {
            const a = numArgs(2);
            if (a) {
              tw = a[0]!;
              tc = a[1]!;
            }
          }
          tlm = matMul([1, 0, 0, 1, 0, -leading], tlm);
          breakLine();
          penToLine();
          const st = lastOfType("str");
          if (st) show(st.bytes);
          break;
        }
        case "q":
          grow(SAVED_WEIGHT);
          saved.push(textState());
          break;
        case "Q":
          // A form gives back no state that was saved outside it.
          if (saved.length <= savedBefore) break;
          expanded -= SAVED_WEIGHT;
          giveBack(saved.pop()!);
          break;
        case "gs": {
          const nameTok = lastOfType("name");
          const named = nameTok && curStates ? doc.dictOf(curStates[nameTok.v]) : null;
          const font = named ? doc.resolve(named.Font) : null;
          if (!isArr(font)) break;
          curFontName = null;
          curFont = await fontAt(font.items[0]);
          const size = doc.resolve(font.items[1]);
          if (typeof size === "number") tfs = size;
          break;
        }
        case "cm": {
          const m = numArgs(6);
          if (m) ctm = matMul(m, ctm);
          break;
        }
        case "BT":
          // The matrices reset; the ink does not.
          tlm = IDENTITY;
          tmat = IDENTITY;
          penKnown = true;
          break;
        case "TL": {
          const a = numArgs(1);
          if (a) leading = a[0]!;
          break;
        }
        case "Tc": {
          const a = numArgs(1);
          if (a) tc = a[0]!;
          break;
        }
        case "Tw": {
          const a = numArgs(1);
          if (a) tw = a[0]!;
          break;
        }
        case "Tz": {
          const a = numArgs(1);
          if (a) th = a[0]! / 100;
          break;
        }
        case "Td":
        case "TD": {
          const a = numArgs(2);
          if (!a) break;
          const [tx, ty] = a as [number, number];
          if (tk.v === "TD") leading = -ty;
          tlm = matMul([1, 0, 0, 1, tx, ty], tlm);
          // The baseline decides, not the operand: after `BT` resets the matrices, `72 700 Td` and a later `300 700 Td`
          // lie on one line. Along the baseline only if the CTM did not move it either: a form entered through its
          // matrix starts `0 0 Td`.
          if (lineY === null) {
            if (ty !== 0) breakLine();
            else lineY = baselineOf(tlm, ctm);
          } else if (Math.abs(baselineOf(tlm, ctm) - lineY) > BASELINE_EPS) breakLine();
          else judgeGap(deviceX(tlm));
          penToLine();
          break;
        }
        case "Tm": {
          const m = numArgs(6);
          if (!m) break;
          tlm = m;
          const y = baselineOf(tlm, ctm);
          if (lineY === null || Math.abs(y - lineY) > BASELINE_EPS) breakLine();
          else judgeGap(deviceX(tlm));
          penToLine();
          break;
        }
        case "T*":
          tlm = matMul([1, 0, 0, 1, 0, -leading], tlm);
          breakLine();
          penToLine();
          break;
        default:
          break;
      }
      stack.length = 0;
    }
  };

  // A Form XObject is painted as ISO 32000-1 §8.10.1 says: the state saved, its matrix applied, its content run with
  // its own resources (the enclosing ones when it has none), the state restored. The baseline and the ink are held in
  // device space and are not restored. A form past the depth or in a cycle is not entered: the bytes its text
  // operators carry are counted; an undecodable form is stated with no count, since whether it held text is unknown.
  const paintForm = async (name: string | null, depth: number, chain: readonly number[]): Promise<void> => {
    const ref = name !== null && curXObjects ? curXObjects[name] : undefined;
    const st = ref !== undefined ? doc.resolve(ref) : null;
    if (!isStream(st)) return;
    const sub = nameOfIn(doc, st.dict.Subtype);
    if (sub === "Image") paintsImage = true;
    if (sub !== "Form") return;
    const key = isRef(ref) ? ref.n : null;
    let data = key !== null ? formData.get(key) : undefined;
    if (data === undefined) {
      data = await doc.streamDecoded(st);
      // One that doesn't decode doesn't the next time either.
      const size = data?.length ?? 0;
      if (key !== null && formBytesHeld + size <= pageBound) {
        formData.set(key, data);
        formBytesHeld += size;
      }
    }
    if (data) grow(data.length);
    if (!data) {
      doc.noteOnce("form-stream-undecodable", false);
      mark("form-stream-undecodable", null, "", 0);
      return;
    }
    doc.objs.spendStream(data.length * TOKENIZE_COST);
    // A form in a cycle paints what is painted already; what one past the depth, or too heavy, paints isn't known.
    const isAgain = key !== null && chain.includes(key);
    const entered = isAgain || depth >= FORM_DEPTH_LIMIT ? null : scope.enter(st);
    if (entered === null) {
      const { shown, paints } = unreadIn(tokenize(data));
      if (shown > 0 || (paints && !isAgain)) mark("form-text-unread", null, "", shown);
      if (!isAgain && depth < FORM_DEPTH_LIMIT) doc.noteHeavy();
      return;
    }
    const outer = {
      state: textState(),
      curFontDict,
      curXObjects,
      curStates,
      tlm,
      tmat,
      penKnown,
      savedBefore,
    };
    savedBefore = saved.length;
    ctm = matMul(matrixOf(doc, st.dict.Matrix) ?? IDENTITY, ctm);
    const formRes = entered.resources;
    if (formRes) {
      curFontDict = doc.dictOf(formRes.Font);
      curXObjects = doc.dictOf(formRes.XObject);
      curStates = doc.dictOf(formRes.ExtGState);
    }
    try {
      await run(tokenize(data), depth + 1, key !== null ? [...chain, key] : chain);
    } finally {
      expanded -= SAVED_WEIGHT * (saved.length - savedBefore);
      saved.length = savedBefore;
      giveBack(outer.state);
      ({ curFontDict, curXObjects, curStates, tlm, tmat, penKnown, savedBefore } = outer);
      scope.leave(entered.held);
    }
  };

  doc.objs.spendStream(content.data.length * TOKENIZE_COST);
  try {
    await run(tokenize(content.data), 0, []);
  } catch (e) {
    if (!(e instanceof PageOverBound)) throw e;
    return {
      text: "",
      undetermined: [
        { ...marker(pageIdx, "page-over-bound"), size: e.size, bound: e.bound, key: "limit.pdf.page_content" },
      ],
      placed: null,
      lines: null,
    };
  }
  if (joinsUnjudged > 0) undetermined.push(marker(pageIdx, "word-gap-undetermined", null, "", joinsUnjudged));

  const text = pieces
    .join()
    .replace(/\n{2,}/g, "\n")
    .replace(/^\n+|\n+$/g, "");

  // A page that bears no text and paints an image is named: a page with no font resource cannot show a glyph, and one
  // whose fonts are never used shows none (`false`, never an undetermined `null`). A blank page says nothing, and so
  // does one whose resources declare an image it never paints.
  if (!text.length && !undetermined.length && paintsImage && (!fontDict || (await showsText(doc, pageMap)) === false)) {
    undetermined.push(marker(pageIdx, "no-text-layer"));
  }
  // What a stream that wasn't read shows is on the page all the same, and where isn't known.
  const isShort = undetermined.some(({ reason }) => STREAM_UNREAD.has(reason));
  return {
    text,
    undetermined,
    placed:
      pieceArray && !(isShort && text === "")
        ? { pieces: pieceArray.items, boxes, undecodedCenters, unpositioned: unpositioned + (isShort ? 1 : 0) }
        : null,
    lines: places.of(text),
  };
}

/** The marks of a page that say a stream which may show text on it was not read. */
const STREAM_UNREAD: ReadonlySet<Marker["reason"]> = new Set([
  "content-stream-undecodable",
  "content-stream-unresolvable",
  "form-stream-undecodable",
  "form-text-unread",
]);

/** A page reading that failed for a reason not foreseen. */
export const failedPage = (doc: PdfDoc, page: number): PageReading => {
  doc.note("text-extraction-error", false);
  return { text: "", undetermined: [marker(page, "text-extraction-error")], placed: null, lines: null };
};

/** A page whose object does not resolve: unread, never blank. */
export const unreadablePage = (page: number): PageReading => ({
  text: "",
  undetermined: [marker(page, "page-unreadable")],
  placed: null,
  lines: null,
});

/** The one document-level marker an encrypted document is read as: no page walked, no ciphertext read as text. */
export const encryptedMarker = (): Marker => marker(null, "encrypted");

/** A whole document's tier-1 text; `onPlaced` is handed the placed glyphs of each page in `linkPages` as it is read,
 *  and they are dropped after, so a long document never holds more than one page's. */
export async function extractText(
  doc: PdfDoc,
  onPlaced: (page: number, placed: Placed) => void,
  linkPages: ReadonlySet<number>,
): Promise<DocumentText & { pages: PageText[]; undetermined: Marker[] }> {
  const producer = readProducer(doc);
  if (doc.isEncrypted()) {
    doc.note("encrypted", false);
    return {
      document: "",
      pages: [],
      undetermined: [encryptedMarker()],
      counts: { chars: 0, undetermined: 1 },
      producer,
    };
  }
  const fontCache = new FontCache();
  const pages: PageText[] = [];
  const all: Marker[] = [];
  for (let idx = 0; idx < doc.pageCount; idx++) {
    let res: PageReading;
    try {
      const pageMap = doc.pageDict(idx);
      res = pageMap ? await extractPageText(doc, idx, pageMap, fontCache, linkPages.has(idx)) : unreadablePage(idx);
    } catch {
      res = failedPage(doc, idx);
    }
    pages.push({ page: idx, text: res.text, undetermined: res.undetermined });
    if (res.placed && linkPages.has(idx)) onPlaced(idx, res.placed);
    for (const one of res.undetermined) all.push(one);
  }
  let document = "";
  for (const p of pages) if (p.text.length) document = document.length ? `${document}\n${p.text}` : p.text;
  return { document, pages, undetermined: all, counts: { chars: document.length, undetermined: all.length }, producer };
}

/** The shown text of a page as glyphs: its non-white-space code points. */
export function glyphCount(text: string): number {
  let n = 0;
  for (const ch of text) if (!/\s/u.test(ch)) n++;
  return n;
}
