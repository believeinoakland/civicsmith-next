// The lane of one dimension, or of a slice whose rows a search finds: its owner answers with its records, and what was
// asked of the documents they rest on is judged here.
import type { Words } from "@civicsmith/found-query";
import { conditionStands, keysHeld } from "@civicsmith/found-query";
import { type FindAsk, type FindCursor, type FindItem, type FindPage, findIn } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { Lane } from "../contract.ts";
import type { Call } from "./call.ts";
import { recordsMeeting, verdictOf } from "./facts.ts";
import { documentParts, meets, type Verdict } from "./judging.ts";
import { type Found, givenBefore, type Look, type LookIn } from "./looking.ts";
import type { Asked, FieldAsked, Way } from "./plan.ts";
import { isDocumentId } from "./reading.ts";
import { LaneUnreadable } from "./unreadable.ts";
import { DOCUMENTS_AT_ONCE, idOf, LOOK_THINGS, NARROWED_MAX } from "./values.ts";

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
    entities: about?.on?.is === "=" ? [idOf(about.on.value)] : null,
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

type From = { readonly cursor: FindCursor | null };

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const lookInRecords: LookIn<FindItem> = (call, look) => {
  const { lane, scope, order, on } = look.ask;
  const [way = []] = look.ways;
  const { batch, enough } = look;
  const entry = call.words.dimensions.get(lane);
  if (entry === undefined) throw new TypeError(`find: no package answers for the lane ${lane}`);
  const asked = asksOwner(way, lane, entry.recordTypes);
  if (batch.documents?.length === 0 || asked.types?.length === 0) return { found: [], cut: false, next: null };
  const field = order.by === "field" ? order.field.slice(lane.length + 1) : null;
  const parts = documentParts([way, ...look.earlier]);
  const carried = batch.documents === null ? null : new Set<string>(batch.documents);
  const isNarrowed = scope.since !== null || scope.awaiting || scope.marked !== null;
  const found: Found<FindItem>[] = [];
  let cursor = (look.from as From | null)?.cursor ?? null;
  let through = 0;
  for (;;) {
    const page = findIn(call.state.given.dimensions, call.ctx, entry.owner, {
      ...asked,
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
      const admitted = cited.filter((id) => {
        const row = call.facts.rows.of(id);
        return row !== null && scope.admitsDocument(row) && (carried === null || carried.has(id));
      });
      if ((isNarrowed || carried !== null) && admitted.length === 0) continue;
      const own = (part: Asked): Verdict => ownVerdict(call, item, part);
      const verdict = meets(call, way, own, admitted);
      if (verdict === false || givenBefore(call, look, own, cited)) continue;
      const untold = [
        ...item.undetermined.map((name) => `${lane}.${name}`),
        ...(item.undeterminedAt ? ["on"] : []),
        ...verdict,
      ];
      met.push({ id: item.record, thing: item, undetermined: [...new Set(untold)] });
    }
    found.push(...notGiven(call, look, met));
    cursor = page.value.next;
    if (cursor === null) return end(page.value);
    if (found.length > enough) return { found, cut: false, next: { cursor } };
    if (through >= LOOK_THINGS) return { found, cut: true, next: { cursor } };
  }

  /** A field's order past the owner's bound is on no page. */
  // canon:13fwm1 — The tally is bounded and publishes its bound
  function end({ scanned }: FindPage) {
    const lost = scanned === "bounded";
    return { found, cut: false, next: null as JsonValue, lost };
  }
};

/** Those of some records no way asked before gives: each such way is asked again of what rests on the same documents, or
 *  concerns the same entities. */
function notGiven(call: Call, look: Look, met: readonly Found<FindItem>[]): readonly Found<FindItem>[] {
  const { lane, on } = look.ask;
  if (look.earlier.length === 0 || met.length === 0) return met;
  const types = call.words.dimensions.get(lane)?.recordTypes ?? [];
  const wanted = new Set(met.map(({ id }) => id));
  const documents = [...new Set(met.flatMap(({ thing }) => thing.cites.map(({ document }) => document)))];
  const isAllCited = met.every(({ thing }) => thing.cites.length > 0) && documents.length <= NARROWED_MAX;
  const given = new Set<string>();
  for (const way of look.earlier) {
    const asked = asksOwner(way, lane, types);
    if (asked.types?.length === 0) continue;
    for (const item of recordsMeeting(call, lane, { ...asked, on, documents: isAllCited ? documents : null })) {
      if (!wanted.has(item.record) || given.has(item.record)) continue;
      const own = (part: Asked): Verdict => ownVerdict(call, item, part);
      if (meets(call, way, own, call.facts.seen(documentsCited(item))) !== false) given.add(item.record);
      if (given.size === wanted.size) return [];
    }
  }
  return met.filter(({ id }) => !given.has(id));
}
