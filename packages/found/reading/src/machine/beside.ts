// What a PDF holds beside its text, gathered from the ranges as they are read and given out with the pieces: each link
// and active part once, though a page is asked for again by halves, and an end that says what was not looked for.

import type { DocumentProperties, Unread } from "@civicsmith/found-formats";
import type { Sha256Hex } from "@civicsmith/found-formats-container";
import type { ActiveItem, PdfLink, PdfMetadata, PdfRangeReading } from "@civicsmith/found-formats-pdf";
import type { PdfPageExtent, Rect } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { ReadActive, ReadLink } from "../../contract.ts";
import type { PdfBeside, Reading, StoredStructure } from "./state.ts";

const { piece_units, piece_bytes } = readBounds.reading;

export const emptyBeside: PdfBeside = {
  links: [],
  active: [],
  unread: [],
  properties: null,
  through: 0,
  looked: 0,
  wholeSeen: false,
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

/** The most characters the items of one range take in the state. A file may name one long address from every link, which
 *  is short in the file and long wherever each link is written with its own. */
const ROOM_CHARS = 4 * piece_bytes.standard;

const charsOf = (item: ReadLink | ReadActive | Unread): number =>
  Object.values(item).reduce((n: number, value) => n + (typeof value === "string" ? value.length : 0), ITEM_CHARS);

/** What of `misses` was left out for want of room, stated. */
// canon:8ghvb1 — Undetermined is a first-class answer
const leftOut = (count: number, misses: "links" | "active", page: number | null): readonly Unread[] =>
  count === 0
    ? []
    : [
        {
          code: "part-unreadable",
          textLost: false,
          apart: false,
          misses: [misses],
          part: null,
          at: page === null ? null : placeOf(page),
          detail: "over-limit",
          count,
        },
      ];

/** Takes what a range tells beside its text: of its pages before `through`, those no range before told of, and, once, of
 *  the document whole. */
export function gathered(before: PdfBeside, range: PdfRangeReading, through: number): PdfBeside {
  const from = Math.max(before.through, range.from);
  const isWhole = !before.wholeSeen && range.active !== null;
  let room = ROOM_CHARS;
  const fits = (item: ReadLink | ReadActive): boolean => {
    room -= charsOf(item);
    return room >= 0;
  };
  const active = isWhole ? (range.active ?? []).flatMap(activeOf) : [];
  const links = range.links
    .filter(({ source }) => (source === null ? isWhole : source.page >= from && source.page < through))
    .map(linkOf);
  const activeKept = active.filter(fits);
  const linksKept = links.filter(fits);
  return {
    ...before,
    links: [...before.links, ...linksKept],
    active: [...before.active, ...activeKept],
    unread: [
      ...before.unread,
      ...leftOut(active.length - activeKept.length, "active", null),
      ...leftOut(links.length - linksKept.length, "links", from),
    ],
    through: Math.max(before.through, through),
    looked:
      before.looked +
      range.text.pages.filter(
        ({ page, undetermined }) =>
          page >= from && page < through && !undetermined.some(({ reason }) => reason === "page-unreadable"),
      ).length,
    wholeSeen: before.wholeSeen || isWhole,
  };
}

// ---- giving out ----

/** Whether something waits that no piece has given yet. */
export const isWaiting = ({ beside }: Reading): boolean =>
  beside !== null && beside.links.length + beside.active.length + beside.unread.length > 0;

/** The next piece of what is gathered, with the end where every page was reached and nothing is left; and the reading
 *  without it. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export function nextBeside(reading: Reading): {
  readonly structure: StoredStructure | null;
  readonly beside: PdfBeside | null;
} {
  const { beside, facts, at, pageCount } = reading;
  if (beside === null) return { structure: null, beside };
  let items: number = piece_units.standard;
  let chars: number = piece_bytes.standard;
  const next = <T extends ReadLink | ReadActive | Unread>(list: readonly T[]): readonly T[] => {
    let n = 0;
    for (; n < list.length && items > 0; n++) {
      const size = charsOf(list[n] as T);
      // One larger than a piece is a piece alone.
      if (size > chars && items < piece_units.standard) {
        items = 0;
        break;
      }
      items--;
      chars -= size;
    }
    return list.slice(0, n);
  };
  const links = next(beside.links);
  const active = next(beside.active);
  const unread = next(beside.unread);
  const left: PdfBeside = {
    ...beside,
    links: beside.links.slice(links.length),
    active: beside.active.slice(active.length),
    unread: beside.unread.slice(unread.length),
  };
  const isEnd = at.at === "pictures" && !isWaiting({ ...reading, beside: left });
  if (!isEnd && links.length + active.length + unread.length === 0) return { structure: null, beside: left };
  if (facts === null) throw new Error("a PDF with no facts");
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
              ...(beside.wholeSeen && beside.looked === pageCount ? [] : (["links"] as const)),
              ...(beside.wholeSeen ? [] : (["active"] as const)),
            ],
          }
        : null,
    },
    beside: isEnd ? null : left,
  };
}
