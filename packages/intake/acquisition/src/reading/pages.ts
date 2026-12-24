// What a page's account, and what a document holds beside its text, say in this package's form.
import {
  type ActivePart,
  type DocumentLink,
  type EnvelopeRead,
  type ListKind,
  type StructureLists,
  type Unread,
} from "@civicsmith/found-formats";
import type { MarkerReason, Note, PdfLink, PdfRangeReading } from "@civicsmith/found-formats-pdf";
import type { Extent, Rect } from "@civicsmith/found-passages";
import type { PageRecord } from "@civicsmith/found-reading";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { BESIDE_KINDS, type UnreadRow } from "../body.ts";
import { pageItem, wasOpened } from "../page-states.ts";
import { type PictureRow, pictureName } from "../pictures.ts";
import { asJson } from "../state.ts";
import { LAST_SEQ } from "../units.ts";

const pagePlace = (page: number): Extent => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });
const paintedPlace = (page: number, rect: Rect, at: number): Extent => ({
  kind: "image",
  ref: `page ${page + 1}, picture ${at + 1}`,
  page,
  rect,
});

// ---- what was not read ----

/** What a reader marks that is no character it failed on: a picture, or a gap between words it can't measure. */
const NO_CHARACTER: ReadonlySet<MarkerReason> = new Set([
  "no-text-layer",
  "image-content-unread",
  "image-content-undetermined",
  "image-unread",
  "images-undetermined",
  "word-gap-undetermined",
] as const);
/** The codes that say something is over a limit of its reader's or its worker's. */
const OVER_A_LIMIT: ReadonlySet<string> = new Set([
  ...["over-limit", "over-inline-bound", "tag-over-limit", "over-worker-bound", "page-over-bound"],
  ...["capture-too-large", "frame-too-large", "frame-too-long", "over-bound", "stream-over-bound"],
]);
type NewUnread = Omit<UnreadRow, "n">;

/** What stands beside the text, by the names a file's reader gives its lists. */
export const LISTED = {
  tables: "table",
  named: "name",
  images: "image",
  links: "link",
  envelope: "envelope",
  active: "active",
} as const satisfies Readonly<Record<ListKind, C.BesideItem["of"]>>;

/** What a page's account says was not read of it. `read` is how many of its pictures have words by now. */
export function itemsOf(record: PageRecord, read: number): readonly NewUnread[] {
  const { page, unread, marks, partlyLegible } = record;
  const overLimit =
    unread === "page-over-bound" ||
    OVER_A_LIMIT.has(record.refusal ?? "") ||
    marks.some(({ reason }) => reason === "page-over-bound");
  const items: C.UnreadItem[] = [];
  const whole = pageItem(record);
  if (whole !== null) items.push(whole);
  const unreadPictures = Math.max(0, record.unreadPictures - read);
  const picturesUndetermined = marks.some(({ reason }) => reason === "images-undetermined");
  const undecoded = marks.some(({ reason }) => !NO_CHARACTER.has(reason));
  if (unread === null && (unreadPictures > 0 || picturesUndetermined || partlyLegible || undecoded))
    items.push({ of: "page_in_part", page, unreadPictures, picturesUndetermined, partlyLegible, undecoded });
  // What stands on a page that nobody opened was looked for by none.
  const misses = whole !== null && !wasOpened(whole) ? BESIDE_KINDS : [];
  return items.map((item) => ({ seq: page, item, overLimit, isAnywhere: false, isApart: false, misses }));
}
/** A part its reader couldn't read, whose place in the document whoever lands it works out. */
export const partUnread = ({ apart, misses, ...one }: Unread): Omit<NewUnread, "seq"> => ({
  item: { of: "part", ...one },
  overLimit: OVER_A_LIMIT.has(one.code) || OVER_A_LIMIT.has(one.detail ?? ""),
  isAnywhere: false,
  isApart: apart,
  misses: misses.map((list) => LISTED[list]),
});
/** That nothing after what landed was read. */
export const restUnread = (code: string): NewUnread => ({
  seq: LAST_SEQ,
  item: { of: "rest", code: code as ForeignCode },
  overLimit: OVER_A_LIMIT.has(code),
  isAnywhere: false,
  isApart: false,
  misses: BESIDE_KINDS,
});
/** That something was not read of which nobody knows where it stands. */
export const lostUnread = (code: string): NewUnread => ({ ...restUnread(code), isAnywhere: true });
/** The notes of a PDF's reader that say text may be lost, no page's account saying where. */
export const losesText = (notes: readonly Note[]): readonly string[] =>
  notes.flatMap(({ code, textLost }) => (textLost ? [code] : []));

// ---- pictures ----

export const unasked = (hasOcr: boolean, readable: boolean): NonNullable<PictureRow["unread"]> => ({
  why: hasOcr ? "not-reached" : "no-ocr-worker",
  refusal: null,
  owed: readable,
  asked: null,
});
const placeKey = (page: number, rect: Rect): string => asJson([page, rect]);
/** The pictures that stand beside a page's own text, each once: several at one rectangle can't be told apart, and one
 *  drawn in the page's own marks has no file, so an engine can be given neither. */
export function picturesBeside(record: PageRecord, inline: readonly string[], hasOcr: boolean): readonly PictureRow[] {
  if (record.unread !== null || record.unreadPictures === 0) return [];
  const { page } = record;
  const at = new Map<string, { readonly rect: Rect; readonly many: number }>();
  for (const { reason, rect } of record.marks) {
    if (reason !== "image-unread" || rect === undefined) continue;
    const key = placeKey(page, rect);
    at.set(key, { rect, many: (at.get(key)?.many ?? 0) + 1 });
  }
  return [...at].map(([key, { rect, many }], i) => {
    const place = { ...paintedPlace(page, rect, i), citedAs: "text" } as Extent;
    const readable = many === 1 && !inline.includes(key);
    return {
      picture: pictureName(place),
      order: [page, i],
      place,
      anchor: pagePlace(page),
      hidden: false,
      readable,
      unit: null,
      words: null,
      wordsTry: null,
      unread: unasked(hasOcr, readable),
      triedSince: null,
    };
  });
}

// ---- beside the text ----

type Beside<K extends C.BesideItem["of"]> = Extract<C.BesideItem, { readonly of: K }>;
/** What a range of a PDF's pages holds beside its text: the links it makes, the pictures it paints, and which of those
 *  are drawn in the page's own marks. `isCopy`: it is of a copy that keeps no data of attached files, so that one it
 *  can't decode may be sound in the document. */
export function paintedOf(
  range: PdfRangeReading,
  isCopy: boolean,
): {
  readonly links: readonly C.BesideItem[];
  readonly painted: readonly C.BesideItem[];
  readonly inline: readonly string[];
} {
  const images = range.images ?? range.imagesListed ?? [];
  const at = new Map<number, number>();
  return {
    links: range.links.map((link) => pdfLink(link, isCopy)),
    painted: images.map(({ page, rect }) => {
      const nth = at.get(page) ?? 0;
      at.set(page, nth + 1);
      return { of: "image", place: paintedPlace(page, rect, nth), digest: null };
    }),
    inline: images.filter(({ inline }) => inline).map(({ page, rect }) => placeKey(page, rect)),
  };
}
function pdfLink(link: PdfLink, isCopy: boolean): Beside<"link"> {
  const { source, partition } = link;
  const from =
    source === null ? null : { ...pagePlace(source.page), ...(source.rect === null ? {} : { rect: source.rect }) };
  const said = { of: "link", from: from as Extent | null, partition, target: null, to: null, why: null } as const;
  switch (link.partition) {
    case "anchor":
      return { ...said, target: link.target.dest, to: pagePlace(link.target.page) };
    case "intra":
      return { ...said, target: link.target.name };
    case "deferred":
    case "refused":
      return { ...said, target: link.target.url };
    case "undetermined": {
      const { why, dest, name, action } = link.target;
      if (isCopy && why === "embedded-stream-undecodable") return { ...said, partition: "intra", target: name ?? null };
      return { ...said, target: dest ?? name ?? action ?? null, why };
    }
  }
}
function officeLink(link: DocumentLink): Beside<"link"> {
  const said = { of: "link", from: link.from, partition: link.partition, target: null, to: null, why: null } as const;
  switch (link.partition) {
    case "anchor":
      return { ...said, target: link.name, to: link.to };
    case "intra":
      return { ...said, target: link.name };
    case "deferred":
    case "refused":
      return { ...said, target: link.url };
    case "undetermined":
      return { ...said, target: link.target, why: link.why };
  }
}
const envelopeItem = (one: EnvelopeRead): Beside<"envelope"> => ({
  of: "envelope",
  item: one.item,
  change: one.item === "tracked-change" ? one.change : null,
  place: one.place,
  at: one.at,
  author: one.author,
  date: one.date,
  text: one.text,
});
const activeItem = (one: ActivePart): Beside<"active"> => {
  const { kind } = one;
  if (kind === "external") return { of: "active", kind, part: one.link.part, unread: false };
  return {
    of: "active",
    kind,
    part: one.part,
    unread: kind === "unread" || (kind === "macros" && one.macros.unread.length > 0),
  };
};
/** What an office file holds beside its text, of the lists a piece of its structure gives. */
export const besideOf = (lists: { readonly [L in keyof StructureLists]: NonNullable<StructureLists[L]> }) =>
  [
    ...lists.tables.map(({ place, rows, columns }): Beside<"table"> => ({ of: "table", place, rows, columns })),
    ...lists.images.map(
      ({ ref, part }): Beside<"image"> => ({
        of: "image",
        place: { kind: "image", ref, part },
        digest: part as string as Beside<"image">["digest"],
      }),
    ),
    ...lists.named.map(({ name, place }): Beside<"name"> => ({ of: "name", name, place })),
    ...lists.links.map(officeLink),
    ...lists.envelope.map(envelopeItem),
    ...lists.active.map(activeItem),
  ] as readonly C.BesideItem[];
