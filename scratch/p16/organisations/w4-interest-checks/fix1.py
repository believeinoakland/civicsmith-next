import re
R='/home/user/w4-interest-checks/packages/substrate/'
def edit(path, pairs):
    s=open(R+path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+path,'w').write(s)

edit('interest-checks/src/told.ts',[
('''/** Whether the call sees the event say the thing. */''','''/** Whether the call sees the event say the thing. */'''),
('''/** The moment an event states: its when, or `null` where it has none and where time says that the event gives none,
 *  being put off or canceled. */''','''/** The moment an event states to the call it was read by: its when, or `null` where it has none and where time says that
 *  the event gives none, being put off or canceled. */'''),
('''  // The one attestation that governs gives the when, which whoever does not see it does not read.
  return { by: event.attestations.filter((one) => one.governs).map((one) => one.id), concerned: false };''','''  // The one attestation that governs gives the when, which whoever does not see it does not read.
  return { by: governing(event), concerned: false };'''),
('''/** How the event, as the call sees it, says the thing, or''','''/** The attestation that governs an event's when, as the call sees it: one, or none. */
const governing = (event: Event): readonly string[] =>
  event.attestations.filter((one) => one.governs).map((one) => one.id);

/** How the event, as the call sees it, says the thing, or'''),
('''/** The attestations an event held when a run first read it name whom it concerns, and those that joined them as another
 *  event was merged into it (`merged`, the aliases it had then): one of each may state it, and no other does, since an
 *  event concerns only what it was first held with. */
type Joined = { readonly since: Instant; readonly of: readonly string[]; readonly merged: number };
''','''/** The attestations an event held when a run first read it name whom it concerns, and those that joined them by the time
 *  a run found another event merged into it (`merged`, the aliases it had not had before): one of each may state it, and
 *  no other does, since an event concerns only what it was first held with. */
type Joined = { readonly since: Instant; readonly of: readonly string[]; readonly merged: readonly string[] };
'''),
('''/** Since when the runs have read an event say a thing: by each attestation that states it; of a concern, who may; and of
 *  a moment, the attestations that governed the event's when in turn. */''','''/** An act that settles something until a later one does, for whoever sees both: what it is told apart by (`act`), the
 *  document or attestation it rests on (`null` for what every reader sees), whether it settles it so that the result
 *  holds, and when a run first read it. */
type Act = { readonly act: string; readonly by: string | null; readonly holds: boolean; readonly since: Instant };

/** Since when a reader is answered by the acts, given the earliest first: the first of those that hold, back from the
 *  latest they see; `null` where the latest they see does not hold, and `"none"` where they see none. */
// canon:m3nb22 — A count is a disclosure
function actsSince(acts: readonly Act[], sees: (id: string) => boolean): Instant | "none" | null {
  const seen = acts.filter(({ by }) => by === null || sees(by));
  if (seen.length === 0) return "none";
  let since: Instant | null = null;
  for (const act of seen.reverse()) {
    if (!act.holds) break;
    since = act.since;
  }
  return since;
}

/** Since when the runs have read an event say a thing: by each attestation that states it; of a concern, who may; and of
 *  a moment, the attestations that governed the event's when in turn, and the statuses it was read with in turn, each
 *  as an act that holds where the event gives its day by it. */'''),
('''  readonly governed?: readonly Turn[];
};''','''  readonly governed?: readonly Turn[];
  readonly given?: readonly Act[];
};'''),
('''/** A way a result's events were found to match: each thing they say with since when it was read, and the pass that last
 *  found it. One that rests on no event says nothing. */
export type Way = { readonly says: readonly { readonly saying: Saying; readonly read: Read }[]; readonly pass: number };
''','''/** Lines one after another, by which a match was found to hold. */
export type Lines = readonly string[];

/** A way a result's records were found to match: each thing its events say with since when it was read; the other lines
 *  by which the same match holds that come before the ones it cites (`before`), since whoever sees any of these is told
 *  the match by them; and the pass that last found it. One that rests on no event says nothing. */
export type Way = {
  readonly says: readonly { readonly saying: Saying; readonly read: Read }[];
  readonly before: readonly Lines[];
  readonly pass: number;
};

/** A way as one evaluation finds it. */
export type WayFound = { readonly says: readonly Saying[]; readonly before: readonly Lines[] };
'''),
('''  const read = eventOf(state.time, ctx, saying.event);
  const said = read.ok ? saidBy(state, ctx, read.value, saying) : null;
  if (!read.ok || said === null) return before ?? {};
  const held = read.value.attestations.map((one) => one.id as string);
  const since = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, before?.by?.[id] ?? now]));
  if ("at" in saying)
    return {
      governed: said.by.reduce<readonly Turn[]>((turns, id) => turnsRead(turns, id, now), before?.governed ?? []),
    };
  if (!said.concerned) return { by: since(said.by) };
  const joined = before?.concerned ?? [];
  const merged = read.value.aliases.length;
  if (merged === joined.at(-1)?.merged) return { by: since(said.by), concerned: joined };
  const known = new Set(joined.flatMap((one) => one.of));
  const joining = { since: now, of: held.filter((id) => !known.has(id)), merged };
  return { by: since(said.by), concerned: [...joined, joining] };
}''','''  const read = eventOf(state.time, ctx, saying.event);
  if (!read.ok) return before ?? {};
  const event = read.value;
  if ("at" in saying) {
    const given = before?.given ?? [];
    const holds = whenOf(event) !== null;
    const status: Act = { act: `${event.statusBy} ${holds}`, by: event.statusBy, holds, since: now };
    return {
      governed: governing(event).reduce<readonly Turn[]>(
        (turns, id) => turnsRead(turns, id, now),
        before?.governed ?? [],
      ),
      given: given.at(-1)?.act === status.act ? given : [...given, status],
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
}'''),
('''  found: readonly (readonly Saying[])[],''','''  found: readonly WayFound[],'''),
('''  for (const says of found) {''','''  for (const { says, before: others } of found) {'''),
('''    ways.set(key, { says: read, pass });''','''    ways.set(key, { says: read, before: others, pass });'''),
('''/** The sector read of the far end of a line a result cites: the acts that set it so in turn while the result stood, by
 *  the document each rests on. Two on one document are seen by the same readers, and are one turn. */
export type SectorRead = {
  readonly entity: string;
  readonly acts: readonly Turn[];
};

/** The sectors read for a result with those a pass has read. */''','''/** The sector asked of the far end of a line, and the acts that set that entity's in turn, the earliest first, each with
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

/** The sectors read for a result with those a pass has read. */'''),
('''  found: readonly { readonly entity: string; readonly document: string | null }[],
  now: Instant,
): readonly SectorRead[] =>
  found.map(({ entity, document }) => ({
    entity,
    acts: turnsRead(held.find((one) => one.entity === entity)?.acts ?? [], document, now),
  }));''','''  found: readonly SectorFound[],
  now: Instant,
): readonly SectorRead[] =>
  found.map(({ entity, sector, acts }) => {
    const before = held.find((one) => one.entity === entity && one.sector === sector)?.acts ?? [];
    const since = new Map(before.map((one) => [one.act, one.since]));
    return { entity, sector, acts: acts.map((one) => ({ ...one, since: since.get(one.act) ?? now })) };
  });'''),
('''/** Since when the runs have read a concern by something among the attestations the call sees. Where it sees all that the
 *  event held at first, one of them states it; else, once events were merged, which of those seen does is not known,
 *  and it is the latest that it may be. */
function concernSince(joined: readonly Joined[], seen: ReadonlySet<string>): readonly Instant[] {
  const [first] = joined;
  if (first?.of.every((id) => seen.has(id))) return [first.since];
  const among = joined.filter((one) => one.of.some((id) => seen.has(id)));
  return among.length === 0 ? [] : [latest(among.map((one) => one.since))];
}''','''/** Since when the runs have read a concern by something among the attestations the call sees. Once events were merged,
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
}'''),
('''  if ("at" in saying) return turnSince(read.governed ?? [], (id) => seen.has(id)) ?? now;
  const known''','''  if ("at" in saying) {
    const governed = turnSince(read.governed ?? [], (id) => seen.has(id));
    const given = actsSince(read.given ?? [], (id) => seen.has(id));
    if (governed === null || given === null) return now;
    return given === "none" ? governed : latest([governed, given]);
  }
  const known'''),
('''concernSince(read.concerned ?? [], seen)''','''concernSince(read.concerned ?? [], event.value, seen)'''),
('''the latest thing its events say and of the sectors read, and none before the result itself; or `null` where the call
 *  sees no way whole, or not the document a governing sector rests on. */''','''the latest thing its events say and of the sectors read, and none before the result itself; or `null` where the call
 *  sees no way whole but by lines that others it sees come before (`Way`), or where the sector act that governs for it
 *  does not set the sector asked. */'''),
('''  result: { readonly raised: Instant; readonly rests: readonly SectorRead[]; readonly ways: readonly Way[] },
  now: Instant,
''','''  result: { readonly raised: Instant; readonly rests: readonly SectorRead[]; readonly ways: readonly Way[] },
  seesLine: (line: string) => boolean,
  now: Instant,
'''),
('''    const since = turnSince(acts, (document) => state.sees(ctx, document));
    if (since === null) return null;''','''    const since = actsSince(acts, (document) => state.sees(ctx, document));
    if (since === null || since === "none") return null;'''),
('''  const ways: Instant[] = [];
''','''  const ways: Instant[] = [];
  let isFirst = false;
'''),
('''    if (says.every((since) => since !== null)) ways.push(latest([...least, ...says]));
  }
  return ways.length === 0 ? null : earliest(ways);''','''    if (!says.every((since) => since !== null)) continue;
    ways.push(latest([...least, ...says]));
    isFirst ||= !way.before.some((lines) => lines.every(seesLine));
  }
  return isFirst ? earliest(ways) : null;'''),
('''import { dateGiven, type Event''','''import type { Sector } from "@civicsmith/substrate-organisations";
import { dateGiven, type Event'''),
])

edit('interest-checks/src/passes.ts',[
(''' *  anything held, the keys of its units in the order taken, and its work as a pass begins, on each unit
 *  (evaluated''',''' *  anything held, and its work: as a pass begins; the keys of its units, in the order taken, asked at each firing once
 *  the pass has begun; on each unit (evaluated'''),
('''  readonly units: readonly string[];
''',''),
('''  readonly begin: (tx: Transaction, pass: number) => void;
''','''  readonly begin: (tx: Transaction, pass: number) => void;
  readonly units: () => readonly string[];
'''),
('''[...work.units].sort()''','''[...work.units()].sort()'''),
('''(name, last_ms, mark, pass, cursor) VALUES (${work.name}, 0, ${work.mark()}, ${begun}, '')''','''(name, last_ms, mark, pass, cursor, checks) VALUES (${work.name}, 0, ${work.mark()}, ${begun}, '', '{}')'''),
])

edit('interest-checks/src/tables.ts',[
('''and the pass
 *  under way (its number, and the last unit it finished, `null` between passes). It''','''and the pass
 *  under way (its number, the last unit it finished, `null` between passes, and the version each check stood at as it
 *  began, as JSON). It'''),
('''pass INTEGER NOT NULL, cursor TEXT)''','''pass INTEGER NOT NULL, cursor TEXT, checks TEXT NOT NULL)'''),
('''the sector acts read (`rests`)''','''the sectors read, with the acts that set them (`rests`)'''),
('''and each way the events were found to match (`ways`), these two''','''and each way they were found to match (`ways`), these two'''),
])

edit('organisations/src/offices.ts',[
('''/** The sector act that governs for the call, or `null` where it may see none. */
export const sectorSeen = (state: OrgState, ctx: CallContext, organisation: string): SectorHeld | null =>
  sectorsSeen(state, ctx, organisation).next().value ?? null;

''',''),
('''function* sectorsSeen(''','''export function* sectorsSeen('''),
])
for f in ['organisations/contract.ts']:
    edit(f,[
('''  sectorFor as sectorForImpl,''','''  sectorsFor as sectorsForImpl,'''),
('''/** Takes the handle, the call's context and an organisation, and answers the sector act that governs for the call,
 *  the first that `sectorsOf` answers, with the passage it rests on; or `null` where the call may see none. */''','''/** Takes the handle, the call's context and an organisation, and answers its sector acts as `sectorsOf` answers them to
 *  the call, latest first, each with the passage it rests on: the first governs for the call; none where the call may
 *  see none. */'''),
('''export const sectorFor: (organisations: Organisations, ctx: CallContext, entity: Id<string>) => SectorHeld | null =
  sectorForImpl;''','''export const sectorsFor: (
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
) => readonly SectorHeld[] = sectorsForImpl;'''),
])
edit('../../docs/engineering/slices/splits/contracts/substrate-organisations.ts',[
('''/** Takes the handle, the call's context and an organisation, and answers the sector act that governs for the call,
 *  the first that `sectorsOf` answers, with the passage it rests on; or `null` where the call may see none. */''','''/** Takes the handle, the call's context and an organisation, and answers its sector acts as `sectorsOf` answers them to
 *  the call, latest first, each with the passage it rests on: the first governs for the call; none where the call may
 *  see none. */'''),
('''export declare const sectorFor: (''','''export declare const sectorsFor: ('''),
(''') => SectorHeld | null;''',''') => readonly SectorHeld[];'''),
])
edit('organisations/src/above.ts',[
('''export const sectorFor = (organisations: Organisations, ctx: CallContext, entity: Id<string>): SectorHeld | null =>
  sectorSeen(OrgState.of(organisations).serve(), ctx, entity);''','''export const sectorsFor = (
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
): readonly SectorHeld[] => [...sectorsSeen(OrgState.of(organisations).serve(), ctx, entity)];'''),
])
edit('organisations/CLAUDE.md',[('`sectorFor`','`sectorsFor`')])
edit('organisations/test/workers/above.cases.ts',[
('  sectorFor,','  sectorsFor,'),
('''      assert.equal(sectorFor(w.organisations, ann, town), null);''','''      const sectors = (ctx: typeof ann) => sectorsFor(w.organisations, ctx, town).map(({ sector }) => sector);
      assert.deepEqual(sectors(ann), []);'''),
('''      assert.equal(sectorFor(w.organisations, ann, town)?.sector, "nonprofit");
      assert.equal(sectorFor(w.organisations, bo, town)?.sector, "government", "the latest that Bo may see");''','''      assert.deepEqual(sectors(ann), ["nonprofit", "government"]);
      assert.deepEqual(sectors(bo), ["government"], "those that Bo may see");'''),
])
edit('../edge/words/src/words/acts.ts',[('define_check: ["Write a check on ties", "Nothing is checked by it until it is switched on."','define_check: ["Write a check on ties", "It runs in every project, and what it finds is shown once its reliability is recorded."')])
edit('money/contract.ts',[(''' *  held. Read by
 *  `substrate/organisations`' interest checks and by the person's page. */''',''' *  held. Read by `substrate/interest-checks`' run and by the person's page. */''')])
