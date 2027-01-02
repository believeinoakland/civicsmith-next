// The readings: a whole document, refused first when it would not fit a reader's memory, and a document opened once
// and read by ranges of pages whose union is the whole reading's pages.

import type {
  ActiveItem,
  LinkCounts,
  Marker,
  NotAPdf,
  OpenedPdf,
  OpenOptions,
  PageBoxes,
  PageRange,
  PageText,
  PdfLink,
  PdfMetadata,
  PdfRangeReading,
  PdfReading,
  PdfUnreadable,
  Producer,
  TooLargeToRead,
} from "../contract.ts";
import { activeChecked, activeSliced } from "./active.ts";
import { getBound, RANGE_LINKS_MAX } from "./bounds.ts";
import { loadPdf, loadPdfYielding, type PdfDoc, pdfVersion, tickOf } from "./document.ts";
import { FontCache } from "./fonts.ts";
import { ImageList, type ImagesListed, type MarkablePage, markImages } from "./images.ts";
import { laidWords } from "./laid.ts";
import {
  type AttachedFile,
  anchored,
  attachedFiles,
  fileLinks,
  linkCount,
  linkReading,
  noteLinksUnread,
  otherFiles,
  pageLinks,
  readLinks,
} from "./links.ts";
import { readMetadata } from "./metadata.ts";
import { toNotes } from "./notes.ts";
import { type PageContent, pageBoxes, pageBoxSteps, pageContent, showsText } from "./pages.ts";
import { readProducer } from "./producer.ts";
import {
  encryptedMarker,
  extractPageText,
  extractText,
  failedPage,
  glyphCount,
  type PageReading,
  type Placed,
  type Slicer,
  slicerOf,
  unreadablePage,
} from "./text.ts";

/** Bytes that are not a PDF, refused; null for a PDF. */
function refusalOf(bytes: unknown): NotAPdf | null {
  if (!(bytes instanceof Uint8Array)) return { ok: false, code: "not-bytes" };
  if (pdfVersion(bytes) === null) return { ok: false, code: "not-a-pdf" };
  return null;
}

// The memory a whole reading needs, in MB, measured under workerd as the smallest old space a reading completes in,
// plus the file's bytes: an idle isolate, and a share of the answer and the tables for each page, more for one that
// shows text. Text pages of 120 lines, 1,000 / 2,000 / 3,500 of them: 66 / 98 / 152 MB measured, the rule 61 / 97 / 150.
const READ_BASE_MB = 25;
const READ_PAGE_MB = 0.031;
const READ_BARE_PAGE_MB = 0.006;
const READ_SAMPLE_PAGES = 16;
const readingNeedMb = (pages: number, bytes: number, textShare: number): number =>
  READ_BASE_MB + bytes / 1048576 + pages * (READ_BARE_PAGE_MB + (READ_PAGE_MB - READ_BARE_PAGE_MB) * textShare);
// A second term for pages of more text than the first was measured on, by the characters a sample shows: 1,000 and
// 2,000 pages of 120 lines, 1,500 of 200, 3,500 of 40 and 3,000 of 80 measured 63 / 96 / 112 / 72 / 98, the term
// 63 / 97 / 113 / 68 / 98. Asked only of a document of more pages than a file under the byte ceiling could fill.
const READ_BASE_DENSE_MB = 29;
const READ_PAGE_DENSE_MB = 0.001;
const READ_MCHAR_MB = 1.8;
const READ_SAMPLE_FROM = 64;
const denseNeedMb = (pages: number, bytes: number, mchars: number): number =>
  READ_BASE_DENSE_MB + bytes / 1048576 + pages * READ_PAGE_DENSE_MB + mchars * READ_MCHAR_MB;

/** The pages a sample of up to READ_SAMPLE_PAGES reads, evenly spaced. */
const sampled = (n: number): number[] => {
  const k = Math.min(READ_SAMPLE_PAGES, n);
  return Array.from({ length: k }, (_, i) => (k === 1 ? 0 : Math.round((i * (n - 1)) / (k - 1))));
};

/** Runs `fn` and leaves the document's notes as they were: a sample must not change the reading that follows. */
async function quietly<T>(doc: PdfDoc, fn: () => Promise<T>): Promise<T> {
  const notes = doc.notes.length;
  const noted = new Set(doc.trailingNoted);
  try {
    return await fn();
  } finally {
    doc.notes.length = notes;
    doc.trailingNoted = noted;
  }
}

// The share of pages that show text, from a sample; a page that cannot be told counts as text.
async function sampledTextShare(whole: PdfDoc): Promise<number> {
  const pages = sampled(whole.pageCount);
  if (!pages.length) return 0;
  return quietly(whole, async () => {
    const doc = whole.within();
    let showing = 0;
    for (const idx of pages) {
      let shows: boolean | null;
      try {
        shows = await showsText(doc, doc.pageDict(idx));
      } catch {
        shows = null;
      }
      if (shows !== false) showing++;
    }
    return showing / pages.length;
  });
}

// The million characters the document's pages show, from a sample read as the reading reads them; a page the sample
// cannot read counts as the largest it did.
async function sampledMChars(whole: PdfDoc): Promise<number> {
  const pages = sampled(whole.pageCount);
  if (!pages.length) return 0;
  return quietly(whole, async () => {
    const doc = whole.within();
    const fontCache = new FontCache();
    let total = 0;
    let most = 0;
    let unread = 0;
    for (let i = 0; i < pages.length; i++) {
      const pageMap = whole.pageDict(pages[i]!);
      let chars: number | null = null;
      if (pageMap) {
        try {
          const got = await extractPageText(doc, i, pageMap, fontCache, false);
          chars = got.text.length + got.undetermined.reduce((c, m) => c + (Number.isFinite(m.count) ? m.count : 0), 0);
        } catch {
          chars = null;
        }
      }
      if (chars === null) {
        unread++;
        continue;
      }
      total += chars;
      most = Math.max(most, chars);
    }
    return (((total + unread * most) / pages.length) * doc.pageCount) / 1e6;
  });
}

/** The document's list of markers after page markers were added: every page's in page order, then the document's. */
function restated(pages: readonly MarkablePage[], undetermined: readonly Marker[]): Marker[] {
  return [...pages.flatMap((p) => p.undetermined), ...undetermined.filter((m) => m.page === null)];
}

/** A reading's images as it states them: every page's, or none with why. */
const statedImages = ({ images, why }: ImagesListed): Pick<PdfReading, "images" | "imagesWhy"> =>
  why === null ? { images } : { images: null, imagesWhy: why };

/** What can act, with a part unread where the reading was held to its bound: what it didn't reach may act too. */
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
function toldShort(doc: PdfDoc, active: readonly ActiveItem[]): readonly ActiveItem[] {
  const isShort = doc.notes.some((note) => note.startsWith("over-bound:work_bytes"));
  if (!isShort || active.some(({ kind, detail }) => kind === "unread" && detail === "over-bound")) return active;
  return [...active, { kind: "unread", where: null, detail: "over-bound" }];
}

const UNREADABLE: PdfUnreadable = Object.freeze({ ok: false, code: "pdf-unreadable" });

export async function readPdf(bytes: unknown): Promise<PdfReading | NotAPdf | TooLargeToRead | PdfUnreadable> {
  const refused = refusalOf(bytes);
  if (refused) return refused;
  try {
    return await wholeReading(bytes as Uint8Array);
  } catch {
    return UNREADABLE;
  }
}

// canon:pwc60v — A Worker has a 128 MB memory ceiling
async function wholeReading(b: Uint8Array): Promise<PdfReading | TooLargeToRead> {
  const version = pdfVersion(b) ?? "";
  const doc = await loadPdf(b);
  const limit = getBound("need_mb");
  let textShare = 1;
  let need = readingNeedMb(doc.pageCount, b.length, textShare);
  if (need > limit) {
    textShare = doc.isEncrypted() ? 0 : await sampledTextShare(doc);
    need = readingNeedMb(doc.pageCount, b.length, textShare);
  }
  if (need <= limit && doc.pageCount > READ_SAMPLE_FROM && !doc.isEncrypted()) {
    need = Math.max(need, denseNeedMb(doc.pageCount, b.length, await sampledMChars(doc)));
  }
  if (need > limit) {
    return {
      ok: false,
      code: "too-large-to-read",
      final: true,
      key: "limit.pdf.need_mb",
      version,
      pages: doc.pageCount,
      bytes: b.length,
      // Rounded up, so a need over the limit never reads as within it.
      needMb: Math.ceil(need),
      limitMb: limit,
      textShare,
    };
  }

  // While what the links were looked for in is at hand. Where that alone spent its bound, nothing more is read for it.
  const laying = doc.within();
  const laid = new Map<number, Marker>();
  const raw = await readLinks(doc, async (page, part) => {
    const mark = await laidWords(part.objs.isSpent ? part : laying, page, null);
    if (mark !== null) laid.set(page, mark);
  });
  const counts = { anchor: 0, intra: 0, deferred: 0, refused: 0, undetermined: 0 } satisfies Record<
    keyof LinkCounts,
    number
  >;
  for (const l of raw) counts[l.partition]++;
  const placedOf = new Map<number, Placed>();
  const linkPages = new Set(raw.flatMap((l) => (l.source ? [l.source.page] : [])));
  const reading = doc.within();
  const text = await extractText(reading, (idx, placed) => placedOf.set(idx, placed), linkPages);
  const links: PdfLink[] = [];
  const anchoring = doc.within();
  for (const l of raw)
    links.push(await anchored(anchoring, l, l.source ? (placedOf.get(l.source.page) ?? null) : null, null));
  placedOf.clear();

  const picturing = doc.within();
  const listed = new ImageList(picturing);
  if (!doc.isEncrypted()) for (let idx = 0; idx < doc.pageCount; idx++) await listed.add(idx);
  const pages: MarkablePage[] = text.pages.map((p) => ({
    page: p.page,
    text: p.text,
    undetermined: [...p.undetermined, ...(laid.has(p.page) ? [laid.get(p.page)!] : [])],
  }));
  let undetermined = laid.size > 0 ? restated(pages, text.undetermined) : text.undetermined;
  const boxing = doc.within();
  if (markImages(boxing, pages, listed)) undetermined = restated(pages, undetermined);
  const metadata = readMetadata(boxing);
  const boxes = pageBoxes(boxing);
  for (const part of [reading, anchoring, picturing, boxing]) part.noteSpent(false);
  const active = activeChecked(doc);
  return {
    ok: true,
    version,
    pages: doc.pageCount,
    links,
    counts,
    text: { ...text, pages, undetermined, counts: { chars: text.counts.chars, undetermined: undetermined.length } },
    ...statedImages(listed),
    pageBoxes: boxes,
    active: toldShort(doc, active),
    metadata,
    notes: toNotes(doc.notes, doc.losing),
  };
}

/** What an opened document keeps between ranges: the notes its open made, the document-level members a range
 *  carries, and a page's content decoded ahead when `maxBytes` stopped before it. */
interface OpenState {
  readonly doc: PdfDoc;
  readonly openNotes: readonly string[];
  readonly openNoted: ReadonlySet<number>;
  level: { metadata: PdfMetadata; pageBoxes: PageBoxes | null; producer: Producer; notes: string[] } | null;
  peek: { idx: number; content: PageContent } | null;
  /** What the whole can act by, with the notes its looking made. */
  active: { readonly items: readonly ActiveItem[]; readonly notes: readonly string[] } | null;
}

const stateOf = (doc: PdfDoc): OpenState => ({
  doc,
  openNotes: doc.notes.slice(),
  openNoted: new Set(doc.trailingNoted),
  level: null,
  peek: null,
  active: null,
});

const wholeNumber = (v: unknown, fallback: number): number => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? n : fallback;
};

// One range of an opened document's pages. The notes are the open's again at each range's start, then the range's own.
async function readRange(state: OpenState, range: PageRange, sl: Slicer | null): Promise<PdfRangeReading> {
  const doc = state.doc;
  doc.notes = state.openNotes.slice();
  doc.trailingNoted = new Set(state.openNoted);
  const total = doc.pageCount;
  const from = Math.max(0, wholeNumber(range?.from, 0));
  const asked = range?.count !== undefined ? wholeNumber(range.count, total) : total;
  const maxBytes = range?.maxBytes;
  const limited = typeof maxBytes === "number" && Number.isFinite(maxBytes) && maxBytes > 0 && total > 0;
  const count = Math.max(0, Math.min(asked, total - from));
  const encrypted = doc.isEncrypted();
  const pages: PageText[] = [];
  const lines: PageReading["lines"][] = [];
  const undetermined: Marker[] = [];
  const links: PdfLink[] = [];
  // What the pages show, what they link to, and the files of the whole are each held to a bound of their own.
  const [showing, linked, filing] = [doc.within(), doc.within(), doc.within()];
  const listed = new ImageList(showing, sl);
  const linking = linkReading(doc, sl);
  // The files attached to the whole document stand on no page: the range with its first page gives them, as links of
  // that page, so they count towards where the range ends. What the whole can act by comes with them.
  const isFirst = from === 0 && (count > 0 || total === 0);
  const files: readonly AttachedFile[] = !encrypted && isFirst ? await attachedFiles(filing, sl) : [];
  // Any other file in the document is told with them, whatever page or object names it.
  const others = !encrypted && isFirst ? await otherFiles(filing, sl) : [];
  const attached = files.length + others.length;
  let chars = 0;
  if (encrypted && count > 0) {
    doc.note("encrypted", false);
    undetermined.push(encryptedMarker());
  } else if (count > 0) {
    const fontCache = new FontCache();
    let spent = 0;
    for (let idx = from; idx < from + count; idx++) {
      const { linked: made, isShort } = await linkCount(linked, idx, sl);
      if (pages.length > 0 && made > 0 && attached + links.length + made > RANGE_LINKS_MAX) break;
      const noted = { notes: doc.notes.length, trailing: new Set(doc.trailingNoted) };
      let given: PageContent | null = null;
      let res: PageReading;
      try {
        const pageMap = showing.pageDict(idx);
        if (!pageMap) res = unreadablePage(idx);
        else {
          // With `maxBytes` the page's decoded size is known before it is built, so the range stops before the page that
          // would pass it (after at least one) and a heavy page among light ones is a range of its own.
          if (limited) {
            given = state.peek?.idx === idx ? state.peek.content : await pageContent(showing, pageMap);
            state.peek = null;
            const size = given.over ? given.over.size : given.data.length;
            if (pages.length > 0 && spent + size > maxBytes) {
              state.peek = showing.objs.isSpent ? null : { idx, content: given };
              break;
            }
            spent += size;
          }
          res = await extractPageText(showing, idx, pageMap, fontCache, made > 0, given, sl);
        }
      } catch {
        res = failedPage(doc, idx);
      }
      // The images of the range's own pages give their markers as the whole reading gives them. A page that would pass
      // what one reading lists begins a range of its own, where nothing before it counts against it.
      const isListed = await listed.add(idx, pages.length > 0);
      const mine: PdfLink[] = [];
      if (isListed) {
        if (isShort) noteLinksUnread(doc);
        if (made > 0)
          for (const l of await pageLinks(linked, idx, linking)) mine.push(await anchored(linked, l, res.placed, sl));
        const laid = await laidWords(linked, idx, sl);
        if (laid !== null) res = { ...res, undetermined: [...res.undetermined, laid] };
      }
      // So does one at which the bound on the work of this range is spent.
      const isSpent = showing.objs.isSpent || linked.objs.isSpent;
      if (!isListed || (isSpent && pages.length > 0)) {
        if (isListed) listed.drop(idx);
        doc.notes.length = noted.notes;
        doc.trailingNoted = noted.trailing;
        if (given !== null && !isSpent) state.peek = { idx, content: given };
        break;
      }
      pages.push({ page: idx, text: res.text, undetermined: res.undetermined });
      lines.push(res.lines);
      for (const one of res.undetermined) undetermined.push(one);
      for (const l of mine) links.push(l);
      if (res.text.length) chars += (chars ? 1 : 0) + res.text.length;
      if (isSpent) {
        for (const part of [showing, linked]) part.noteSpent(false);
        break;
      }
    }
  }
  for (const l of await fileLinks(filing, files, others, linking)) links.push(await anchored(filing, l, null, sl));
  filing.noteSpent(false);
  const markable: MarkablePage[] = pages.map((p) => ({
    page: p.page,
    text: p.text,
    undetermined: [...p.undetermined],
  }));
  let marks = undetermined;
  const marking = doc.within();
  if (markImages(marking, markable, listed)) marks = restated(markable, undetermined);
  marking.noteSpent(false);
  // What a reading stores of the document and not of its text, so the union of the ranges loses none of it.
  if (!state.level) {
    const from0 = doc.notes.length;
    const boxing = doc.within();
    let boxes: PageBoxes | null;
    if (sl) {
      const steps = pageBoxSteps(boxing);
      for (;;) {
        const r = steps.next();
        if (r.done) {
          boxes = r.value;
          break;
        }
        await sl.go();
      }
    } else boxes = pageBoxes(boxing);
    const metadata = readMetadata(boxing);
    const producer = readProducer(boxing);
    boxing.noteSpent(false);
    state.level = { metadata, pageBoxes: boxes, producer, notes: doc.notes.slice(from0) };
  } else for (const n of state.level.notes) doc.note(n, doc.losing.has(n));
  // Every object is examined for it, so a first range asked for again takes what the one before it found.
  let active: readonly ActiveItem[] | null = null;
  if (isFirst && state.active !== null) {
    active = state.active.items;
    for (const n of state.active.notes) doc.note(n, doc.losing.has(n));
  } else if (isFirst) {
    const before = doc.notes.length;
    active = await activeSliced(doc, sl);
    state.active = { items: active, notes: doc.notes.slice(before) };
  }
  if (active !== null) active = toldShort(doc, active);
  let glyphs = 0;
  let words = 0;
  for (const pg of pages) {
    glyphs += glyphCount(pg.text);
    words += (pg.text.match(/\S+/gu) ?? []).length;
    if (sl) await sl.add(Math.ceil(pg.text.length / 64));
  }
  return {
    ok: true,
    pages: total,
    from,
    count: encrypted ? 0 : pages.length,
    text: { pages: markable, lines, undetermined: marks, counts: { chars, undetermined: marks.length } },
    notes: toNotes(doc.notes, doc.losing),
    metadata: state.level.metadata,
    pageBoxes: state.level.pageBoxes,
    links,
    active,
    ...statedImages(listed),
    ...(listed.why === null || encrypted ? {} : { imagesListed: listed.images }),
    ...(listed.placed.size === 0 ? {} : { picturesPlaced: [...listed.placed.values()] }),
    producer: state.level.producer,
    textGlyphs: glyphs,
    wordsTotal: words,
    ...(encrypted && count > 0 ? { final: true as const } : {}),
  };
}

export async function readPdfRange(
  bytes: unknown,
  range: PageRange,
): Promise<PdfRangeReading | NotAPdf | PdfUnreadable> {
  const refused = refusalOf(bytes);
  if (refused) return refused;
  try {
    return await readRange(stateOf(await loadPdf(bytes as Uint8Array)), range, null);
  } catch {
    return UNREADABLE;
  }
}

export async function openPdfRange(
  bytes: unknown,
  options?: OpenOptions,
): Promise<OpenedPdf | NotAPdf | PdfUnreadable> {
  const refused = refusalOf(bytes);
  if (refused) return refused;
  const yieldNow = typeof options?.yieldNow === "function" ? options.yieldNow : null;
  let doc: PdfDoc;
  try {
    doc = yieldNow ? await loadPdfYielding(bytes as Uint8Array, yieldNow) : await loadPdf(bytes as Uint8Array);
  } catch {
    return UNREADABLE;
  }
  const state = stateOf(doc);
  // The opened document's notes and the page decoded ahead belong to one range at a time: ranges asked for at once
  // wait their turn, so each answer is the one it would be alone.
  let turn: Promise<unknown> = Promise.resolve();
  return {
    ok: true,
    pages: doc.pageCount,
    notes: toNotes(state.openNotes, state.doc.losing),
    range: (range) => {
      const mine = turn.then(async () => {
        try {
          return await readRange(state, range, yieldNow ? slicerOf(tickOf(yieldNow)) : null);
        } catch {
          return UNREADABLE;
        }
      });
      turn = mine;
      return mine;
    },
  };
}
