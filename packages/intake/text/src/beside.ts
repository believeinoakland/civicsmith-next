// What a document holds beside its text, as its reader listed it, a kind of thing at a time; and whether things of a kind
// were looked for in all of it.
import type { DocumentProperties, StructureLists } from "@civicsmith/found-formats";
import type { Extent } from "@civicsmith/found-passages";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keyAfter, type Listed, type PageAsked, pageOf, textFor } from "./asking.ts";
import { type PageKept, pagesIn, says } from "./held.ts";
import { type Key, mayMiss } from "./missing.ts";
import { type Body, State } from "./state.ts";
import { BESIDE, UNIT } from "./tables.ts";
import { accept, unpacked } from "./values.ts";

type What = C.BesideItem["of"];
/** The list each kind of thing stands in. */
const LISTS = {
  table: "tables",
  image: "images",
  name: "named",
  link: "links",
  envelope: "envelope",
  active: "active",
} as const satisfies Readonly<Record<What, keyof StructureLists>>;
type ItemOf<W extends What> = NonNullable<StructureLists[(typeof LISTS)[W]]>[number];

// ---- one thing, as it is told ----

function linkShown(link: ItemOf<"link">): C.BesideItem {
  const { from, partition } = link;
  const none = { of: "link", from, partition, target: null, to: null, why: null } as const;
  const shown = () => {
    switch (link.partition) {
      case "anchor":
        return { ...none, target: link.name, to: link.to };
      case "intra":
        return { ...none, target: link.name };
      case "undetermined":
        return { ...none, target: link.target, why: link.why };
      default:
        return { ...none, target: link.url };
    }
  };
  return shown() as C.BesideItem;
}
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
function activeShown(active: ItemOf<"active">): C.BesideItem {
  const { kind } = active;
  if (active.kind === "external") return { of: "active", kind, part: active.link.part, unread: false };
  const unread = active.kind === "unread" || (active.kind === "macros" && active.macros.unread.length > 0);
  return { of: "active", kind, part: active.part, unread };
}
const SHOWN: { readonly [W in What]: (item: ItemOf<W>) => C.BesideItem } = {
  table: ({ place, rows, columns }) => ({ of: "table", place, rows, columns }) as C.BesideItem,
  image: ({ ref, part }) =>
    ({ of: "image", place: { kind: "image", ref, part }, digest: part }) as unknown as C.BesideItem,
  name: ({ name, place }) => ({ of: "name", name, place }) as C.BesideItem,
  link: linkShown,
  envelope: ({ item, place, at, author, date, text, ...more }) => {
    const change = "change" in more ? more.change : null;
    return { of: "envelope", item, change, place, at, author, date, text } as C.BesideItem;
  },
  active: activeShown,
};
/** What a thing says that the document says: its names, its addresses and its words. */
const wordsOf = (item: C.BesideItem): string =>
  Object.values(item)
    .filter((value) => typeof value === "string")
    .join("");

// ---- all of a kind ----

const formatOf = (state: State, body: Body) => says(state, body, "profile")?.format.format ?? null;
/** The spreadsheets that may hide a sheet, rows or columns, as a delimited file can't. */
const WORKBOOKS: readonly (string | null)[] = ["xlsx", "xls", "ods"];

function* listed(state: State, body: Body, what: What, after: Key | null): Generator<Listed<C.BesideItem>> {
  const [first = 0, second = -1] = after ?? [];
  const one = (key: Key, item: C.BesideItem): Listed<C.BesideItem> => ({ key, item, says: wordsOf(item) });
  const format = formatOf(state, body);
  // A web page's links are told with what became of each address.
  if (what === "link" && format === "html") return;
  if (first === 0) {
    const rows = state.rows(
      sql`SELECT n, item FROM ${BESIDE[body.side]} WHERE body = ${body.body} AND list = ${LISTS[what]} AND n > ${second} ORDER BY n`,
    );
    for (const { n, item } of rows)
      yield one([0, Number(n)], (SHOWN[what] as (item: unknown) => C.BesideItem)(unpacked(String(item))));
  }
  if (what === "image" && format === "pdf")
    for (const { record } of pagesIn(state, body, Math.max(0, first - 1)))
      for (const [i, rect] of (record.pictures ?? []).entries()) {
        const { page } = record;
        const place = { kind: "image", ref: `image on page ${page + 1}`, page, rect, space: "user" };
        yield one([page + 1, i], { of: "image", place, digest: null } as unknown as C.BesideItem);
      }
  if (what === "envelope" && WORKBOOKS.includes(format)) yield* hiddenSheets(state, body, one);
}
/** The sheets a workbook hides, as far as their rows say so. */
function* hiddenSheets(
  state: State,
  body: Body,
  one: (key: Key, item: C.BesideItem) => Listed<C.BesideItem>,
): Generator<Listed<C.BesideItem>> {
  const rows = state.rows(
    sql`SELECT min(seq) AS seq, place FROM ${UNIT[body.side]} WHERE body = ${body.body} AND kind = 'sheet-rows' AND hidden = 1 GROUP BY place ->> '$.sheet' ORDER BY min(seq)`,
  );
  const none = { change: null, place: null, author: null, date: null, text: null };
  for (const { seq, place } of rows)
    yield one([1, Number(seq)], {
      of: "envelope",
      item: "hidden-sheet",
      ...none,
      at: unpacked(String(place)) as Extent,
    } as C.BesideItem);
}

/** Why a page's own account says that nobody saw all of it. */
const NOT_SEEN: readonly (string | null)[] = ["page-unreadable", "reader-ended", "file-unavailable", "encrypted"];
const isSeen = ({ half, record }: PageKept): boolean =>
  !half && record.pictures !== null && !NOT_SEEN.includes(record.unread);
/** Whether things of a kind were looked for in all of a document. Of a PDF only its pictures are, by the accounts of its
 *  pages, since nothing else that stands beside its text comes with a reading of it; and of a workbook nobody tells
 *  whether rows or columns are hidden. */
// canon:2j973e — A container's extents have three states, and are never zero
function isLookedFor(state: State, body: Body, what: What): boolean {
  const format = formatOf(state, body);
  if (mayMiss(state, body, LISTS[what])) return false;
  if (what === "image" && format === "pdf") {
    for (const page of pagesIn(state, body)) if (!isSeen(page)) return false;
    return true;
  }
  if (what === "link" && format === "html") return false;
  if (what === "envelope" && WORKBOOKS.includes(format)) return false;
  return says(state, body, "structureEnd") !== null;
}

export const besideOf: typeof C.besideOf = (text, ctx, document, what) => {
  const state = State.of(text);
  const held = textFor(state, ctx, document);
  if (!held.ok) return held;
  const body = held.value;
  const items = {
    *[Symbol.iterator]() {
      for (const { item } of listed(state, body, what, null)) yield item;
    },
  };
  return accept({ items, lookedFor: isLookedFor(state, body, what) });
};

export type BesideAsked = PageAsked & { readonly what: What };
type Told = C.AcquisitionPage<C.BesideItem> & {
  readonly properties: DocumentProperties | null;
  readonly lookedFor: boolean;
};
export async function besideRun(
  state: State,
  ctx: CallContext,
  { document, what, after: position, limit }: BesideAsked,
): Promise<
  Outcome<Told, C.NoText | "document_unknown" | "document_not_in_use" | "position_malformed", OffendingItems>
> {
  const held = textFor(state, ctx, document as Id<string>);
  if (!held.ok) return held;
  const body = held.value;
  const list = `beside ${what} ${document}`;
  const after = keyAfter(list, position);
  if (!after.ok) return after;
  const page = pageOf(ctx, list, after.value, limit, listed(state, body, what, after.value));
  return accept({ ...page, properties: propertiesOf(state, body), lookedFor: isLookedFor(state, body, what) });
}
/** What the file says of itself, `null` where it says nothing. */
function propertiesOf(state: State, body: Body): DocumentProperties | null {
  const end = says(state, body, "structureEnd") as { readonly properties: DocumentProperties | null } | null;
  const properties = end?.properties ?? null;
  return properties === null || Object.values(properties).every((value) => value === null) ? null : properties;
}
