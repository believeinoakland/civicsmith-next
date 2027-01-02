// What a frozen table of acts tells of the record rests on, where it tells more than the ids it names: who decided an act
// and when, as whoever froze it could read them. It is seen only by who may see a document, or a record, that states
// each. So every cell that says something of a document says here which, as do the numbers told beside the rows; one that
// says only that nothing is held, or that nobody looked, rests on nothing.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt } from "@civicsmith/kernel-record";
import { entityOf } from "@civicsmith/substrate-entities";
import { keySeen, obligationOf, obligationRests, type SeenWith } from "@civicsmith/substrate-obligations";
import {
  type Attestation,
  type AttestationId,
  datedFactOf,
  type Event,
  eventKnownAs,
  eventLost,
  eventOf,
  eventsListed,
  eventWithdrawn,
  knownBy,
} from "@civicsmith/substrate-time";
import type { UsesRead } from "./datasets.ts";
import type { DatasetsState } from "./state.ts";

/** What each value told rests on: the statements any one of which tells it, each the ids it takes to see that
 *  statement; or a key that obligations answers (`keySeen`); or an id that the call must not see (`UNSEEN` before it),
 *  since whoever lacks a thing that an answer passed over by its day is told it, and whoever sees the thing must see the
 *  day (`SeenWith`). */
export type Rests = readonly (readonly (readonly string[])[])[];

const isEvent = (id: string): boolean => id.startsWith("EVT-");
/** Before an id: that the call doesn't see it. */
export const UNSEEN = "!";
/** Whether it is a key of `standsOn`, and no id. */
export const isKey = (id: string): boolean => id.startsWith("{");
const isId = (id: string): boolean => !id.startsWith(UNSEEN) && !isKey(id);

/** The ids that are to be seen: what is not to be seen, and a key, names nothing that was read. */
export const idsOfRests = (rests: Rests): readonly string[] => rests.flat(2).filter(isId);
/** The same by value, with those statements alone that name ids, and of the values those that have one. */
export const statedByIds = (rests: Rests): Rests =>
  rests.flatMap((statements) => {
    const left = statements.filter((ids) => ids.every(isId));
    return left.length === 0 ? [] : [left];
  });

/** Whether what was read at an instant of an id that something kept here rests on still stands, whoever may see it: of a
 *  document or a norm; another package's row (an event, an obligation, a money fact, a calculation) is asked of itself. */
export const restStands = (state: DatasetsState, id: string, at: Instant): boolean =>
  state.isRow(id) || state.standsIn(id, at);

/** Of the ids that a table rests on, the documents that are expunged as it is made. Nothing in the table was read in one:
 *  it is named, as the paper of a provision that was withdrawn, only to keep the table from those it was limited from. This
 *  is kept with the table, since the instants alone don't tell what went before it from what went with it. */
function goneAmong(state: DatasetsState, ctx: CallContext, ids: readonly string[]): readonly string[] {
  const went = bundlesGaveWay(state.record, ctx);
  const among = [...new Set(ids)].filter((id) => went.has(id as Id<string>));
  return among.filter((id) => expungedAt(state.record, id as Id<string>) !== null);
}

/** Whether the call may see an id that something kept here rests on, as it was read at that instant: an event through
 *  time, one withdrawn as it was till then, and by an id that the call knew it by, or that it had as it was read; anything else through the record; and a document that had gone before (`goneAmong`), where it could as that went.
 *  Of an event of which all that the call saw was withdrawn as another was joined into it (`eventLost`), what rests on it
 *  is seen still, but where a row names it (`named`): that id is the other's to the call since. What is not to be seen counts
 *  as seen by whoever saw it till it was expunged: they have read it without its day, and read the doubt. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function restSeen(
  state: DatasetsState,
  ctx: CallContext,
  id: string,
  at: Instant,
  gone: readonly string[],
  named: readonly string[],
): boolean {
  if (id.startsWith(UNSEEN)) return !state.saw(ctx, id.slice(UNSEEN.length));
  if (isKey(id)) return keySeen(state.obligations, ctx, id);
  if (isEvent(id)) {
    const event = eventOf(state.time, ctx, id);
    if (event.ok && !event.value.aliases.some(isEvent)) return true;
    const isSeen = event.ok || eventWithdrawn(state.time, ctx, id).length > 0;
    if (isSeen && knownBy(state.time, ctx, id as Id<string>, at).length > 0) return true;
    return !named.includes(id) && eventLost(state.time, ctx, id as Id<string>, at) === "withdrawn";
  }
  return gone.includes(id) ? state.saw(ctx, id) : state.sees(ctx, id) && restStands(state, id, at);
}

/** Whether the call may see every value told, as it was read at that instant, stated by something. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const restsSeen = (
  state: DatasetsState,
  ctx: CallContext,
  { rests, gone, events }: Pick<UsesRead, "rests" | "gone" | "events">,
  at: Instant,
): boolean =>
  rests.every((statements) => statements.some((ids) => ids.every((id) => restSeen(state, ctx, id, at, gone, events))));

/** What a power that a frozen table of acts tells of was seen by as it was frozen: the ids of `obligationRests`. */
export type PowerRests = { readonly power: string; readonly on: readonly string[] };

/** What each of the powers rests on, to be kept with the table, since a power that went tells it no more. One that names a
 *  proceeding as its matter is left out: who may see that proceeding can't be asked here, so nothing is told of it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const powersRest = (state: DatasetsState, ctx: CallContext, powers: Iterable<string>): readonly PowerRests[] =>
  [...new Set(powers)].flatMap((power) => {
    const [read, rests] = [
      obligationOf(state.obligations, ctx, power, state.now().slice(0, 10)),
      obligationRests(state.obligations, ctx, power),
    ];
    if (!read.ok || !rests.ok) return [];
    const isOfProceeding = read.value.versions.some(
      ({ fields: { matter } }) => matter !== null && "proceeding" in matter,
    );
    return isOfProceeding ? [] : [{ power, on: rests.value.on }];
  });

/** Of what states each thing that a frozen table of acts tells, the ids by which the call sees it no more, though it sees
 *  every one of them, or could as it was expunged: what was read there stands no longer. A power that is answered no more was seen by all it rested on.
 *  An act that is answered no more needs no asking of its own: whoever sees what states its day saw it by that, and one
 *  that no document attests stays. None where the call sees the table whole, or wouldn't have seen it before; and none that
 *  had gone before the table was made (`gone`), by which nothing of it went. Nor is there one where it hangs on a key, or on
 *  not seeing something: neither was seen once, so nothing says why it went. */
export function lostOf(
  state: DatasetsState,
  ctx: CallContext,
  { rests, powers, gone, events }: Pick<UsesRead, "rests" | "powers" | "gone" | "events">,
  at: Instant,
): readonly string[] {
  const isSeen = (id: string) => restSeen(state, ctx, id, at, gone, events);
  /** The documents by which a power went that the call saw till then; none where it is one, or where it didn't. */
  const wentBy = (id: string): readonly string[] => {
    const on = powers.find(({ power }) => power === id)?.on ?? [];
    const went = (one: Id<string>) =>
      !gone.includes(one) && (readBefore(state.record, one, at) || expungedAt(state.record, one) !== null);
    return on.every((one) => state.saw(ctx, one)) ? on.filter((one) => went(one as Id<string>)) : [];
  };
  const lost = new Set<string>();
  for (const statements of rests) {
    if (statements.some((ids) => ids.every(isSeen))) continue;
    const seenOnce = statements.find((ids) =>
      ids.every((id) => isSeen(id) || (isId(id) && ((!isEvent(id) && state.saw(ctx, id)) || wentBy(id).length > 0))),
    );
    if (seenOnce === undefined) return [];
    for (const id of seenOnce) if (!isSeen(id)) for (const one of state.saw(ctx, id) ? [id] : wentBy(id)) lost.add(one);
  }
  return [...lost];
}

/** The attestation an event's grade and day are taken from: its governing one, else its first. */
export const governingOf = (event: Event): Attestation | undefined =>
  event.attestations.find((one) => one.governs) ?? event.attestations[0];

/** The most events one page of time's listing answers. */
const EVENTS_PAGE = 1_000;

/** The ids an entity is known by to the call: the one given, and the one it stands under since a merge. */
export function idsOf(state: DatasetsState, ctx: CallContext, entity: string): ReadonlySet<string> {
  const read = entityOf(state.entities, ctx, entity);
  return new Set(read.ok ? [entity, read.value.id] : [entity]);
}

/** Gathers what the values told rest on, each once. */
export class Stated {
  readonly #state: DatasetsState;
  readonly #ctx: CallContext;
  readonly #rests = new Map<string, readonly (readonly string[])[]>();
  #listed: ReadonlyMap<string, Attestation> | null = null;

  constructor(state: DatasetsState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  all(): Rests {
    return [...this.#rests.values()];
  }

  /** A value told by what an id names: an event by the id that whoever makes the table knows it by, so that they see their
   *  table still once two events that were joined are parted, where it names no other. */
  by(id: string): void {
    this.#hold([[this.#known(id)]]);
  }

  #known(id: string): string {
    return isEvent(id) ? eventKnownAs(this.#state.time, this.#ctx, id as Id<string>) : id;
  }

  /** An event that a cell names, which is the one that stands, for everybody alike: where whoever makes the table knows it
   *  by another id, it is told by both, so that once the two are parted nobody reads there the id of one they never knew. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  named(event: string): void {
    this.by(event);
    this.#hold([[event]]);
  }

  /** A value told by any one of these, each the ids it takes to see it. One that takes none, as a member's testimony, is
   *  told to whoever sees the act. */
  byAny(statements: readonly (readonly string[])[]): void {
    if (statements.length > 0) this.#hold(statements.map((ids) => [...new Set(ids)].sort()));
  }

  /** A value told only by all of these together. */
  byAll(ids: readonly string[]): void {
    for (const id of new Set(ids)) this.by(id);
  }

  /** A value told to whoever sees all that it needs, and to whoever lacks any of what these dated. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  seenWith({ seeing, needs }: SeenWith): void {
    const day = [...new Set(needs.map((id) => this.#known(id)))].sort();
    this.#hold([day, ...seeing.map((id) => [`${UNSEEN}${id}`])]);
  }

  /** An act that is only counted beside the rows, so that a number tells of it: the event, its kind, and its day or that
   *  it was canceled or put off. */
  // canon:m3nb22 — A count is a disclosure
  beside(event: Event): void {
    this.by(event.id);
    if (event.kindBy !== null) this.attested(event, [event.kindBy]);
    this.dated(event);
  }

  /** That an event names an entity, by the ids given: any attestation that states a participant so; else, as what it
   *  concerns is held of no one attestation, all that the call sees. */
  // canon:vehp3e — Each participant cites the attestation that states it
  naming(event: Event, ids: ReadonlySet<string>, but?: Event["participants"][number]["role"]): void {
    const by = event.participants.filter(({ entity, role }) => ids.has(entity) && role !== but);
    if (by.length > 0)
      this.attested(
        event,
        by.map(({ attestation }) => attestation),
      );
    else for (const { id } of event.attestations) this.attested(event, [id]);
  }

  /** A value told by any of an event's attestations. One by a source's row or a member's testimony names no document,
   *  so what it states is told to whoever sees the event. */
  attested(event: Event, by: readonly AttestationId[]): void {
    this.#hold(by.map((id) => this.#documents(event.attestations.find((one) => one.id === id) ?? this.#elsewhere(id))));
  }

  /** The day an event gives: what states it, and what states that the event stands. */
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  dated(event: Event): void {
    const governing = governingOf(event);
    if (governing !== undefined) this.attested(event, [governing.id]);
    if (event.statusBy !== null) this.attested(event, [event.statusBy]);
  }

  #hold(statements: readonly (readonly string[])[]): void {
    if (statements.some((ids) => ids.length === 0)) return;
    const each = [...new Map(statements.map((ids) => [ids.join(" "), ids])).entries()].sort(([a], [b]) =>
      a < b ? -1 : 1,
    );
    this.#rests.set(
      each.map(([key]) => key).join("|"),
      each.map(([, ids]) => ids),
    );
  }

  /** The documents that must be seen to see an attestation. */
  #documents({ by }: Attestation): readonly string[] {
    if (!("datedFact" in by)) return [];
    const fact = datedFactOf(this.#state.time, this.#ctx, by.datedFact);
    if (fact === null) throw new TypeError("datasets: an attestation seen rests on no dated fact");
    return [...new Set([fact.passage.document, ...(by.passage === null ? [] : [by.passage.document])])].sort();
  }

  /** An attestation another event holds since a split, though it still states something of the event it left. */
  #elsewhere(id: AttestationId): Attestation {
    if (this.#listed === null) {
      const listed = new Map<string, Attestation>();
      let after: string | null = null;
      do {
        const page: ReturnType<typeof eventsListed> = eventsListed(this.#state.time, this.#ctx, after, EVENTS_PAGE);
        if (!page.ok) throw new TypeError(`datasets: the events were not listed (${page.code})`);
        for (const event of page.value.items) for (const one of event.attestations) listed.set(one.id, one);
        after = page.value.next;
      } while (after !== null);
      this.#listed = listed;
    }
    const found = this.#listed.get(id);
    if (found === undefined) throw new TypeError("datasets: an attestation seen is held by no event");
    return found;
  }
}

/** What a table that is made now is seen by: what states each thing that it tells, what each power it tells of rests on,
 *  and which of these had gone before. */
export function restedOn(state: DatasetsState, ctx: CallContext, stated: Stated, powers: Iterable<string>) {
  const [rests, by] = [stated.all(), powersRest(state, ctx, powers)];
  return { rests, powers: by, gone: goneAmong(state, ctx, [...idsOfRests(rests), ...by.flatMap(({ on }) => on)]) };
}
