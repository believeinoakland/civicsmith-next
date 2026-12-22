// What a dimension's own answers to a search are made of: its records judged by `found/query`'s one judge, and its
// records at a passage by the one test of coverage. The records and their sight are the dimension's.
import { canonicalExtent, type Extent, extentCovers, readExtent } from "@civicsmith/found-passages";
import { searchCount, searchPage } from "@civicsmith/found-query";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type {
  CountAsk,
  FindDeclaration,
  FindField,
  FindItem,
  FindLook,
  FindSource,
  RecordedAt,
  RecordedAtAnswer,
  RecordedAtAsk,
} from "../contract.ts";

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function searchOver(
  fields: readonly FindField[],
  look: () => FindLook,
  records: (ctx: CallContext, ask: CountAsk) => FindSource,
): Pick<FindDeclaration, "fields" | "find" | "count"> {
  return {
    fields,
    find: (ctx, ask) => {
      const how = look();
      const page = searchPage(records(ctx, ask), ask, { ...how, fields });
      return page.ok ? page : { ok: false, code: page.code as string as ForeignCode };
    },
    count: (ctx, ask) => {
      const how = look();
      return { ok: true, value: searchCount(records(ctx, ask), ask, how) };
    },
  };
}

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export function recordedWithin(given: Iterable<RecordedAt>, ask: RecordedAtAsk, most: number): RecordedAtAnswer {
  const asked = ask.extents.flatMap((extent): Extent[] => {
    const read = readExtent(extent);
    return read.ok ? [read.extent] : [];
  });
  const items: RecordedAt[] = [];
  const seen = new Set<string>();
  let looked = 0;
  for (const one of given) {
    if (looked === most) return { items, bounded: true };
    looked++;
    const read = readExtent(one.extent);
    if (!read.ok || !asked.some((extent) => extentCovers(extent, read.extent))) continue;
    const key = `${one.record}\u0000${canonicalExtent(read.extent)}`;
    if (seen.has(key)) continue;
    if (items.length === ask.limit) return { items, bounded: true };
    seen.add(key);
    items.push(one);
  }
  return { items, bounded: false };
}

export const findField = (
  name: string,
  holds: FindField["holds"],
  more: { readonly values?: readonly string[]; readonly sortable?: boolean } = {},
): FindField =>
  Object.freeze({
    name,
    holds,
    sortable: more.sortable ?? true,
    ...(more.values === undefined ? {} : { values: more.values }),
  });

export const findParts = (
  given: Readonly<Record<string, string | number | boolean | null | undefined>>,
): FindItem["shown"] =>
  Object.entries(given).flatMap(([part, value]) => (value === undefined ? [] : [{ part, value }]));
