import re
b='/home/user/w4-interest-checks/packages/substrate/interest-checks/src/'
def sub(f,pairs):
    s=open(b+f).read()
    for a,c in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,c)
    open(b+f,'w').write(s)
def cut(f,start,end,new):
    s=open(b+f).read(); i=s.index(start); j=s.index(end,i); assert s.count(start)==1,start
    open(b+f,'w').write(s[:i]+new+s[j:])

# ---- told.ts
cut('told.ts','/** Lines one after another, by which a match','/** What a run reads of a saying now','''/** Lines one after another, by which a match was found to hold. */
export type Lines = readonly string[];

/** Lines by which a match holds, with when a run first read that they do. */
export type LinesRead = { readonly lines: Lines; readonly since: Instant };

/** A way two records were found to match: when a run first raised it, the sectors read for it, and each thing its events
 *  say with since when it was read; and the lines by which it holds, those that lead to the second record's holder
 *  (`paths`) and those that join the two counterparties (`joins`), in the order that a reader is told it by: by the
 *  first of each that they see. One that rests on no event says nothing. */
export type Way = {
  readonly raised: Instant;
  readonly rests: readonly SectorRead[];
  readonly says: readonly SayingRead[];
  readonly paths: readonly LinesRead[];
  readonly joins: readonly LinesRead[];
};

/** A thing an event says, with since when the runs have read it. */
export type SayingRead = { readonly saying: Saying; readonly read: Read };

''')
cut('told.ts','/** The ways held of a result with those','/** The sector asked of the far end','''/** What a run reads now of what a way's events say, each kept with since when it was read. */
export const sayingsRead = (
  state: ChecksState,
  ctx: CallContext,
  held: readonly SayingRead[],
  found: readonly Saying[],
  now: Instant,
): readonly SayingRead[] =>
  found.map((saying, i) => ({ saying, read: readNow(state, ctx, saying, held[i]?.read ?? null, now) }));

/** The lines by which a run finds a way to hold, in its order, those kept with when it was that a run read them first. */
export function linesRead(held: readonly LinesRead[], found: readonly Lines[], now: Instant): readonly LinesRead[] {
  const since = new Map(held.map((one) => [one.lines.join(" "), one.since]));
  return found.map((lines) => ({ lines, since: since.get(lines.join(" ")) ?? now }));
}

''')
sub('told.ts',[
('/** The sector read of the far end of a line a result cites, each act with when a run first read it for the result. */','/** The sector read of the far end of a line a result cites, each act with when a run first read it for the way. */'),
('/** The sectors read for a result with those a pass has read. */','/** The sectors read for a way with those a pass has read. */'),
('const latest = (','export const latest = ('),('const earliest = (','export const earliest = ('),
('  { saying, read }: Way["says"][number],','  { saying, read }: SayingRead,'),
])
s=open(b+'told.ts').read(); i=s.index('/** When a run first raised a result by what the call may see')
s=s[:i]+'''/** Since when the runs have found a way to match by what the call may see, whatever lines it holds by: the latest of
 *  each thing its events say, of the sectors read and of the way itself; or `null` where the call does not see an event
 *  say one, or where the sector act that governs for it does not set the sector asked. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function waySince(state: ChecksState, ctx: CallContext, way: Way, now: Instant): Instant | null {
  const since = [way.raised];
  for (const { acts } of way.rests) {
    const one = actsSince(acts, (document) => state.sees(ctx, document));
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
'''
open(b+'told.ts','w').write(s)

# ---- tables.ts
cut('tables.ts','/** What the checks noticed, held apart','/** Each person a check version','''/** What the checks noticed, held apart: one row for each way that two records were found to match for a check's version,
 *  keyed by the two (`first_id`, `second_id`) and by what their events say (`way`, as JSON), so a run over unchanged
 *  inputs adds nothing. Beside the key, all as JSON: the two with their owners (`ends`), and what `Way` names, with
 *  when a run first read each so: the sectors read, with the acts that set them (`rests`), what the events say
 *  (`says`), and the lines that lead from the one to the other (`paths`) and join them (`joins`), which hold every line
 *  by which the match holds once, however many. Then when a run first raised the way, by whatever it was, and the pass
 *  that last did: one that no pass raises again is removed when that pass ends. What a reader is told is made of these
 *  rows as they read, one result for each match of the lines they see. */
// canon:h98657 — A check's results go to their own table, never stored on the person
export const CHECK_RESULT = table(
  "check_result",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_id TEXT NOT NULL, first_id TEXT NOT NULL, version INTEGER NOT NULL, second_id TEXT NOT NULL, way TEXT NOT NULL, ends TEXT NOT NULL, rests TEXT NOT NULL, says TEXT NOT NULL, paths TEXT NOT NULL, joins TEXT NOT NULL, made_at TEXT NOT NULL, pass INTEGER NOT NULL, UNIQUE (check_id, first_id, version, second_id, way))`,
  ]),
);

''')
sub('tables.ts',[
(''' *  much. A reader's count is of the people it may see so counted, so no number is held. */''',''' *  much. A reader's count is of the people it may see so counted, so no number is held. A version that a pass counts
 *  has a row of no person and no fact besides, which says that it was counted, though it be of nobody. */'''),
('the unit it stopped within and the last fact\n *  done there, as JSON, or `null`;','the unit it stopped within and where in it the\n *  next firing begins, as JSON, or `null`;'),
])

# ---- passes.ts
sub('passes.ts',[
('''what it writes, and where in the unit it stopped, or `null`
 *  where the unit is done. */
export type Segment = { readonly write: (tx: Transaction) => void; readonly after: string | null };''','''what it writes, and where in the unit the next one
 *  begins, or `null` where the unit is done. */
export type Segment = { readonly write: (tx: Transaction) => void; readonly next: string | null };'''),
('''from its start or from where
 *  a firing before stopped (`after`);''','''from its start or from where
 *  a firing before stopped (`from`);'''),
('readonly unit: (key: string, pass: number, after: string | null)','readonly unit: (key: string, pass: number, from: string | null)'),
('''/** The unit that a firing stopped within, and where in it. */
type Stopped = { readonly unit: string; readonly after: string };''','''/** The unit that a firing stopped within, and where in it the next begins. */
type Stopped = { readonly unit: string; readonly from: string };'''),
('stopped.after : null','stopped.from : null'),
('const { write, after }: Segment','const { write, next }: Segment'),
('isDone = after === null;','isDone = next === null;'),
('const at = after === null ? null : JSON.stringify({ unit: key, after } satisfies Stopped);','const at = next === null ? null : JSON.stringify({ unit: key, from: next } satisfies Stopped);'),
('          after === null\n','          next === null\n'),
])

# ---- checks.ts
sub('checks.ts',[
('''  foundFor,
  holdsRole,
  type Lines,
  othersIn,
  type Saying,
  type SectorFound,
  type SectorRead,
  saysTo,
  sectorHolds,
  sectorsRead,
  type Way,
  type WayFound,
  waysRead,
''','''  earliest,
  holdsRole,
  type Lines,
  type LinesRead,
  latest,
  linesRead,
  othersIn,
  type Saying,
  type SectorFound,
  sayingsRead,
  saysTo,
  sectorHolds,
  sectorsRead,
  type Way,
  waySince,
'''),
('''/** A result's key, which is its place in a page: its check, its version and the facts it cites, in the order cited, all of
 *  which whoever is shown it is told. */
const resultKey = (check: string, version: number, inputs: readonly Input[]): string =>
  canonicalJson({ check, version, derivation: inputs.map((input) => input.id) });
''','''/** A result's key, which is its place in a page: its check, its version and the facts it cites, in the order cited, all of
 *  which whoever is shown it is told. Keys sort by the check, then by the first fact cited. */
const resultKey = (check: string, version: number, derivation: readonly string[]): string =>
  canonicalJson({ check, version, derivation });
'''),
])
cut('checks.ts','/** Whether a position from outside is of the form','/** Whether the call reads what the checks noticed','''/** The check and the first fact that a position from outside names, or `null` where it is of no form a page answers. */
function positionRead(value: string): { readonly check: string; readonly first: string } | null {
  try {
    const key = JSON.parse(value) as unknown;
    if (!isObject(key) || !keysAre(key, ["check", "version", "derivation"])) return null;
    const first: unknown = Array.isArray(key.derivation) ? key.derivation[0] : null;
    return typeof key.check === "string" && typeof first === "string" ? { check: key.check, first } : null;
  } catch {
    return null;
  }
}

''')

cut('checks.ts','/** Judges, for one call, the results of versions','/** A page of what one version noticed','''/** The most rows that one read of what the checks noticed takes: what follows is read after it. */
const ROWS_READ = 100;

/** A place among the rows of what the checks noticed, in the order they are read in. */
type RowPlace = readonly [check: string, first: string, version: number, second: string, way: string];

/** The rows of what the checks noticed that come after the place: all of them, or those of one version of its check. */
function* resultRows(state: ChecksState, from: RowPlace, only: number | null): Generator<Row> {
  let place = from;
  for (let more = true; more; ) {
    const [check, first, version, second, way] = place;
    const rows = state.rows(
      only === null
        ? sql`SELECT * FROM ${CHECK_RESULT} WHERE (check_id, first_id, version, second_id, way) > (${check}, ${first}, ${version}, ${second}, ${way}) ORDER BY check_id, first_id, version, second_id, way LIMIT ${ROWS_READ}`
        : sql`SELECT * FROM ${CHECK_RESULT} WHERE check_id = ${check} AND version = ${only} AND (first_id, version, second_id, way) > (${first}, ${version}, ${second}, ${way}) ORDER BY check_id, first_id, version, second_id, way LIMIT ${ROWS_READ}`,
    );
    yield* rows;
    const last = rows.at(-1);
    more = last !== undefined && rows.length === ROWS_READ;
    if (last !== undefined)
      place = [check_(last), text(last.first_id), Number(last.version), text(last.second_id), text(last.way)];
  }
}

/** The rows one after another that share a key, together. */
function* together(rows: Iterable<Row>, keyOf: (row: Row) => string): Generator<readonly [Row, ...Row[]]> {
  let group: [Row, ...Row[]] | null = null;
  for (const row of rows) {
    if (group !== null && keyOf(group[0]) === keyOf(row)) group.push(row);
    else {
      if (group !== null) yield group;
      group = [row];
    }
  }
  if (group !== null) yield group;
}

/** A result as a call is told it, with its key. */
type Told = { readonly key: string; readonly noticed: CheckNoticed };

/** Judges, for one call, the rows of two records that a check's version matched: each result as the call is told it, one
 *  for each way that it sees, by the first lines that it sees of those by which the way holds; none where it may not see
 *  both records, or a way they were found to match, or lines by which it holds, or where a sector is not the one asked
 *  by the acts it sees. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function judging(state: ChecksState, ctx: CallContext): (rows: readonly [Row, ...Row[]]) => readonly Told[] {
  const now = state.now();
  const known = new Map<string, boolean>();
  const sees = (input: Input): boolean => {
    const isSeen = known.get(input.id) ?? inputSeen(state, ctx, input);
    known.set(input.id, isSeen);
    return isSeen;
  };
  const seesLines = ({ lines }: LinesRead): boolean => lines.every((id) => sees({ owner: "line", id }));
  const versions = new Map<string, { readonly denominator: string; readonly counted: number | null }>();
  const versionTold = (check: string, version: number) => {
    const key = `${check} ${version}`;
    const [defined] = versions.has(key)
      ? []
      : state.rows(sql`SELECT denominator FROM ${CHECK_VERSION} WHERE check_id = ${check} AND version = ${version}`);
    const told = versions.get(key) ?? {
      denominator: text(defined?.denominator ?? ""),
      counted: countedFor(state, ctx, check, version),
    };
    versions.set(key, told);
    return told;
  };
  return (rows) => {
    const check = text(rows[0].check_id) as CheckId;
    const version = Number(rows[0].version);
    const [first, second] = json<readonly [Input, Input]>(rows[0].ends);
    if (!sees(first) || !sees(second)) return [];
    const seen = rows.flatMap((row) => {
      const paths = json<Way["paths"]>(row.paths);
      const joins = json<Way["joins"]>(row.joins);
      const [rests, says] = [json<Way["rests"]>(row.rests), json<Way["says"]>(row.says)];
      const since = waySince(state, ctx, { raised: text(row.made_at) as Instant, rests, says, paths, joins }, now);
      return since === null ? [] : [{ since, paths, joins }];
    });
    const told = new Map<string, Told>();
    for (const { paths, joins } of seen) {
      const [path, join] = [paths.find(seesLines), joins.find(seesLines)];
      if (path === undefined || join === undefined) continue;
      const derivation = [first.id, ...path.lines, second.id, ...join.lines] as Id<string>[];
      const key = resultKey(check, version, derivation);
      if (told.has(key)) continue;
      // Every way that the call sees and that holds by these lines says when a run raised the result, though it be told
      // of that way by lines before these.
      const found = seen.flatMap((way) => {
        const [by, joined] = [linesIn(way.paths, path.lines), linesIn(way.joins, join.lines)];
        return by === undefined || joined === undefined ? [] : [latest([way.since, by.since, joined.since])];
      });
      told.set(key, {
        key,
        noticed: { check, version, derivation, ...versionTold(check, version), found: earliest(found) },
      });
    }
    return [...told.values()];
  };
}

/** The lines given, among those by which a way holds. */
const linesIn = (held: readonly LinesRead[], lines: Lines): LinesRead | undefined =>
  held.find((one) => one.lines.length === lines.length && one.lines.every((id, at) => id === lines[at]));

/** What the checks shown for the project noticed, as the call is told it, in the order of the results' keys, from the
 *  place on. */
function* toldFor(
  state: ChecksState,
  ctx: CallContext,
  project: string,
  from: RowPlace,
  only: number | null,
): Generator<Told> {
  const judge = judging(state, ctx);
  const shown = new Map<string, boolean>();
  const isShown = (check: string, version: number): boolean => {
    const key = `${check} ${version}`;
    const known = shown.get(key) ?? shownFor(state, check, version, project);
    shown.set(key, known);
    return known;
  };
  const firstOf = (row: Row): string => `${text(row.check_id)} ${text(row.first_id)}`;
  const pairs = together(
    resultRows(state, from, only),
    (row) => `${firstOf(row)} ${Number(row.version)} ${text(row.second_id)}`,
  );
  let first = "";
  let told: Told[] = [];
  // Keys sort by the check and the first fact, as the rows do, and beyond these by the lines that each reader is told.
  const inOrder = (): readonly Told[] => told.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  for (const rows of pairs) {
    if (firstOf(rows[0]) !== first) {
      yield* inOrder();
      told = [];
      first = firstOf(rows[0]);
    }
    if (isShown(text(rows[0].check_id), Number(rows[0].version))) told.push(...judge(rows));
  }
  yield* inOrder();
}

/** A page of what the checks switched on for a project noticed, in the order of the results' keys, so a position tells
 *  nothing of those withheld. */
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
export async function checkResultsRun(
  state: ChecksState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<CheckNoticed>, "arguments_malformed" | "position_malformed"> {
  const args = parseCheckResults(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const { after, project } = args.value;
  const from = after === null ? { check: "", first: "" } : positionRead(after);
  if (from === null) return refuse("position_malformed");
  if (!readsFor(ctx, project)) return accept({ items: [], next: null });
  const items: CheckNoticed[] = [];
  let last = "";
  for (const { key, noticed } of toldFor(state, ctx, project, [from.check, from.first, 0, "", ""], null)) {
    if (after !== null && key <= after) continue;
    if (items.length === limit) return accept({ items, next: last });
    items.push(noticed);
    last = key;
  }
  return accept({ items, next: null });
}

''')
sub('checks.ts',[
('[check_(last), ','[text(last.check_id), '),
('''  const judge = judging(state, ctx);
  const isShown = readsFor(ctx, project) && shownFor(state, check, version, project);
  const rows = isShown
    ? state.rows(
        sql`SELECT * FROM ${CHECK_RESULT} WHERE check_id = ${check} AND version = ${version} ORDER BY result_key`,
      )
    : [];
  const all = rows
    .flatMap((row) => {
      const noticed = judge(row);
      return noticed === null ? [] : [{ key: text(row.result_key), noticed }];
    })
''','''  const told = readsFor(ctx, project) ? toldFor(state, ctx, project, [check, "", 0, "", ""], version) : [];
  const all = [...told]
'''),
('''/** What one firing reads, as the run sees it: all that is held of each entity it comes to, however much, so that what some
 *  reader may not see never leaves unread what they may. Lines and sectors, which many units come back to, are read
 *  once a firing, which waits on nothing in between, so none changes under it. */''','''/** The most of what was read last that is kept at hand, in lines, acts or paths, so that a firing never holds all that it
 *  has read. */
const AT_HAND = 10_000;

/** What was read last by its keys, let go all together once it is more than `AT_HAND`, and read again when asked for. */
class AtHand<T> {
  readonly #kept = new Map<string, readonly T[]>();
  #size = 0;

  of(key: string, read: () => readonly T[]): readonly T[] {
    const known = this.#kept.get(key);
    if (known !== undefined) return known;
    const made = read();
    if (this.#size + made.length + 1 > AT_HAND) {
      this.#kept.clear();
      this.#size = 0;
    }
    this.#kept.set(key, made);
    this.#size += made.length + 1;
    return made;
  }
}

/** What one firing reads, as the run sees it: all that is held of each entity it comes to, however much, so that what some
 *  reader may not see never leaves unread what they may. Lines and sectors, which many units come back to, are kept at
 *  hand; a firing waits on nothing, so none changes under it. */'''),
('''  readonly #lines = new Map<string, readonly Line[]>();
  readonly #sectors = new Map<string, SectorFound>();
''','''  readonly #lines = new AtHand<Line>();
  readonly #acts = new AtHand<SectorFound["acts"][number]>();
'''),
('''    const key = `${entity} ${direction} ${kinds.join(" ")}`;
    const known = this.#lines.get(key);
    if (known !== undefined) return known;
    const lines: Line[] = [];''','''    return this.#lines.of(`${entity} ${direction} ${kinds.join(" ")}`, () => this.#linesRead(entity, kinds, direction));
  }

  #linesRead(entity: string, kinds: readonly LineKind[], direction: "from" | "both"): readonly Line[] {
    const lines: Line[] = [];'''),
('''    this.#lines.set(key, lines);
    return lines;''','''    return lines;'''),
('''    const key = `${entity} ${sector}`;
    const known = this.#sectors.get(key);
    if (known !== undefined) return known;
    const acts = sectorsFor(this.state.organisations, this.ctx, entity).map((one) => {
      const by = one.basis?.document ?? null;
      return { act: `${one.at} ${one.sector} ${by}`, by, holds: one.sector === sector };
    });
    const found = { entity, sector, acts: acts.reverse() };
    this.#sectors.set(key, found);
    return found;
''','''    const acts = this.#acts.of(`${entity} ${sector}`, () =>
      sectorsFor(this.state.organisations, this.ctx, entity)
        .map((one) => {
          const by = one.basis?.document ?? null;
          return { act: `${one.at} ${one.sector} ${by}`, by, holds: one.sector === sector };
        })
        .reverse(),
    );
    return { entity, sector, acts };
'''),
])
cut('checks.ts','/** The people reached from a person through at most','/** The most one read of the people lines lead from','''/** The other end of a line, from the entity given at one end. */
const farEnd = (line: Line, entity: string): string | null => {
  const from = "entity" in line.from ? line.from.entity : null;
  return from === entity ? line.to.entity : from;
};

/** Whom a person reaches through at most two standing "related to" and "associate of" lines, the person among them, in
 *  the order of their ids; and the paths that lead to one of them, the shortest first and then in the order recorded,
 *  read for one at a time, since a person may reach very many. */
type Reach = { readonly others: readonly string[]; readonly pathsTo: (other: string) => readonly Path[] };

function reach(held: Held, person: string, hops: number): Reach {
  // The paths of one line, by whom each leads to, with their place in the order recorded.
  const near = new Map<string, { readonly at: number; readonly path: Path }[]>();
  if (hops > 0)
    for (const [at, line] of held.lines(person, HOP_KINDS, "both").entries()) {
      const one = farEnd(line, person);
      if (one === null || one === person) continue;
      const steps = near.get(one) ?? [];
      near.set(one, steps);
      const path = along(HERE, line);
      if (!steps.some((before) => leadsBefore(before.path, path))) steps.push({ at, path });
    }
  const others = new Set([person, ...near.keys()]);
  if (hops > 1)
    for (const one of near.keys())
      for (const line of held.lines(one, HOP_KINDS, "both")) others.add(farEnd(line, one) ?? person);
  const pathsTo = (other: string): readonly Path[] => {
    if (other === person) return [HERE];
    const paths = (near.get(other) ?? []).map(({ path }) => path);
    if (hops < 2) return paths;
    const further = held.lines(other, HOP_KINDS, "both").flatMap((line) => {
      const one = farEnd(line, other);
      return one === null ? [] : (near.get(one) ?? []).map(({ at, path }) => ({ at, path: along(path, line) }));
    });
    // The sort is stable, so the second lines that follow one first line stay in the order recorded.
    for (const { path } of further.sort((a, b) => a.at - b.at)) kept(paths, path);
    return paths;
  };
  return { others: [...others].sort(), pathsTo };
}

''')
sub('checks.ts',[
('''/** Adds the path to those that lead to the same place''','''/** Whether whoever sees the second path sees the first, which comes before it. */
const leadsBefore = (first: Path, second: Path): boolean => first.needs.every((id) => second.needs.includes(id));

/** Adds the path to those that lead to the same place'''),
('''unless whoever sees it sees one before it; answers whether it was
 *  added. Of what''','''unless whoever sees it sees one before it. Of what'''),
('''function kept(paths: Path[], path: Path): boolean {
  if (paths.some(({ needs }) => needs.every((id) => path.needs.includes(id)))) return false;
  paths.push(path);
  return true;
}''','''function kept(paths: Path[], path: Path): void {
  if (!paths.some((before) => leadsBefore(before, path))) paths.push(path);
}'''),
])
cut('checks.ts','/** A result found: the inputs it cites','/** What the first or the second fact of a match was read','''/** A match found: its two records, the sectors read for them, what their events say, and the lines by which it holds,
 *  those that lead to the second's holder and those that join the two counterparties. */
type Match = {
  readonly ends: readonly [Input, Input];
  readonly rests: readonly SectorFound[];
  readonly says: readonly Saying[];
  readonly paths: readonly Path[];
  readonly joins: readonly Path[];
};

''')
cut('checks.ts','/** The most pairs of a first and a second fact','/** The most facts that one row of those counting','''/** The most that one segment of a unit goes through before another begins: the two facts and counterparties it tries, and
 *  for a match every line or two by which it holds beyond the first. */
const TRIED_MAX = 500;

/** Where in a unit the work stands, by ids in their order: whom the person reaches, the first fact and the second, and
 *  the counterparty of each, as many of these as tell the place. */
type Place = readonly string[];

/** Whether the place, with all that falls within it, comes before the other. */
function isBefore(place: Place, other: Place): boolean {
  const at = place.findIndex((id, i) => id !== other[i]);
  const [here, there] = [place[at], other[at]];
  return here !== undefined && there !== undefined && here < there;
}

/** One step of a unit: its place, how much was tried in it, and the match it found, if any. */
type Step = { readonly place: Place; readonly tried: number; readonly match: Match | null };

/** Facts in the order of their ids. */
const inIdOrder = (facts: readonly EndFact[]): readonly EndFact[] =>
  [...facts].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** The steps of one check over one person, from the place given on: the facts of one other at a time, and one match at
 *  most in each. */
function* steps(
  held: Held,
  { condition }: InterestCheck,
  person: string,
  firsts: readonly EndFact[],
  from: Place,
): Generator<Step> {
  if (firsts.length === 0) return;
  const isOrdered = condition.order?.after === true;
  const joining = new AtHand<Path>();
  const { others, pathsTo } = reach(held, person, condition.hops);
  for (const other of others) {
    if (isBefore([other], from)) continue;
    const seconds = inIdOrder(factsAt(held, other, condition.to));
    if (seconds.length === 0) {
      yield { place: [other], tried: 1, match: null };
      continue;
    }
    const paths = pathsTo(other);
    for (const first of firsts)
      for (const second of seconds) {
        const pair = [other, first.id, second.id];
        if (isBefore(pair, from)) continue;
        const isMatch = first.id !== second.id && ordered(first, second, condition.order);
        if (!isMatch || first.counterparties.length === 0 || second.counterparties.length === 0) {
          yield { place: pair, tried: 1, match: null };
          continue;
        }
        const rests = new Map([...first.rests, ...second.rests].map((one) => [`${one.entity} ${one.sector}`, one]));
        for (const a of [...first.counterparties].sort())
          for (const b of [...second.counterparties].sort()) {
            const place = [...pair, a, b];
            if (isBefore(place, from)) continue;
            const joins = joining.of(`${a} ${b}`, () => joinOf(held, a, b, condition.join));
            if (joins.length === 0) {
              yield { place, tried: 1, match: null };
              continue;
            }
            const match: Match = {
              ends: [
                { owner: first.owner, id: first.id },
                { owner: second.owner, id: second.id },
              ],
              rests: [...rests.values()],
              says: [...sayings(first, a, first.end, isOrdered), ...sayings(second, b, second.start, isOrdered)],
              paths,
              joins,
            };
            yield { place, tried: paths.length + joins.length - 1, match };
          }
      }
  }
}

/** One segment of a check over one person: every fact of its first end, the matches that the segment found, and the place
 *  where the next begins, or `null` where nothing is left. */
type Evaluated = {
  readonly firsts: readonly EndFact[];
  readonly found: readonly Match[];
  readonly next: Place | null;
};

/** One check over one person, segment by segment, from the place given on. A segment may end between any two steps,
 *  within one first fact's too, so what one writes is bounded, but that a match with every line it holds by is one row. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
function* evaluate(held: Held, check: InterestCheck, person: string, from: Place): Generator<Evaluated> {
  const firsts = inIdOrder(factsAt(held, person, check.condition.from));
  let found: Match[] = [];
  let sum = 0;
  for (const { place, tried, match } of steps(held, check, person, firsts, from)) {
    if (sum >= TRIED_MAX) {
      yield { firsts, found, next: place };
      found = [];
      sum = 0;
    }
    sum += tried;
    if (match !== null) found.push(match);
  }
  yield { firsts, found, next: null };
}

''')
cut('checks.ts',"/** What a unit's segment writes: each match",'/** Counts a person in the check','''/** What a unit's segment writes: each match it found, held once, stamped with the pass, with since when each thing it
 *  rests on was read. */
function holdFound(
  { state, ctx }: Held,
  tx: Transaction,
  check: InterestCheck,
  found: readonly Match[],
  at: Instant,
  pass: number,
): void {
  const linesOf = (paths: readonly Path[]): readonly Lines[] => paths.map(({ lines }) => lines);
  for (const { ends, rests, says, paths, joins } of found) {
    const [first, second] = ends;
    const way = canonicalJson(says as unknown as JsonValue);
    const [held] = runIn(
      tx,
      sql`SELECT rests, says, paths, joins FROM ${CHECK_RESULT} WHERE check_id = ${check.id} AND first_id = ${first.id} AND version = ${check.version} AND second_id = ${second.id} AND way = ${way}`,
    );
    const heldIn = <T>(column: string): readonly T[] => (held === undefined ? [] : json<readonly T[]>(held[column]));
    const read: Omit<Way, "raised"> = {
      rests: sectorsRead(heldIn("rests"), rests, at),
      says: sayingsRead(state, ctx, heldIn("says"), says, at),
      paths: linesRead(heldIn("paths"), linesOf(paths), at),
      joins: linesRead(heldIn("joins"), linesOf(joins), at),
    };
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_RESULT} (check_id, first_id, version, second_id, way, ends, rests, says, paths, joins, made_at, pass) VALUES (${check.id}, ${first.id}, ${check.version}, ${second.id}, ${way}, ${JSON.stringify(ends)}, ${JSON.stringify(read.rests)}, ${JSON.stringify(read.says)}, ${JSON.stringify(read.paths)}, ${JSON.stringify(read.joins)}, ${at}, ${pass}) ON CONFLICT (check_id, first_id, version, second_id, way) DO UPDATE SET rests = excluded.rests, says = excluded.says, paths = excluded.paths, joins = excluded.joins, pass = excluded.pass`,
    );
  }
}

/** Holds, under the pass, that a version was counted, though it be of nobody. */
function holdVersionCounted(tx: Transaction, check: string, version: number): void {
  runIn(
    tx,
    sql`INSERT INTO ${CHECK_COUNT} (check_id, version, person, part, facts, found) VALUES (${check}, ${version}, '', 0, NULL, '[]') ON CONFLICT (check_id, version, person, part) DO UPDATE SET found = excluded.found`,
  );
}

''')
sub('checks.ts',[
('firsts: readonly EndFact[]): void {\n  for (let part','firsts: readonly EndFact[]): void {\n  holdVersionCounted(tx, check.id, check.version);\n  for (let part'),
('''      runIn(tx, sql`UPDATE ${CHECK_COUNT} SET found = NULL`);
''','''      runIn(tx, sql`UPDATE ${CHECK_COUNT} SET found = NULL`);
      for (const [check, version] of Object.entries(versions)) holdVersionCounted(tx, check, version);
'''),
('''      for (const { firsts, found, after } of evaluate(held, check, person, from)) {''','''      const place = from === null ? [] : json<Place>(from);
      for (const { firsts, found, next } of evaluate(held, check, person, place)) {'''),
('if (after === null) holdCounted','if (next === null) holdCounted'),
('yield { write, after };','yield { write, next: next === null ? null : JSON.stringify(next) };'),
])
cut('checks.ts','      for (const { seq, ways } of runIn(','      runIn(tx, sql`DELETE FROM ${CHECK_COUNT}','')
