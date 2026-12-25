// The links of an agenda, each with where it stands in the text its reader was given: a paragraph, or words of a page.
// What a link leads to is never followed here.
import { type DocumentLink, openDocument, type StructureCursor } from "@civicsmith/found-formats";
import { openPdfRange, type PdfLink, pageSource, type Rect, readPdfRange } from "@civicsmith/found-formats-pdf";
import type { Extent } from "@civicsmith/found-passages";
import { unescapeHtml } from "@civicsmith/found-recognisers";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { readPublicAddress } from "@civicsmith/intake-addresses";
import { readForUse } from "@civicsmith/intake-file-safety";
import { linksOf, type PageLink } from "@civicsmith/intake-review";
import { besideOf, type TextHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { AT_END, type Range, type Spot, spotOf } from "./agenda.ts";
import { Unanswered } from "./running.ts";
import type { State } from "./state.ts";
import { grouped } from "./values.ts";

/** One link that may lead to a file: its own place, `null` where it has none; the paragraph it stands after where that
 *  is all that is told; where it may stand; the address it leads to, `null` where that couldn't be told; and the document
 *  held for it when the page was looked at, where `intake/review` says one. */
export type LinkAt = {
  readonly place: Extent | null;
  readonly after: Extent | null;
  readonly range: Range | null;
  readonly address: string | null;
  readonly target: Id<string> | null;
};
/** The links found, and whether all there are were looked at. */
export type LinksRead = { readonly links: readonly LinkAt[]; readonly all: boolean };

const place = (given: unknown): Extent | null => (given ?? null) as Extent | null;
/** An address as `intake/capture` writes one; as the document has it where it is no public one. */
function addressOf(url: string): string {
  const read = readPublicAddress(url);
  if (read.ok) return read.value;
  const web = /^[a-z][a-z0-9+.-]*:/i.test(url) ? null : readPublicAddress(`https://${url}`);
  return web?.ok === true ? web.value : url;
}
/** The whole of a paragraph; a link that shows nothing stands behind all of the one before it. */
const rangeOf = (from: Extent | null, after: Extent | null): Range | null => {
  const at = spotOf(from ?? after, 0);
  if (at === null) return null;
  const end: Spot = [at[0], AT_END, AT_END];
  return from === null ? [end, end] : [at, end];
};

// ---- an office file ----

function officeLinks(state: State, ctx: CallContext, document: Id<string>): LinksRead {
  const beside = besideOf(state.given.text, ctx, document, "link");
  if (!beside.ok) throw new Unanswered(beside.code);
  const links: LinkAt[] = [];
  for (const item of beside.value.items) {
    if (item.of !== "link" || (item.partition !== "deferred" && item.partition !== "undetermined")) continue;
    const from = place(item.from);
    const address = item.partition === "deferred" && item.target !== null ? addressOf(item.target) : null;
    links.push({ place: from, after: null, range: rangeOf(from, null), address, target: null });
  }
  return { links, all: beside.value.lookedFor };
}

// ---- a web page ----

/** A page's links as `intake/review` has them, which alone says which are a menu's; `null` where it lists none. */
async function pageLinks(state: State, ctx: CallContext, document: string): Promise<readonly PageLink[] | null> {
  const links: PageLink[] = [];
  for (let after: string | null = null; ; ) {
    const asked: { document: string; after: string | null; limit: number } = { document, after, limit: 200 };
    const page = await call(state.given.ops, ctx, linksOf, asked);
    if (!page.ok) {
      if (page.code === "page_over_bound" || page.code === "page_unreadable" || page.code === "not_a_page") return null;
      throw new Unanswered(page.code);
    }
    links.push(...page.value.items);
    after = page.value.next;
    if (after === null) return links;
  }
}
/** The links of the page's own file, each with the paragraph it stands in; `null` where they can't be listed. */
async function fileLinks(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): Promise<readonly DocumentLink[] | null> {
  const read = async (offset: number, length: number) => {
    const got = await readForUse(state.given.safety, ctx, document, null, { offset, length });
    if (!got.ok) throw new Unanswered(got.code);
    return got.value;
  };
  const { size } = await read(0, 1);
  const source = { size, read: async (offset: number, length: number) => (await read(offset, length)).bytes };
  const page = await openDocument(source, "html");
  if (!page.ok) return null;
  const links: DocumentLink[] = [];
  for (let cursor: StructureCursor | null = null; ; ) {
    const piece = await page.structurePiece(cursor);
    if (!piece.ok) return null;
    links.push(...piece.lists.links);
    if (piece.end !== null && piece.end.unestablished.includes("links")) return null;
    if (piece.next === null) return links;
    cursor = piece.next;
  }
}
/** The most characters of an address as written that `intake/review` gives. */
const WRITTEN = 8_192;
const writtenAs = (url: string): string => unescapeHtml(url).trim().slice(0, WRITTEN);
/** Each link of the page's file with what `intake/review` says of it: the two list the same links in the same order, so
 *  the nth link to an address in the one is the nth in the other. */
async function webLinks(state: State, ctx: CallContext, document: Id<string>): Promise<LinksRead> {
  const listed = await pageLinks(state, ctx, document);
  const placed = listed === null ? null : await fileLinks(state, ctx, document);
  if (listed === null || placed === null) return { links: [], all: false };
  const waiting = grouped(listed, ({ written }) => writtenAs(written));
  const links: LinkAt[] = [];
  for (const link of placed) {
    const url = link.partition === "deferred" || link.partition === "refused" ? link.url : null;
    const told = url === null ? undefined : waiting.get(writtenAs(url))?.shift();
    if (link.partition !== "deferred" && link.partition !== "undetermined") continue;
    // canon:07z5wt — Site furniture is a classification on a link, never a deletion
    if (told !== undefined && (told.furniture.furniture === true || told.partition === "refused")) continue;
    const [from, after] = [place(link.from), place(link.after)];
    const address = told?.address ?? null;
    links.push({ place: from, after, range: rangeOf(from, after), address, target: told?.target ?? null });
  }
  return { links, all: true };
}

// ---- a PDF ----

/** The links of some pages of a PDF, and the pages of which none could be told. A file over what is held whole is read a
 *  page at a time, cut out of it. */
async function pdfLinks(state: State, ctx: CallContext, document: Id<string>, pages: readonly number[]) {
  const read = async (offset: number, length: number) => {
    const got = await readForUse(state.given.safety, ctx, document, null, { offset, length });
    if (!got.ok) throw new Unanswered(got.code);
    return got.value;
  };
  const links: { readonly page: number; readonly link: PdfLink }[] = [];
  const unread: number[] = [];
  const most = boundOf("pdf", "bytes");
  const { size } = await read(0, 1);
  const whole = size <= most ? await openPdfRange((await read(0, size)).bytes) : null;
  if (whole !== null && !whole.ok) return { links, unread: pages };
  const source = { size, readRange: async (offset: number, length: number) => (await read(offset, length)).bytes };
  for (const page of pages) {
    const cut = whole === null ? await pageSource(source, page, { withoutPictures: true }) : null;
    const got =
      whole !== null
        ? await whole.range({ from: page, count: 1 })
        : cut?.ok === true
          ? await readPdfRange(cut.bytes, { from: 0, count: 1 })
          : null;
    if (got === null || !got.ok || got.final === true) unread.push(page);
    else for (const link of got.links) if (link.source !== null) links.push({ page, link });
  }
  return { links, unread };
}

type OnPage = { readonly rect: Rect; readonly words: string };
/** How an address's words stand on their page, whatever space parts them. */
const placesOf = (text: string, words: string): readonly (readonly [number, number])[] => {
  const parts = words
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return [...text.matchAll(new RegExp(parts.join("\\s+"), "g"))].map(({ index, 0: found }) => [
    index,
    index + found.length,
  ]);
};
const higher = (a: OnPage, b: OnPage): number => b.rect[3] - a.rect[3] || a.rect[0] - b.rect[0];
/** Where in a page's text each of its links stands. Links that show the same words, as a row of "View report", are told
 *  apart by their order down the page, and only where the words stand as often as the links and no other link of the page
 *  says that its text runs in another order than it is seen in; else each may stand at any of them. A link whose words
 *  couldn't be told, or aren't in the text, may stand anywhere on the page: `null`. */
export function onPage(text: string, links: readonly OnPage[]): readonly (readonly [number, number] | null)[] {
  const found = new Map<OnPage, { sure: readonly [number, number] | null; among: readonly [number, number] }>();
  for (const [words, same] of grouped(links, ({ words }) => words.trim().replace(/\s+/g, " "))) {
    const places = words === "" ? [] : placesOf(text, words);
    const [first, last] = [places[0], places.at(-1)];
    if (first === undefined || last === undefined) continue;
    const down = [...same].sort(higher);
    for (const [n, link] of down.entries())
      found.set(link, {
        sure: places.length === down.length ? (places[n] ?? null) : null,
        among: [first[0], last[1]],
      });
  }
  const sure = [...found].flatMap(([link, { sure }]) => (sure === null ? [] : [{ link, at: sure[0] }]));
  sure.sort((a, b) => higher(a.link, b.link));
  const runsDown = sure.every(({ at }, n) => n === 0 || at >= (sure[n - 1]?.at ?? 0));
  return links.map((link) => {
    const one = found.get(link);
    if (one === undefined) return null;
    return runsDown && one.sure !== null ? one.sure : one.among;
  });
}

/** The words of each page of a PDF, as its units join, and the spot that each of their characters stands at. */
export type PageWords = { readonly text: string; readonly spot: (offset: number) => Spot };

async function pdfLinksAt(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  pages: readonly number[],
  wordsOn: (page: number) => PageWords,
): Promise<LinksRead> {
  const { links, unread } = await pdfLinks(state, ctx, document, pages);
  const read: LinkAt[] = unread.map((page) => ({
    place: { kind: "pdf-page", ref: `p. ${page + 1}`, page },
    after: null,
    range: [
      [page, 0, 0],
      [page, AT_END, AT_END],
    ],
    address: null,
    target: null,
  }));
  for (const [page, here] of grouped(links, (one) => one.page)) {
    const words = wordsOn(page);
    // A place inside the document, and an embedded file, lead to no file that has an address.
    const leading = here.flatMap(({ link }) =>
      link.partition === "deferred" || (link.partition === "undetermined" && link.target.dest === undefined)
        ? [{ link, rect: link.source?.rect ?? null, shows: link.anchor.why === null ? (link.anchor.text ?? "") : "" }]
        : [],
    );
    const seen = leading.map(({ rect, shows }) => ({
      rect: rect ?? ([0, 0, 0, 0] as const),
      words: rect === null ? "" : shows,
    }));
    const stand = onPage(words.text, seen);
    for (const [n, { link, rect }] of leading.entries()) {
      const at = stand[n] ?? null;
      read.push({
        place: { kind: "pdf-page", ref: `p. ${page + 1}`, page, ...(rect === null ? {} : { rect }) },
        after: null,
        range:
          at === null
            ? [
                [page, 0, 0],
                [page, AT_END, AT_END],
              ]
            : [words.spot(at[0]), words.spot(at[1])],
        address: link.partition === "deferred" ? addressOf(link.target.url) : null,
        target: null,
      });
    }
  }
  return { links: read, all: true };
}

/** The links of a document that may lead to files; of a PDF, those of the pages named. */
export async function linksRead(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  text: TextHeld,
  pages: readonly number[],
  wordsOn: (page: number) => PageWords,
): Promise<LinksRead> {
  const { format } = text.reading.profile.format;
  if (format === "html") return webLinks(state, ctx, document);
  if (format === "pdf") return pdfLinksAt(state, ctx, document, pages, wordsOn);
  return officeLinks(state, ctx, document);
}
