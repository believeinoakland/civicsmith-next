// What a result rests on beside the records it cites: what its events say, by the attestations that state it, and the
// sectors read for it. Each is held with when a run first read it so, and from these alone is made, for each reader,
// whether the result is shown and when it was found: the row's own instant may have been set by something the reader may
// not see.
import type { When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Entity, entityOf } from "@civicsmith/substrate-entities";
import type { Sector } from "@civicsmith/substrate-organisations";
import {
  attestationSeen,
  dateGiven,
  type Event,
  type EventOffs,
  eventOf,
  eventOffs,
  offReadBy,
  type Role,
} from "@civicsmith/substrate-time";
import type { ChecksState } from "./state.ts";

// ---- what an event says ----

/** One thing an event was read to say, which a reader must see it say too: that the person holds the role in it; that it
 *  names the counterparty beside the person; or the moment it is placed at. */
export type Saying =
  | { readonly event: string; readonly person: string; readonly role: Role }
  | { readonly event: string; readonly person: string; readonly counterparty: string }
  | { readonly event: string; readonly at: When };

/** The entity an id names, as the call reads it, or `null`. */
function entityAt(state: ChecksState, ctx: CallContext, id: string): Entity | null {
  const found = entityOf(state.entities, ctx, id);
  return found.ok ? found.value : null;
}

/** Whether two ids name one entity to the call: the same id, or the one entities answers both as, after a merge. */
const sameEntity = (state: ChecksState, ctx: CallContext, a: string, b: string): boolean =>
  a === b || (entityAt(state, ctx, a)?.id ?? a) === (entityAt(state, ctx, b)?.id ?? b);

/** Whether the person holds the role in the event, as the call sees it. */
export const holdsRole = (state: ChecksState, ctx: CallContext, event: Event, person: string, role: Role): boolean =>
  event.participants.some((one) => one.role === role && sameEntity(state, ctx, one.entity, person));

/** The entities an event names beside the person: those that take part in it and those it concerns, as the call sees
 *  it. */
export function othersIn(state: ChecksState, ctx: CallContext, event: Event, person: string): readonly string[] {
  const named = [...event.participants.map((one) => one.entity as string), ...event.concerns];
  return [...new Set(named.flatMap((id) => entityAt(state, ctx, id)?.id ?? []))].filter(
    (id) => !sameEntity(state, ctx, id, person),
  );
}

/** The moment an event states to the call it was read by: its when, or `null` where it has none and where time says that
 *  the event gives none, being put off or canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const whenOf = (event: Pick<Event, "putOff" | "status" | "when">): When | null =>
  dateGiven(event) as When | null;

/** How an event says a thing to the call that reads it: the attestations it shows as stating it, and, where it says so
 *  by whom it concerns, for which no attestation is named, that it does. */
type Said = { readonly by: readonly string[]; readonly concerned: boolean };

/** The attestation that governs an event's when, as the call sees it: one, or none. */
const governing = (event: Event): readonly string[] =>
  event.attestations.filter((one) => one.governs).map((one) => one.id);

/** How the event, as the call sees it, says the thing, or `null` where it does not: a participant, a concern and a date
 *  may each rest on an attestation the event's reader may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
function saidBy(state: ChecksState, ctx: CallContext, event: Event, saying: Saying): Said | null {
  const same = (a: string, b: string) => sameEntity(state, ctx, a, b);
  if ("role" in saying) {
    const by = event.participants.filter((one) => one.role === saying.role && same(one.entity, saying.person));
    return by.length === 0 ? null : { by: by.map((one) => one.attestation), concerned: false };
  }
  if ("counterparty" in saying) {
    const { person, counterparty } = saying;
    if (!othersIn(state, ctx, event, person).some((id) => same(id, counterparty))) return null;
    return {
      by: event.participants.filter((one) => same(one.entity, counterparty)).map((one) => one.attestation),
      concerned: event.concerns.some((id) => same(id, counterparty)),
    };
  }
  if (canonicalJson(whenOf(event) as JsonValue) !== canonicalJson(saying.at as unknown as JsonValue)) return null;
  // The one attestation that governs gives the when, which whoever does not see it does not read.
  return { by: governing(event), concerned: false };
}

/** Whether the call sees the event say the thing. */
export function saysTo(state: ChecksState, ctx: CallContext, saying: Saying): boolean {
  const event = eventOf(state.time, ctx, saying.event);
  return event.ok && saidBy(state, ctx, event.value, saying) !== null;
}

// ---- when a run first read it ----

/** The attestations an event held when a run first read it name whom it concerns, and those that joined them by the time
 *  a run found another event merged into it (`merged`, the aliases it had not had before): one of each may state it, and
 *  no other does, since an event concerns only what it was first held with. */
type Joined = { readonly since: Instant; readonly of: readonly string[]; readonly merged: readonly string[] };

/** What gave the runs one answer in turn, each with when a run first read it by that one, the latest last: a reader who
 *  sees the last is answered since the first of those before it that they see without a break. `by` is an id, or `null`
 *  for what every reader sees. */
type Turn = { readonly by: string | null; readonly since: Instant };

/** The turns with the one a run reads now, which begins another only where it isn't the one that stood. */
const turnsRead = (held: readonly Turn[], by: string | null, now: Instant): readonly Turn[] =>
  held.length > 0 && held.at(-1)?.by === by ? held : [...held, { by, since: now }];

/** Since when a reader is answered by the turns, or `null` where they do not see the last. */
function turnSince(turns: readonly Turn[], sees: (id: string) => boolean): Instant | null {
  let since: Instant | null = null;
  for (const turn of [...turns].reverse()) {
    if (turn.by !== null && !sees(turn.by)) break;
    since = turn.since;
  }
  return since;
}

/** What an event was read to tell each reader of whether it gives its day, in turn, each with when a run first read it so,
 *  the latest last: kept as `substrate/time` answers it, since a status only some readers see may have governed for the
 *  run, and another for the rest. */
type Stood = { readonly offs: EventOffs; readonly since: Instant };

/** Since when an event that gives its day to a reader did at each run: the first of the turns, back from the last, by
 *  which it does; `null` where the last says that it gives none. */
// canon:m3nb22 — A count is a disclosure
function stoodSince(turns: readonly Stood[], isOff: (offs: EventOffs) => boolean): Instant | null {
  let since: Instant | null = null;
  for (const turn of [...turns].reverse()) {
    if (isOff(turn.offs)) break;
    since = turn.since;
  }
  return since;
}

/** An act that sets an entity's sector until a later one does, for whoever sees both: what it is told apart by (`act`),
 *  the document it rests on (`null` for what every reader sees), whether it sets the sector asked, and when a run first
 *  read it. */
type Act = { readonly act: string; readonly by: string | null; readonly holds: boolean; readonly since: Instant };

/** Since when a reader is answered by the acts, given the earliest first: the first run, back from the last that read
 *  anything new, by whose reading the latest act they see held; `null` where the latest does not hold, or they see none.
 *  What was set and set back between two runs changed the answer of neither. */
// canon:m3nb22 — A count is a disclosure
function actsSince(acts: readonly Act[], sees: (id: string) => boolean): Instant | null {
  const seen = acts.filter(({ by }) => by === null || sees(by));
  const runs = [...new Set(seen.map((act) => act.since))].sort().reverse();
  let since: Instant | null = null;
  for (const run of runs) {
    if (seen.findLast((act) => act.since <= run)?.holds !== true) break;
    since = run;
  }
  return since;
}

/** Since when the runs have read an event say a thing: by each attestation that states it; of a concern, who may; and of
 *  a moment, the attestations that governed the event's when in turn, and what told each reader whether the event gives
 *  its day, in turn. */
type Read = {
  readonly by?: { readonly [attestation: string]: Instant };
  readonly concerned?: readonly Joined[];
  readonly governed?: readonly Turn[];
  readonly given?: readonly Stood[];
};

/** Lines one after another, by which a match was found to hold. */
export type Lines = readonly string[];

/** A way a result's records were found to match: each thing its events say with since when it was read; the other lines
 *  by which the same match holds that come before the ones it cites (`before`), since whoever sees any of these is told
 *  the match by them; how many of the lines cited lead to the second record's holder, since the same lines may be read
 *  as leading there or as joining the two; and the pass that last found it. One that rests on no event says nothing. */
export type Way = {
  readonly says: readonly { readonly saying: Saying; readonly read: Read }[];
  readonly before: readonly Lines[];
  readonly leading: number;
  readonly pass: number;
};

/** A way as one evaluation finds it. */
export type WayFound = {
  readonly says: readonly Saying[];
  readonly before: readonly Lines[];
  readonly leading: number;
};

/** What a run reads of a saying now, those instants kept that it read before. */
function readNow(state: ChecksState, ctx: CallContext, saying: Saying, before: Read | null, now: Instant): Read {
  const read = eventOf(state.time, ctx, saying.event);
  if (!read.ok) return before ?? {};
  const event = read.value;
  if ("at" in saying) {
    const given = before?.given ?? [];
    const offs = eventOffs(state.time, ctx, event.id, true);
    const isNew = offs !== null && canonicalJson(given.at(-1)?.offs ?? null) !== canonicalJson(offs);
    return {
      governed: governing(event).reduce<readonly Turn[]>(
        (turns, id) => turnsRead(turns, id, now),
        before?.governed ?? [],
      ),
      given: isNew ? [...given, { offs, since: now }] : given,
    };
  }
  const said = saidBy(state, ctx, event, saying);
  if (said === null) return before ?? {};
  const by = Object.fromEntries(said.by.map((id) => [id, before?.by?.[id] ?? now]));
  if (!said.concerned) return { by };
  const joined = before?.concerned ?? [];
  const merged = event.aliases.filter((id) => !joined.some((one) => one.merged.includes(id)));
  if (joined.length > 0 && merged.length === 0) return { by, concerned: joined };
  const known = new Set(joined.flatMap((one) => one.of));
  const of = event.attestations.map((one) => one.id as string).filter((id) => !known.has(id));
  return { by, concerned: [...joined, { since: now, of, merged }] };
}

/** The ways held of a result with those a pass has found: each found again keeps since when it was read, and one the pass
 *  has not found, or not yet, stays until it ends. */
export function waysRead(
  state: ChecksState,
  ctx: CallContext,
  held: readonly Way[],
  found: readonly WayFound[],
  now: Instant,
  pass: number,
): readonly Way[] {
  const keyOf = (says: readonly Saying[], leading: number) => canonicalJson({ says, leading } as unknown as JsonValue);
  const ways = new Map(
    held.map((way) => [
      keyOf(
        way.says.map((one) => one.saying),
        way.leading,
      ),
      way,
    ]),
  );
  for (const { says, before: others, leading } of found) {
    const key = keyOf(says, leading);
    const before = ways.get(key);
    const read = says.map((saying, i) => ({
      saying,
      read: readNow(state, ctx, saying, before?.says[i]?.read ?? null, now),
    }));
    ways.set(key, { says: read, before: others, leading, pass });
  }
  return [...ways.values()];
}

/** The sector asked of the far end of a line, and the acts that set that entity's in turn, the earliest first, each with
 *  whether it is the one asked. */
export type SectorFound = {
  readonly entity: string;
  readonly sector: Sector;
  readonly acts: readonly Omit<Act, "since">[];
};

/** The sector read of the far end of a line a result cites, each act with when a run first read it for the result. */
export type SectorRead = Omit<SectorFound, "acts"> & { readonly acts: readonly Act[] };

/** Whether the act that governs an entity's sector for the reader sets the one asked. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const sectorHolds = ({ acts }: SectorFound, sees: (document: string) => boolean): boolean =>
  acts.findLast(({ by }) => by === null || sees(by))?.holds === true;

/** The sectors read for a result with those a pass has read. */
export const sectorsRead = (
  held: readonly SectorRead[],
  found: readonly SectorFound[],
  now: Instant,
): readonly SectorRead[] =>
  found.map(({ entity, sector, acts }) => {
    const before = held.find((one) => one.entity === entity && one.sector === sector)?.acts ?? [];
    const since = new Map(before.map((one) => [one.act, one.since]));
    return { entity, sector, acts: acts.map((one) => ({ ...one, since: since.get(one.act) ?? now })) };
  });

// ---- what a reader is told ----

const latest = (instants: readonly Instant[]): Instant => instants.reduce((a, b) => (a > b ? a : b));
const earliest = (instants: readonly Instant[]): Instant => instants.reduce((a, b) => (a < b ? a : b));

/** Since when the runs have read a concern by something among the attestations the call sees. Once events were merged,
 *  which of those seen states it is not known, and it is the latest that it may be, for every reader: to tell one who
 *  sees all of an event more than one who does not would tell the second that something is hidden. A merge the call is
 *  not told of counts for nothing. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function concernSince(joined: readonly Joined[], event: Event, seen: ReadonlySet<string>): readonly Instant[] {
  const among = joined.filter(
    ({ of, merged }, at) =>
      of.some((id) => seen.has(id)) && (at === 0 || merged.some((id) => event.aliases.includes(id))),
  );
  return among.length === 0 ? [] : [latest(among.map((one) => one.since))];
}

/** When a run first read a saying by something the call sees, or `null` where the call does not see the event say it.
 *  What no run has read yet by anything the call sees is as of now. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function saidSince(
  state: ChecksState,
  ctx: CallContext,
  { saying, read }: Way["says"][number],
  now: Instant,
): Instant | null {
  const event = eventOf(state.time, ctx, saying.event);
  const said = event.ok ? saidBy(state, ctx, event.value, saying) : null;
  if (!event.ok || said === null) return null;
  const seen = new Set(event.value.attestations.map((one) => one.id as string));
  if ("at" in saying) {
    const governed = turnSince(read.governed ?? [], (id) => seen.has(id));
    const given = stoodSince(read.given ?? [], (offs) => offReadBy(offs, (by) => attestationSeen(state.time, ctx, by)));
    return governed === null || given === null ? now : latest([governed, given]);
  }
  const known = said.by.flatMap((id) => read.by?.[id] ?? []);
  if (said.concerned) known.push(...concernSince(read.concerned ?? [], event.value, seen));
  return known.length === 0 ? now : earliest(known);
}

/** When a run first raised a result by what the call may see: the earliest of the ways the call sees whole, each as of
 *  the latest thing its events say and of the sectors read, and none before the result itself; or `null` where the call
 *  sees no way whole but by lines that others it sees come before (`Way`), or where the sector act that governs for it
 *  does not set the sector asked. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function foundFor(
  state: ChecksState,
  ctx: CallContext,
  result: { readonly raised: Instant; readonly rests: readonly SectorRead[]; readonly ways: readonly Way[] },
  seesLine: (line: string) => boolean,
  now: Instant,
): Instant | null {
  const least = [result.raised];
  for (const { acts } of result.rests) {
    const since = actsSince(acts, (document) => state.sees(ctx, document));
    if (since === null) return null;
    least.push(since);
  }
  const ways: Instant[] = [];
  let isFirst = false;
  for (const way of result.ways) {
    const says = way.says.map((one) => saidSince(state, ctx, one, now));
    if (!says.every((since) => since !== null)) continue;
    ways.push(latest([...least, ...says]));
    isFirst ||= !way.before.some((lines) => lines.every(seesLine));
  }
  return isFirst ? earliest(ways) : null;
}
