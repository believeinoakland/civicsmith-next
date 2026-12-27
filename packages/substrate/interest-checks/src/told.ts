// What a result rests on beside the records it cites: what its events say, by the attestations that state it, and the
// sectors read for it. Each is held with when a run first read it so, and from these alone is made, for each reader,
// whether the result is shown and when it was found: the row's own instant may have been set by something the reader may
// not see.
import type { When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type RemovedNote, readBefore } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Entity, entityOf } from "@civicsmith/substrate-entities";
import { LINE_KINDS, linesConcerning, type Sector, sectorRemovedFor } from "@civicsmith/substrate-organisations";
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
 *  which begins with its own instant; the document it rests on (`null` for what every reader sees), whether it sets the
 *  sector asked, and when a run first read it. */
type Act = { readonly act: string; readonly by: string | null; readonly holds: boolean; readonly since: Instant };

/** Whether a reader sees an act, by the document it rests on and what it is told apart by. */
type SeesAct = (act: Pick<Act, "act" | "by">) => boolean;

/** Since when a reader is answered by the acts, given the earliest first: the first run, back from the last that read
 *  anything new, by whose reading the latest act they see held; `null` where the latest does not hold, or they see none.
 *  What was set and set back between two runs changed the answer of neither. */
// canon:m3nb22 — A count is a disclosure
function actsSince(acts: readonly Act[], sees: SeesAct): Instant | null {
  const seen = acts.filter(sees);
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

/** One line among those that lead from one entity to another, as a run finds it: by itself (`step` 0; `line` is `null`
 *  where the two are one and no line is needed), or as the first or the second of two, by the entity where the two meet
 *  (`via`). Every first with every second that meets it there leads the whole way, and those pairs are never made or
 *  held: they would grow with the product of the two. */
export type Leg = { readonly line: string | null; readonly step: 0 | 1 | 2; readonly via: string | null };

/** A leg as held, with the entity it meets the other at in turn, since a merge may give it another. */
export type LegRead = Omit<Leg, "via"> & { readonly via: readonly Turn[] };

/** A way two records were found to match: when a run first raised it, the sectors read for it, and each thing its events
 *  say with since when it was read; and the lines by which it holds, those that lead to the second record's holder
 *  (`paths`) and those that join the two counterparties (`joins`), each step's in the order recorded. One that rests on
 *  no event says nothing. */
export type Way = {
  readonly raised: Instant;
  readonly rests: readonly SectorRead[];
  readonly says: readonly SayingRead[];
  readonly paths: readonly LegRead[];
  readonly joins: readonly LegRead[];
};

/** A thing an event says, with since when the runs have read it. */
export type SayingRead = { readonly saying: Saying; readonly read: Read };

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

/** What a run reads now of what a way's events say, each kept with since when it was read. */
export const sayingsRead = (
  state: ChecksState,
  ctx: CallContext,
  held: readonly SayingRead[],
  found: readonly Saying[],
  now: Instant,
): readonly SayingRead[] =>
  found.map((saying, i) => ({ saying, read: readNow(state, ctx, saying, held[i]?.read ?? null, now) }));

/** The legs by which a run finds a way to hold, in its order, each with since when the runs have read it so. */
export function legsRead(held: readonly LegRead[], found: readonly Leg[], now: Instant): readonly LegRead[] {
  const before = new Map(held.map(({ line, step, via }) => [`${step} ${line}`, via]));
  return found.map(({ line, step, via }) => ({
    line,
    step,
    via: turnsRead(before.get(`${step} ${line}`) ?? [], via, now),
  }));
}

/** The first lines of the legs that a reader sees whole: one that leads by itself, else the first of two that a second
 *  they see meets, with the first such second; or `null` where they see none. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function linesTold(legs: readonly LegRead[], sees: (line: string) => boolean): Lines | null {
  const seen = (leg: LegRead): boolean => leg.line === null || sees(leg.line);
  const whole = legs.find((leg) => leg.step === 0 && seen(leg));
  if (whole !== undefined) return whole.line === null ? [] : [whole.line];
  const seconds = new Map<string | null, string>();
  for (const leg of legs) {
    const via = leg.via.at(-1)?.by ?? null;
    if (leg.step === 2 && leg.line !== null && !seconds.has(via) && seen(leg)) seconds.set(via, leg.line);
  }
  for (const leg of legs) {
    const second = leg.step === 1 ? seconds.get(leg.via.at(-1)?.by ?? null) : undefined;
    if (second !== undefined && leg.line !== null && seen(leg)) return [leg.line, second];
  }
  return null;
}

/** Since when the runs have read the lines to lead the whole way, or `null` where the last did not: for two, the
 *  first run, back from the last, since which they have met at one entity. */
export function linesSince(legs: readonly LegRead[], lines: Lines): Instant | null {
  const viaOf = (step: Leg["step"], line: string | null): readonly Turn[] =>
    legs.find((leg) => leg.step === step && leg.line === line)?.via ?? [];
  const [one = null, two] = lines;
  if (two === undefined) return viaOf(0, one)[0]?.since ?? null;
  const [first, second] = [viaOf(1, one), viaOf(2, two)];
  const metAt = (turns: readonly Turn[], run: Instant) => turns.findLast((turn) => turn.since <= run)?.by;
  let since: Instant | null = null;
  for (const run of [...new Set([...first, ...second].map((turn) => turn.since))].sort().reverse()) {
    const via = metAt(first, run);
    if (via === undefined || via !== metAt(second, run)) break;
    since = run;
  }
  return since;
}

/** The sector asked of the far end of a line, and the acts that set that entity's in turn, the earliest first, each with
 *  whether it is the one asked. */
export type SectorFound = {
  readonly entity: string;
  readonly sector: Sector;
  readonly acts: readonly Omit<Act, "since">[];
};

/** The sector read of the far end of a line a result cites, each act with when a run first read it for the way. */
export type SectorRead = Omit<SectorFound, "acts"> & { readonly acts: readonly Act[] };

/** Whether the act that governs an entity's sector for the reader sets the one asked. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const sectorHolds = ({ acts }: SectorFound, sees: SeesAct): boolean => acts.findLast(sees)?.holds === true;

/** Whether the call sees an act that set a sector: any that rests on no document; else where it sees the document, and the
 *  act wasn't read in a file of it that gave way since, which is asked by the act's own time, a run having found it, it
 *  may be, before that. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const actSeen = (state: ChecksState, ctx: CallContext, { act, by }: Pick<Act, "act" | "by">): boolean =>
  by === null ||
  (state.sees(ctx, by) && !readBefore(state.record, by as Id<string>, act.slice(0, act.indexOf(" ")) as Instant));

/** The sectors read for a way with those a pass has read. */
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

export const latest = (instants: readonly Instant[]): Instant => instants.reduce((a, b) => (a > b ? a : b));
export const earliest = (instants: readonly Instant[]): Instant => instants.reduce((a, b) => (a < b ? a : b));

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
function saidSince(state: ChecksState, ctx: CallContext, { saying, read }: SayingRead, now: Instant): Instant | null {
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

/** Since when the runs have found a way to match by what the call may see, whatever lines it holds by: the latest of
 *  each thing its events say, of the sectors read and of the way itself; or `null` where the call does not see an event
 *  say one, or where the sector act that governs for it does not set the sector asked. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function waySince(state: ChecksState, ctx: CallContext, way: Way, now: Instant): Instant | null {
  const since = [way.raised];
  for (const { acts } of way.rests) {
    const one = actsSince(acts, (act) => actSeen(state, ctx, act));
    if (one === null) return null;
    since.push(one);
  }
  for (const saying of way.says) {
    const one = saidSince(state, ctx, saying, now);
    if (one === null) return null;
    since.push(one);
  }
  return latest(since);
}

// ---- what went of it ----

/** What a result told rests on, of what a letter may have said: whom its two records join, the organisations whose
 *  sector was read, and the events that it was matched by. */
export type RestsOn = {
  readonly joined: readonly string[];
  readonly sectors: readonly string[];
  readonly events: readonly string[];
};

/** Answers what the call is told went, with a letter's old file, of what a result rests on: of the lines at whom it
 *  joins, of a sector later than the one that governs, and of an event. Each is judged by the package that holds it, for
 *  this call, and none is kept. One note for each letter, by its id, with the last day. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function goneOf(state: ChecksState, ctx: CallContext): (rests: RestsOn) => readonly RemovedNote[] {
  // Where no file ever gave way, those packages have nothing to tell.
  if (bundlesGaveWay(state.record, ctx).size === 0) return () => [];
  const known = new Map<string, readonly RemovedNote[]>();
  const once = (of: string, read: () => readonly RemovedNote[]): readonly RemovedNote[] => {
    const notes = known.get(of) ?? read();
    known.set(of, notes);
    return notes;
  };
  const { organisations, time } = state;
  const ofLines = (id: string) => {
    // The first page alone gives it, whatever the page holds.
    const read = linesConcerning(organisations, ctx, id as Id<string>, LINE_KINDS, "both", null, 1);
    return read.ok ? read.value.removed : [];
  };
  const ofEvent = (id: string) => {
    const read = eventOf(time, ctx, id);
    return read.ok ? read.value.removed : [];
  };
  return ({ joined, sectors, events }) => {
    const last = new Map<string, RemovedNote>();
    for (const note of [
      ...joined.flatMap((id) => once(`lines ${id}`, () => ofLines(id))),
      ...sectors.flatMap((id) => once(`sector ${id}`, () => sectorRemovedFor(organisations, ctx, id as Id<string>))),
      ...events.flatMap((id) => once(`event ${id}`, () => ofEvent(id))),
    ])
      if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
    return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
  };
}
