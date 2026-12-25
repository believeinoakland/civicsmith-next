R='/home/user/w4-interest-checks/packages/substrate/interest-checks/'
def sub(p,pairs):
    s=open(R+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+p,'w').write(s)
def cut(s,a,b,new):
    assert s.count(a)==1,(s.count(a),a); i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
# ---------------- checks.ts
p=R+'src/checks.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r('''import {
  EVENTS_CONCERNING_MAX,
  type Event,
  eventOf,
  eventsConcerning,
''','''import {
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventKind,
  eventIdsConcerning,
  eventListed,
  eventOf,
  eventsConcerning,
''')
r('  CheckCut,\n',''); r('CHECK_COUNT, CHECK_CUT, CHECK_GATE','CHECK_COUNT, CHECK_GATE')
r('import { periodic, runPass } from "./passes.ts";','import { periodic, runPass, type Segment } from "./passes.ts";')
r('  whenOf,\n} from "./told.ts";','} from "./told.ts";')
r('''/** One end from outside, or why it is refused. */''','''const EVENT_KIND_KEYS: Readonly<Record<EventKind, true>> = {
  meeting: true,
  vote: true,
  adoption: true,
  enactment: true,
  signing: true,
  award: true,
  payment: true,
  transfer: true,
  filing: true,
  order: true,
  hearing: true,
  issuance: true,
  publication: true,
  statement: true,
  communication: true,
  appointment: true,
  departure: true,
  inspection: true,
  discretion: true,
  waiver: true,
  assessment: true,
  renewal: true,
  termination: true,
  expiry: true,
  other: true,
};
const EVENT_KINDS = Object.keys(EVENT_KIND_KEYS) as readonly EventKind[];

/** One end from outside, or why it is refused. */''')
r('''/** Time's roles, money's kinds''','''/** Time's roles and kinds of event, money's kinds''')
r('''    sql`SELECT facts FROM ${CHECK_COUNT} WHERE check_id = ${check} AND version = ${version} AND facts IS NOT NULL`,
  );
  if (counted.length === 0) return null;
  return counted.filter((row) =>
    json<readonly Counted[]>(row.facts).some(
      (fact) =>
        fact.rests.every((sector) => sectorHolds(sector, (document) => state.sees(ctx, document))) &&
        inputSeen(state, ctx, fact) &&
        (fact.says === undefined || saysTo(state, ctx, fact.says)),
    ),
  ).length;
''','''    sql`SELECT person, facts FROM ${CHECK_COUNT} WHERE check_id = ${check} AND version = ${version} AND facts IS NOT NULL`,
  );
  if (counted.length === 0) return null;
  const seen = new Set<string>();
  for (const row of counted) {
    if (seen.has(text(row.person))) continue;
    const isSeen = json<readonly Counted[]>(row.facts).some(
      (fact) =>
        fact.rests.every((sector) => sectorHolds(sector, (document) => state.sees(ctx, document))) &&
        inputSeen(state, ctx, fact) &&
        (fact.says === undefined || saysTo(state, ctx, fact.says)),
    );
    if (isSeen) seen.add(text(row.person));
  }
  return seen.size;
''')
r(''' *  nothing of those withheld. Beside them, whose facts the last pass did not read to their end. */
// canon:8ghvb1 — Undetermined is a first-class answer
''',''' *  nothing of those withheld. */
''')
r('): Answer<Page<CheckNoticed> & { readonly cut: readonly CheckCut[] }, "arguments_malformed" | "position_malformed"> {','): Answer<Page<CheckNoticed>, "arguments_malformed" | "position_malformed"> {')
r('next: null, cut: [] });','next: null });'); r('  const cut = cutsFor(state, ctx, project);\n','')
r('next: last, cut });','next: last });'); r('return accept({ items, next: null, cut });','return accept({ items, next: null });')
# evaluation
s=cut(s,'/** The moment of an event as an evaluation places it.','/** Lines one after another that lead from one entity to another, with what',open('/tmp/claude-0/s/952222146101/scratchpad/organisations/w4-interest-checks/eval1.ts').read())
r('''  state: ChecksState,
  ctx: CallContext,
  a: string,
  b: string,
  join: readonly LineKind[] | null,
  cuts: Cuts,
): readonly Path[] {''','''  held: Held,
  a: string,
  b: string,
  join: readonly LineKind[] | null,
): readonly Path[] {''')
r('''  for (const line of cuts.lines(state, ctx, a, ["post_in", "part_of"], "from"))''','''  for (const line of held.lines(a, ["post_in", "part_of"], "from"))''')
r('''  const joining = new Map<string, readonly Line[]>();
  // Each start is read, whichever joins, so that a cut found does not turn on a line some reader may not see.
  for (const { start, path } of starts) {
    const lines =
      joining.get(start) ?? cuts.lines(state, ctx, start, join, "from").filter((one) => one.to.entity === b);
    joining.set(start, lines);
    for (const line of lines) kept(paths, along(path, line));
  }
''','''  for (const { start, path } of starts)
    for (const line of held.lines(start, join, "from")) if (line.to.entity === b) kept(paths, along(path, line));
''')
r('''function reach(
  state: ChecksState,
  ctx: CallContext,
  person: string,
  hops: number,
  cuts: Cuts,
): ReadonlyMap<string, readonly Path[]> {''','''function reach(held: Held, person: string, hops: number): ReadonlyMap<string, readonly Path[]> {''')
r('''    const read = new Map<string, readonly Line[]>();
    for (const { one, path } of frontier) {
      const lines = read.get(one) ?? cuts.lines(state, ctx, one, HOP_KINDS, "both");
      read.set(one, lines);
      for (const line of lines) {''','''    for (const { one, path } of frontier) {
      for (const line of held.lines(one, HOP_KINDS, "both")) {''')
ev=open('/tmp/claude-0/s/952222146101/scratchpad/organisations/w4-interest-checks/eval2.ts').read()
s=cut(s,'/** One check over one person, as the call sees what it reads:','/** How long the checks wait before running again',ev)
r('''/** A result found: the inputs it cites, the sectors read for them, and each way it was found. */''','''/** A result found: the inputs it cites, the sectors read for them, and each way it was found. */''')
open(p,'w').write(s)
# ---------------- tables / readings
sub('src/readings.ts',[('CHECK_COUNT, CHECK_CUT, CHECK_GATE','CHECK_COUNT, CHECK_GATE'),('    [CHECK_CUT.name]: SAYS_NOTHING,\n','')])
p=R+'src/tables.ts'; s=open(p).read()
s=cut(s,"/** Each read of an entity's facts that a check version's pass cut","/** When the checks' run last finished a pass",'')
r('  CHECK_CUT,\n','')
r('''// check raises, whom it counted and whom it did not read whole stand here alone, never on the person.''','''// check raises and whom it counted stand here alone, never on the person.''')
r(''' *  for one it has not reached). A reader's count is of the people it may see so counted, so no number is held. */''',''' *  for one it has not reached). They stand in as many rows as `COUNT_PART` asks (`part`), since a row holds only so
 *  much. A reader's count is of the people it may see so counted, so no number is held. */''')
r('person TEXT NOT NULL, facts TEXT, found TEXT, PRIMARY KEY (check_id, version, person))','person TEXT NOT NULL, part INTEGER NOT NULL, facts TEXT, found TEXT, PRIMARY KEY (check_id, version, person, part))')
r(''' *  under way (its number, the last unit it finished, `null` between passes, and the version each check stood at as it
 *  began, as JSON). It never leaves: a copy holding no row
 *  runs at once. */''',''' *  under way (its number; the last unit it finished, `null` between passes; the unit it stopped within and the last fact
 *  done there, as JSON, or `null`; and the version each check stood at as it began, as JSON). It never leaves: a copy
 *  holding no row runs at once. */''')
r('cursor TEXT, checks TEXT NOT NULL)','cursor TEXT, within TEXT, checks TEXT NOT NULL)')
open(p,'w').write(s)
# ---------------- passes
sub('src/passes.ts',[
('''// The checks' periodic run: a pass over units of work in a fixed order, resumed where the last firing stopped. A firing works within its budget and leaves the pass due where it stops; what a pass raises is stamped with
// its number, and what no unit of it raised again is removed when it ends, so a firing repeated changes nothing.
''','''// The checks' periodic run: a pass over units of work in a fixed order, each in one segment or more, resumed where the
// last firing stopped, within a unit too. A firing works within its budget and leaves the pass due where it stops; what
// a pass raises is stamped with its number, and what no unit of it raised again is removed when it ends, so a firing
// repeated changes nothing.
'''),
('import { text } from "./shapes.ts";','import { json, text } from "./shapes.ts";'),
('''export const BUDGET_MS = 1000;
''','''export const BUDGET_MS = 1000;

/** The most segments one firing does, whatever the clock says: it stands still while a run waits on nothing. */
// canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
const SEGMENTS_MAX = 500;

/** One segment of a unit, evaluated outside any transaction: what it writes, and where in the unit it stopped, or `null`
 *  where the unit is done. */
export type Segment = { readonly write: (tx: Transaction) => void; readonly after: string | null };
'''),
(''' *  anything held, and its work: as a pass begins; the keys of its units, in the order taken, asked at each firing once
 *  the pass has begun; on each unit (evaluated outside any transaction, answering what it writes) and as the pass ends with every unit done. */''',''' *  anything held, and its work: as a pass begins; the keys of its units, in the order taken, asked at each firing once
 *  the pass has begun; on each unit, segment by segment, each evaluated as it is asked for, from its start or from where
 *  a firing before stopped (`after`); and as the pass ends with every unit done. */'''),
('''  readonly unit: (key: string, pass: number) => Promise<(tx: Transaction) => void>;''','''  readonly unit: (key: string, pass: number, after: string | null) => Iterable<Segment>;'''),
('''/** Runs a pass from where it stopped, one unit per transaction, until every unit is done or the budget is spent before
 *  the next (at least one unit a firing); answers whether the pass ended. A unit whose key sorts before the last one done is left to the next pass. */''','''/** Runs a pass from where it stopped, one segment per transaction, until every unit is done or the firing has done what
 *  it may before the next (at least one segment a firing); answers whether the pass ended. A unit whose key sorts before
 *  the last one done is left to the next pass. */'''),
('sql`SELECT pass, cursor FROM ${RUN}','sql`SELECT pass, cursor, within FROM ${RUN}'),
('''pass, cursor, checks) VALUES (${work.name}, 0, ${work.mark()}, ${begun}, '', '{}') ON CONFLICT (name) DO UPDATE SET mark = excluded.mark, pass = excluded.pass, cursor = \'\'`''','''pass, cursor, within, checks) VALUES (${work.name}, 0, ${work.mark()}, ${begun}, '', NULL, '{}') ON CONFLICT (name) DO UPDATE SET mark = excluded.mark, pass = excluded.pass, cursor = '', within = NULL`'''),
('''  let done = 0;
  for (const key of [...work.units()].sort()) {
    if (key <= cursor) continue;
    // At least one unit a firing, so a pass always moves on.
    if (done > 0 && state.nowMs() - began > BUDGET_MS) return false;
    done += 1;
    const write = await work.unit(key, pass);
    inTransaction(state, ctx, (tx) => {
      write(tx);
      runIn(tx, sql`UPDATE ${RUN} SET cursor = ${key} WHERE name = ${work.name}`);
      return accept(true);
    });
  }
''','''  const stopped = row === undefined || row.within === null ? null : json<Stopped>(row.within);
  let done = 0;
  for (const key of [...work.units()].sort()) {
    if (key <= cursor) continue;
    const segments = work.unit(key, pass, stopped?.unit === key ? stopped.after : null)[Symbol.iterator]();
    for (let isDone = false; !isDone; ) {
      // At least one segment a firing, so a pass always moves on.
      if (done > 0 && (done >= SEGMENTS_MAX || state.nowMs() - began > BUDGET_MS)) return false;
      const { value } = segments.next();
      if (value === undefined) break;
      const { write, after }: Segment = value;
      done += 1;
      isDone = after === null;
      const at = after === null ? null : JSON.stringify({ unit: key, after } satisfies Stopped);
      inTransaction(state, ctx, (tx) => {
        write(tx);
        runIn(
          tx,
          after === null
            ? sql`UPDATE ${RUN} SET cursor = ${key}, within = NULL WHERE name = ${work.name}`
            : sql`UPDATE ${RUN} SET within = ${at} WHERE name = ${work.name}`,
        );
        return accept(true);
      });
    }
  }
'''),
('''/** Runs a pass from where''','''/** The unit that a firing stopped within, and where in it. */
type Stopped = { readonly unit: string; readonly after: string };

/** Runs a pass from where'''),
])
# ---------------- told
sub('src/told.ts',[
('import { dateGiven, type Event, eventOf, type Role } from "@civicsmith/substrate-time";','''import {
  attestationSeen,
  dateGiven,
  type Event,
  type EventOffs,
  eventOf,
  eventOffs,
  offReadBy,
  type Role,
} from "@civicsmith/substrate-time";'''),
('''/** An act that settles something until a later one does, for whoever sees both: what it is told apart by (`act`), the
 *  document or attestation it rests on (`null` for what every reader sees), whether it settles it so that the result
 *  holds, and when a run first read it. */
''','''/** What an event was read to tell each reader of whether it gives its day, in turn, each with when a run first read it so,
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
'''),
('''/** Since when a reader is answered by the acts, given the earliest first: the first of those that hold, back from the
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
''','''/** Since when a reader is answered by the acts, given the earliest first: the first run, back from the last that read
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
'''),
(''' *  a moment, the attestations that governed the event's when in turn, and the statuses it was read with in turn, each
 *  as an act that holds where the event gives its day by it. */''',''' *  a moment, the attestations that governed the event's when in turn, and what told each reader whether the event gives
 *  its day, in turn. */'''),
('  readonly given?: readonly Act[];','  readonly given?: readonly Stood[];'),
(''' *  the match by them; and the pass that last found it. One that rests on no event says nothing. */
export type Way = {
  readonly says: readonly { readonly saying: Saying; readonly read: Read }[];
  readonly before: readonly Lines[];
  readonly pass: number;
};''',''' *  the match by them; how many of the lines cited lead to the second record's holder, since the same lines may be read
 *  as leading there or as joining the two; and the pass that last found it. One that rests on no event says nothing. */
export type Way = {
  readonly says: readonly { readonly saying: Saying; readonly read: Read }[];
  readonly before: readonly Lines[];
  readonly leading: number;
  readonly pass: number;
};'''),
('export type WayFound = { readonly says: readonly Saying[]; readonly before: readonly Lines[] };','''export type WayFound = {
  readonly says: readonly Saying[];
  readonly before: readonly Lines[];
  readonly leading: number;
};'''),
('''    const given = before?.given ?? [];
    const holds = whenOf(event) !== null;
    const status: Act = { act: `${event.statusBy} ${holds}`, by: event.statusBy, holds, since: now };
''','''    const given = before?.given ?? [];
    const offs = eventOffs(state.time, ctx, event.id, true);
    const isNew = offs !== null && canonicalJson(given.at(-1)?.offs ?? null) !== canonicalJson(offs);
'''),
('''      given: given.at(-1)?.act === status.act ? given : [...given, status],''','''      given: isNew ? [...given, { offs, since: now }] : given,'''),
('''  const keyOf = (says: readonly Saying[]) => canonicalJson(says as unknown as JsonValue);
  const ways = new Map(held.map((way) => [keyOf(way.says.map((one) => one.saying)), way]));
  for (const { says, before: others } of found) {
    const key = keyOf(says);''','''  const keyOf = (says: readonly Saying[], leading: number) => canonicalJson({ says, leading } as unknown as JsonValue);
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
    const key = keyOf(says, leading);'''),
('    ways.set(key, { says: read, before: others, pass });','    ways.set(key, { says: read, before: others, leading, pass });'),
('''    const given = actsSince(read.given ?? [], (id) => seen.has(id));
    if (governed === null || given === null) return now;
    return given === "none" ? governed : latest([governed, given]);''','''    const given = stoodSince(read.given ?? [], (offs) =>
      offReadBy(offs, (by) => attestationSeen(state.time, ctx, by)),
    );
    return governed === null || given === null ? now : latest([governed, given]);'''),
('    if (since === null || since === "none") return null;','    if (since === null) return null;'),
])
sub('test/readings.test.ts',[])
