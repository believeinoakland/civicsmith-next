// The lane of one dimension, or of a slice whose rows a search finds: its owner answers with its records, and what was
// asked of the documents they rest on is judged here.
import type { Words } from "@civicsmith/found-query";
import { conditionStands, keysHeld } from "@civicsmith/found-query";
import { type FindAsk, type FindCursor, type FindItem, type FindPage, findIn } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { Lane } from "../contract.ts";
import type { Call } from "./call.ts";
import { verdictOf } from "./facts.ts";
import { documentParts, meets, type Verdict } from "./judging.ts";
import { type Found, givenBefore, type Look, type LookIn } from "./looking.ts";
import { recordsMeeting } from "./narrowing.ts";
import { idsAsked } from "./offices.ts";
import type { Asked, FieldAsked, Way } from "./plan.ts";
import { isDocumentId } from "./reading.ts";
import { LaneUnreadable } from "./unreadable.ts";
import { byText, DOCUMENTS_AT_ONCE, idOf, LOOK_THINGS, NARROWED_MAX } from "./values.ts";

type Conditions = Pick<FindAsk, "terms" | "entities" | "types" | "fields">;

/** What a way asks of the records themselves, as their owner takes it. What it can't be given is judged by what a
 *  record shows. */
function asksOwner(way: Way, lane: Lane, types: readonly ObjectTypeName[]): Conditions {
  const own = way.filter((one): one is FieldAsked => one.by === "field" && one.of === "own");
  const words = way.flatMap((one): Words[] => (one.by === "words" ? [one.words] : []));
  const about = own.find(({ name, on, not }) => name === "about" && !not && on?.is === "=");
  const wanted = own.flatMap(({ name, on, not }) =>
    name === "type" && on?.is === "=" ? [(type: string) => (type === on.value) !== not] : [],
  );
  const some = types.filter((type) => wanted.every((is) => is(type)));
  return {
    terms: words[0] ?? null,
    entities: about?.on?.is === "=" ? idsAsked(about.on).map(idOf) : null,
    types: wanted.length === 0 ? null : some,
    fields: own.flatMap(({ owner, on }) => (owner === lane && on !== null ? [on] : [])),
  };
}

/** How a record its owner answered stands to a part asked of it. */
function ownVerdict(call: Call, item: FindItem, part: Asked): Verdict {
  if (part.by === "words" || part.owner !== null) return [];
  if (part.on === null) return false;
  const held = part.name === "type" ? keysHeld(item.type) : keysHeld(...item.concerns);
  return verdictOf(conditionStands(held, part.on, call.zone), part);
}

const documentsCited = (item: FindItem): readonly Id<string>[] => [
  ...new Set(item.cites.map(({ document }) => document).filter(isDocumentId)),
];

/** The documents a record cites by which it is looked for, whichever batch each is in: those the call sees, where it
 *  looks and what it is narrowed to. */
function lookedForBy(call: Call, { ask: { scope } }: Look): (cited: readonly Id<string>[]) => readonly Id<string>[] {
  const named = scope.documents === null ? null : new Set<string>(scope.documents);
  return (cited) =>
    cited.filter((id) => {
      const row = call.facts.rows.of(id);
      return row !== null && scope.admitsDocument(row) && (named === null || named.has(id));
    });
}

/** Whether records are looked for by their documents alone. */
const isByDocuments = ({ ask: { scope } }: Look): boolean =>
  scope.since !== null || scope.awaiting || scope.documents !== null;

/** Where a look is: in the owner's answer; and, where records are put by their type, which type is read. */
type From = { readonly cursor: FindCursor | null; readonly type: number };

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const lookInRecords: LookIn<FindItem> = (call, look) => {
  const { lane, order, on } = look.ask;
  const [way = []] = look.ways;
  const { batch, enough } = look;
  const entry = call.words.dimensions.get(lane);
  if (entry === undefined) throw new TypeError(`find: no package answers for the lane ${lane}`);
  const asked = asksOwner(way, lane, entry.recordTypes);
  if (batch.documents?.length === 0 || asked.types?.length === 0) return { found: [], cut: false, next: null };
  const isByType = order.by === "field" && order.field === "type";
  const field = order.by === "field" && !isByType ? order.field.slice(lane.length + 1) : null;
  // Its owner is asked for one type after another, since a type is no field of an owner's.
  const each = isByType ? typesInOrder(asked.types ?? entry.recordTypes, order.descending) : [asked.types];
  const parts = documentParts([way, ...look.earlier]);
  const carried = batch.documents === null ? null : new Set<string>(batch.documents);
  const isNarrowed = isByDocuments(look) || carried !== null;
  const lookedFor = lookedForBy(call, look);
  const found: Found<FindItem>[] = [];
  let { cursor, type } = (look.from ?? { cursor: null, type: 0 }) as unknown as From;
  let through = 0;
  for (;;) {
    const page = findIn(call.state.given.dimensions, call.ctx, entry.owner, {
      ...asked,
      types: each[type] ?? null,
      documents: batch.documents,
      on,
      order: field === null ? null : { field, descending: order.by === "field" && order.descending },
      after: cursor,
      limit: DOCUMENTS_AT_ONCE,
    });
    if (!page.ok) throw new LaneUnreadable(lane, page.code);
    const items = page.value.items.map((item) => ({ item, cited: call.facts.seen(documentsCited(item)) }));
    call.facts.ready(
      parts,
      items.flatMap(({ cited }) => cited),
    );
    const met: Found<FindItem>[] = [];
    for (const { item, cited } of items) {
      through += 1;
      const all = lookedFor(cited);
      const admitted = carried === null ? all : all.filter((id) => carried.has(id));
      if (isNarrowed && admitted.length === 0) continue;
      const own = (part: Asked): Verdict => ownVerdict(call, item, part);
      const verdict = meets(call, way, own, admitted);
      if (verdict === false || givenBefore(call, look, own, all)) continue;
      const untold = [
        ...item.undetermined.map((name) => `${lane}.${name}`),
        ...(item.undeterminedAt ? ["on"] : []),
        ...verdict,
      ];
      met.push({ id: item.record, thing: item, undetermined: [...new Set(untold)] });
    }
    found.push(...notGiven(call, look, met));
    cursor = page.value.next;
    if (cursor === null) type += 1;
    if (cursor === null && type === each.length) return end(page.value);
    if (found.length > enough) return { found, cut: false, next: { cursor, type } };
    if (through >= LOOK_THINGS) return { found, cut: true, next: { cursor, type } };
  }

  /** A field's order past the owner's bound is on no page. */
  // canon:13fwm1 — The tally is bounded and publishes its bound
  function end({ scanned }: FindPage) {
    const lost = scanned === "bounded";
    return { found, cut: false, next: null as JsonValue, lost };
  }
};

const typesInOrder = (types: readonly ObjectTypeName[], descending: boolean): readonly (readonly ObjectTypeName[])[] =>
  [...types].sort((a, b) => (descending ? byText(b, a) : byText(a, b))).map((type) => [type]);

/** Those of some records no way asked before gives: each such way is asked again, of the records that rest on the same
 *  documents, and judged over the documents it was asked by. */
function notGiven(call: Call, look: Look, met: readonly Found<FindItem>[]): readonly Found<FindItem>[] {
  const { lane, on } = look.ask;
  if (look.earlier.length === 0 || met.length === 0) return met;
  const types = call.words.dimensions.get(lane)?.recordTypes ?? [];
  const wanted = new Set(met.map(({ id }) => id));
  const documents = [...new Set(met.flatMap(({ thing }) => thing.cites.map(({ document }) => document)))];
  const isAllCited = met.every(({ thing }) => thing.cites.length > 0) && documents.length <= NARROWED_MAX;
  const lookedFor = lookedForBy(call, look);
  const given = new Set<string>();
  for (const way of look.earlier) {
    const asked = asksOwner(way, lane, types);
    if (asked.types?.length === 0) continue;
    for (const item of recordsMeeting(call, lane, { ...asked, on, documents: isAllCited ? documents : null })) {
      if (!wanted.has(item.record) || given.has(item.record)) continue;
      const own = (part: Asked): Verdict => ownVerdict(call, item, part);
      const restsOn = lookedFor(call.facts.seen(documentsCited(item)));
      if (restsOn.length === 0 && isByDocuments(look)) continue;
      if (meets(call, way, own, restsOn) !== false) given.add(item.record);
      if (given.size === wanted.size) return [];
    }
  }
  return met.filter(({ id }) => !given.has(id));
}
