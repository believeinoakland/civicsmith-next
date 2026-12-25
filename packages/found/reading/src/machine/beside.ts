// What a PDF holds beside its text, gathered from the ranges as they are read and given out with the pieces: each link
// and active part once, though a page is asked for again, and an end that says what was not looked for. No more is held
// than one piece gives: of a range that has more, the rest is asked for again.

import type { DocumentProperties, Unread } from "@civicsmith/found-formats";
import type { Sha256Hex } from "@civicsmith/found-formats-container";
import type { ActiveItem, PdfLink, PdfMetadata, PdfRangeReading } from "@civicsmith/found-formats-pdf";
import type { PdfPageExtent, Rect } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { LadderPage, ReadActive, ReadLink } from "../../contract.ts";
import type { PdfBeside, Reading, StoredStructure } from "./state.ts";

const { piece_units, piece_bytes } = readBounds.reading;

export const emptyBeside: PdfBeside = {
  links: [],
  active: [],
  unread: [],
  properties: null,
  through: 0,
  looked: 0,
  linksShort: false,
  wholeSeen: false,
  rest: { links: null, whole: null },
};

export const propertiesOf = (metadata: PdfMetadata): DocumentProperties | null =>
  metadata && {
    creator: metadata.author ?? null,
    // A PDF does not say who changed it last, nor how often.
    lastModifiedBy: null,
    created: metadata.created ?? null,
    modified: metadata.modified ?? null,
    title: metadata.title ?? null,
    revision: null,
  };

/** Whether tier 1 reached the page in the file. */
export const isReached = ({ undetermined }: Pick<LadderPage, "undetermined">): boolean =>
  !undetermined.some(({ reason }) => reason === "page-unreadable");

// ---- one item, in the shape the lists have ----

const placeOf = (page: number, rect: Rect | null = null): PdfPageExtent => ({
  kind: "pdf-page",
  ref: `page ${page + 1}`,
  page,
  ...(rect === null ? {} : { rect, space: "user" }),
});

// canon:2c79mb — Every link is put in one of four partitions
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
function linkOf(link: PdfLink): ReadLink {
  const from = link.source && placeOf(link.source.page, link.source.rect);
  switch (link.partition) {
    case "anchor": {
      const { page, fragment, dest } = link.target;
      return { from, partition: "anchor", name: dest ?? fragment.replace(/^#/, ""), to: placeOf(page) };
    }
    case "intra": {
      const name = link.target.name ?? "";
      return { from, partition: "intra", sha256: link.target.sha256 as string as Sha256Hex, part: name, name };
    }
    case "undetermined": {
      const { why, dest, name, action } = link.target;
      return { from, partition: "undetermined", why, target: dest ?? name ?? action ?? null };
    }
    default:
      return { from, partition: link.partition, url: link.target.url };
  }
}

/** An active part, or none for the file's encryption, by which it cannot act: what that kept from being examined is
 *  a part unread. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
function activeOf(item: ActiveItem): readonly ReadActive[] {
  if (item.kind === "unread") return [{ kind: "unread", part: "", code: item.detail }];
  if (item.kind === "encryption") return [];
  return [{ kind: item.kind, part: `${item.where.object ?? ""}/${item.where.key}` }];
}

// ---- gathering ----

/** The characters an item takes beside those of its own texts. */
const ITEM_CHARS = 128;

const charsOf = (item: ReadLink | ReadActive): number =>
  Object.values(item).reduce((n: number, value) => n + (typeof value === "string" ? value.length : 0), ITEM_CHARS);

/** The room one piece has for what stands beside the text, less what waits for it already. An item larger than all of
 *  it is a piece alone. */
function roomBeside({ links, active }: PdfBeside): (item: ReadLink | ReadActive) => boolean {
  let items = 0;
  let chars = 0;
  const takes = (item: ReadLink | ReadActive): boolean => {
    const size = charsOf(item);
    if (items >= piece_units.standard || (items > 0 && chars + size > piece_bytes.standard)) return false;
    items++;
    chars += size;
    return true;
  };
  for (const item of [...links, ...active]) takes(item);
  return takes;
}

/** As many of the first of `list` as there is room for. */
function fitting<T extends ReadLink | ReadActive>(list: readonly T[], takes: (item: T) => boolean): readonly T[] {
  const end = list.findIndex((item) => !takes(item));
  return end < 0 ? list : list.slice(0, end);
}

/** Whether a range read the page. */
const holds = ({ from, count }: PdfRangeReading, page: number): boolean => page >= from && page < from + count;

/** Takes of a range what is still to be taken by `rest`, as far as one piece has room for it, and what is left then. */
function taken(before: PdfBeside, range: PdfRangeReading, rest: PdfBeside["rest"]): PdfBeside {
  const takes = roomBeside(before);
  let left = rest.links;
  const links: ReadLink[] = [];
  if (left !== null && holds(range, left.page)) {
    const { page, given } = left;
    const due = range.links.filter(({ source }) => source && source.page >= page && source.page < before.through);
    const past = Math.min(given, due.filter(({ source }) => source?.page === page).length);
    const now = due.slice(past);
    links.push(...fitting(now.map(linkOf), takes));
    const next = now[links.length]?.source?.page;
    if (next !== undefined) {
      const of = now.slice(0, links.length).filter(({ source }) => source?.page === next).length;
      left = { page: next, given: next === page ? past + of : of };
    } else {
      const end = range.from + range.count;
      left = end < before.through ? { page: end, given: 0 } : null;
    }
  }
  let { whole } = rest;
  let active: readonly ReadActive[] = [];
  if (whole !== null && range.active !== null) {
    const parts = range.active.flatMap(activeOf).slice(whole.active);
    active = fitting(parts, takes);
    const files = range.links.filter(({ source }) => source === null).slice(whole.files);
    const attached = active.length < parts.length ? [] : fitting(files.map(linkOf), takes);
    links.push(...attached);
    whole =
      active.length + attached.length < parts.length + files.length
        ? { active: whole.active + active.length, files: whole.files + attached.length }
        : null;
  }
  return {
    ...before,
    links: [...before.links, ...links],
    active: [...before.active, ...active],
    rest: { links: left, whole },
  };
}

/** Takes what a range tells beside its text: of its pages before `through`, those no range before told of, and, once, of
 *  the document whole. What one piece has no room for is left in the file, to be asked for again. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export function gathered(before: PdfBeside, range: PdfRangeReading, through: number): PdfBeside {
  const from = Math.max(before.through, range.from);
  const isWhole = !before.wholeSeen && range.active !== null;
  const { rest } = before;
  return taken(
    {
      ...before,
      through: Math.max(before.through, through),
      looked:
        before.looked +
        range.text.pages.filter((page) => page.page >= from && page.page < through && isReached(page)).length,
      // canon:8ghvb1 — Undetermined is a first-class answer
      linksShort: before.linksShort || range.notes.some(({ code, textLost }) => code === "links-unread" || textLost),
      wholeSeen: before.wholeSeen || isWhole,
    },
    range,
    {
      links: rest.links ?? (through > from ? { page: from, given: 0 } : null),
      whole: rest.whole ?? (isWhole ? { active: 0, files: 0 } : null),
    },
  );
}

// ---- what a range had more of ----

/** The pages to ask for again, for what of them is still to be given, or `null` where nothing is. */
export function restOf({ beside }: Reading): { readonly from: number; readonly count: number } | null {
  if (beside === null) return null;
  const { links, whole } = beside.rest;
  if (links !== null) return { from: links.page, count: beside.through - links.page };
  return whole && { from: 0, count: 1 };
}

/** Those pages where it is their turn: before any page further on is read, and before the pictures. An encrypted file's
 *  wait until the PDF worker has said whether it opens. */
export function restDue(reading: Reading): ReturnType<typeof restOf> {
  const { at, beside } = reading;
  const isTurn = at.at === "pictures" || (at.at === "pages" && at.from >= (beside?.through ?? 0));
  return isTurn ? restOf(reading) : null;
}

/** What was gathered, with more of what was left of the pages read before; what can't be had any more is stated. */
export function restTaken(before: PdfBeside, range: PdfRangeReading | null): PdfBeside {
  const { links, whole } = before.rest;
  const isGiven = links === null ? range?.active : range !== null && holds(range, links.page);
  if (range !== null && isGiven) return taken(before, range, before.rest);
  const misses: Unread["misses"] = links === null ? ["links", "active"] : ["links"];
  return {
    ...before,
    unread: [
      ...before.unread,
      {
        code: "part-unreadable",
        textLost: false,
        apart: false,
        misses,
        part: null,
        at: links && placeOf(links.page),
        detail: null,
        count: null,
      },
    ],
    linksShort: true,
    wholeSeen: before.wholeSeen && links !== null,
    rest: { links: null, whole: links === null ? null : whole },
  };
}

// ---- giving out ----

/** What is gathered, for the piece to be landed, with the end where every page was reached and nothing is left to ask
 *  for; and the reading without it. */
export function nextBeside(reading: Reading): {
  readonly structure: StoredStructure | null;
  readonly beside: PdfBeside | null;
} {
  const { beside, facts, at, pageCount } = reading;
  if (beside === null) return { structure: null, beside };
  const { links, active, unread } = beside;
  const isEnd = at.at === "pictures" && restOf(reading) === null;
  if (!isEnd && links.length + active.length + unread.length === 0) return { structure: null, beside };
  if (facts === null) throw new Error("a PDF with no facts");
  const isLinksWhole = beside.wholeSeen && beside.looked === pageCount && !beside.linksShort;
  return {
    structure: {
      ok: true,
      lists: { tables: [], named: [], images: [], links, envelope: [], active, unread },
      end: isEnd
        ? {
            facts,
            imagesWhy: null,
            properties: beside.properties,
            unestablished: [
              "tables",
              "named",
              "images",
              "envelope",
              ...(isLinksWhole ? [] : (["links"] as const)),
              ...(beside.wholeSeen ? [] : (["active"] as const)),
            ],
          }
        : null,
    },
    beside: isEnd ? null : { ...beside, links: [], active: [], unread: [] },
  };
}
