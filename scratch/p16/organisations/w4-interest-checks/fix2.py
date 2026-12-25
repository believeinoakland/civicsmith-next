exec(open('/tmp/claude-0/s/952222146101/scratchpad/organisations/w4-interest-checks/fix1.py').read().split("edit('interest-checks/src/told.ts'")[0])
edit('interest-checks/src/checks.ts',[
('import { bounds, compare, type DateTime, type When }','import { compare, type DateTime, span, type When }'),
('  sectorFor,\n','  sectorsFor,\n'),
('  holdsRole,\n  othersIn,\n','  holdsRole,\n  type Lines,\n  othersIn,\n'),
('  type SectorRead,\n','  type SectorFound,\n  type SectorRead,\n'),
('  sectorsRead,\n  type Way,\n','  sectorHolds,\n  sectorsRead,\n  type Way,\n  type WayFound,\n'),
('''/** A fact that puts a person in a check's denominator: its owner, the documents a sector read for it rests on, and, for
 *  an event, that the person holds the role in it. */
type Counted = Input & { readonly rests: readonly string[]; readonly says?: Saying };''','''/** A fact that puts a person in a check's denominator: its owner, the sectors read for it, and, for an event, that the
 *  person holds the role in it. */
type Counted = Input & { readonly rests: readonly SectorFound[]; readonly says?: Saying };'''),
('''        fact.rests.every((document) => state.sees(ctx, document)) &&''','''        fact.rests.every((sector) => sectorHolds(sector, (document) => state.sees(ctx, document))) &&'''),
('''Judges, for one call, the results of versions shown to it: each as the call is told it, or `null` where it may not see
 *  every input cited, every document that a sector read rests on, or one way the events were found to match. */''','''Judges, for one call, the results of versions shown to it: each as the call is told it, or `null` where it may not see
 *  every input cited or one way they were found to match, where a sector is not the one asked by the acts it sees, or
 *  where it sees other lines, before the ones cited, by which the same match holds. */'''),
('''  const now = state.now();
  const versions = new Map<''','''  const now = state.now();
  const lines = new Map<string, boolean>();
  const seesLine = (id: string): boolean => {
    const known = lines.get(id) ?? inputSeen(state, ctx, { owner: "line", id });
    lines.set(id, known);
    return known;
  };
  const versions = new Map<'''),
('''{ raised: text(row.made_at) as Instant, rests, ways }, now)''','''{ raised: text(row.made_at) as Instant, rests, ways }, seesLine, now)'''),
('''/** A sector read for a line's far end: whose, and the document its act rests on, or `null` for a member's word. */
type SectorFound = { readonly entity: string; readonly document: string | null };

''',''),
('''/** A line's bound as the machine reads it, or `null`. */
function boundMoment({ valid }: Line["valid"], side: "from" | "to"): Moment | null {''','''/** The moment of an event as an evaluation places it. The run places one put off or canceled at the day it holds, since
 *  that may be said by what a reader may not see: whether the event gives its day is judged for each (`foundFor`). */
// canon:m3nb22 — A count is a disclosure
const momentOf = (event: Event, by: "run" | "reader"): When | null =>
  by === "run" ? (event.when as When | null) : whenOf(event);

/** A line's bound as an evaluation reads it, or `null`. */
function boundMoment(
  state: ChecksState,
  ctx: CallContext,
  { valid }: Line["valid"],
  side: "from" | "to",
  by: "run" | "reader",
): Moment | null {'''),
('''  if (isObject(bound) && isObject(bound.at)) return { at: bound.at as unknown as DateTime, event: text(bound.event) };
  return null;
}''','''  if (!isObject(bound)) return null;
  const event = eventOf(state.time, ctx, bound.event);
  const at = event.ok ? momentOf(event.value, by) : null;
  return event.ok && at !== null ? { at, event: event.value.id } : null;
}'''),
('''/** The reads of one unit that were cut, each once. */
class Cuts {
  readonly held = new Set<string>();
''','''/** The reads of one unit that were cut, each once; and by whom it is evaluated: the run, which finds what any reader may
 *  be told, or a reader, by whose own sight it is walked again. */
class Cuts {
  readonly held = new Set<string>();
  readonly by: "run" | "reader";

  constructor(by: "run" | "reader") {
    this.by = by;
  }
'''),
('''  const cuts = new Cuts();
  evaluate(''','''  const cuts = new Cuts("reader");
  evaluate('''),
('''      const cuts = new Cuts();
''','''      const cuts = new Cuts("run");
'''),
('''      // The governing sector act is part of what the result rests on: a reader who may not see its document is not
      // shown the result.
      const sector = end.sector === null ? null : sectorFor(state.organisations, ctx, line.to.entity);
      if (end.sector !== null && sector?.sector !== end.sector) continue;
''','''      const sector = end.sector === null ? null : sectorOf(state, ctx, line.to.entity, end.sector);
      // The act that governs for a reader may not be the latest held, so the run takes the line up where any act sets the
      // sector, and each reader is told by those they see.
      const isAsked =
        sector === null ||
        (cuts.by === "run" ? sector.acts.some(({ holds }) => holds) : sectorHolds(sector, () => true));
      if (!isAsked) continue;
'''),
('''        rests: sector === null ? [] : [{ entity: line.to.entity, document: sector.basis?.document ?? null }],
''','''        rests: sector === null ? [] : [sector],
'''),
('''        start: boundMoment(line.valid, "from"),
        end: boundMoment(line.valid, "to"),''','''        start: boundMoment(state, ctx, line.valid, "from", cuts.by),
        end: boundMoment(state, ctx, line.valid, "to", cuts.by),'''),
('''        const when = whenOf(event);
''','''        const when = momentOf(event, cuts.by);
'''),
('''/** The facts at one end for an entity, as''','''/** The sector asked of an entity, with the acts that set its own as the call sees them, the earliest first. */
// canon:kk7x03 — Every organization carries a sector from a closed list
const sectorOf = (state: ChecksState, ctx: CallContext, entity: EntityId, sector: Sector): SectorFound => ({
  entity,
  sector,
  acts: sectorsFor(state.organisations, ctx, entity)
    .map((one) => {
      const by = one.basis?.document ?? null;
      return { act: `${one.at} ${one.sector} ${by}`, by, holds: one.sector === sector };
    })
    .reverse(),
});

/** The facts at one end for an entity, as'''),
('''/** Whether the second fact follows the first as the order asks: the first's end before the second's start, and
 *  every reading of the gap within the days asked. What civil time does not settle is no match. */''','''/** Whether the second fact follows the first as the order asks: the first's end before the second's start, and
 *  every reading of the gap within the days asked, counted on local days. What civil time does not settle is no match. */'''),
('''  const a = bounds(first.end.at);
  const b = bounds(second.start.at);
  if ("refused" in a || "refused" in b || a.earliest === null || b.latest === null) return false;
  return Date.parse(b.latest) - Date.parse(a.earliest) <= order.withinDays * 86_400_000;
}

/** The lines joining two counterparties: the same one where no kinds are named; else a standing line of the kinds from
 *  the first (or the body it is a post in or part of) to the second. */''','''  const gap = span(first.end.at, second.start.at, { unit: "days" });
  return "max" in gap && gap.max <= order.withinDays;
}

/** Lines one after another that lead from one entity to another, with what a reader must see to see them all: the
 *  documents they rest on and the events that bound them. */
type Path = { readonly lines: Lines; readonly needs: readonly string[] };

const HERE: Path = { lines: [], needs: [] };

/** The path with one more line. */
function along(path: Path, line: Line): Path {
  const { from, to } = line.valid.valid;
  const events = [from, to].flatMap((bound: unknown) => (isObject(bound) ? [text(bound.event)] : []));
  const documents = "passage" in line.basis ? [line.basis.passage.document as string] : [];
  return { lines: [...path.lines, line.id], needs: [...new Set([...path.needs, ...documents, ...events])] };
}

/** Adds the path to those that lead to the same place, unless whoever sees it sees one before it; answers whether it was
 *  added. Of what is kept, each reader is told by the first they see, which is the one they would be told by were
 *  nothing held that they may not see. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function kept(paths: Path[], path: Path): boolean {
  if (paths.some(({ needs }) => needs.every((id) => path.needs.includes(id)))) return false;
  paths.push(path);
  return true;
}

/** The paths joining two counterparties, none where nothing does: they are the same one where no kinds are named; else a
 *  standing line of the kinds from the first (or the body it is a post in or part of) to the second. */'''),
('''  cuts: Cuts,
): readonly string[] | null {
  if (join === null) return a === b ? [] : null;
  const starts: [string, string[]][] = [[a, []]];
  for (const line of cuts.lines(state, ctx, a, ["post_in", "part_of"], "from"))
    starts.push([line.to.entity, [line.id]]);
  // Each start is read, whichever joins, so that a cut found does not turn on a line some reader may not see.
  const found = starts.flatMap(([start, via]) => {
    const line = cuts.lines(state, ctx, start, join, "from").find((one) => one.to.entity === b);
    return line === undefined ? [] : [[...via, line.id]];
  });
  return found[0] ?? null;
}''','''  cuts: Cuts,
): readonly Path[] {
  if (join === null) return a === b ? [HERE] : [];
  const starts = [{ start: a, path: HERE }];
  for (const line of cuts.lines(state, ctx, a, ["post_in", "part_of"], "from"))
    starts.push({ start: line.to.entity, path: along(HERE, line) });
  const paths: Path[] = [];
  const joining = new Map<string, readonly Line[]>();
  // Each start is read, whichever joins, so that a cut found does not turn on a line some reader may not see.
  for (const { start, path } of starts) {
    const lines =
      joining.get(start) ?? cuts.lines(state, ctx, start, join, "from").filter((one) => one.to.entity === b);
    joining.set(start, lines);
    for (const line of lines) kept(paths, along(path, line));
  }
  return paths;
}'''),
('''/** The people reached from a person through at most `hops` standing "related to" and "associate of" lines, each with
 *  the lines walked. */''','''/** The people reached from a person through at most `hops` standing "related to" and "associate of" lines, each with
 *  the paths that lead there, the shortest first and then in the order recorded. */'''),
('''): ReadonlyMap<string, readonly string[]> {
  const seen = new Map<string, readonly string[]>([[person, []]]);
  let frontier = [person];
  for (let hop = 0; hop < hops; hop += 1) {
    const next: string[] = [];
    for (const one of frontier)
      for (const line of cuts.lines(state, ctx, one, HOP_KINDS, "both")) {
        const from = "entity" in line.from ? line.from.entity : null;
        const other = from === one ? line.to.entity : from;
        if (other === null || seen.has(other)) continue;
        seen.set(other, [...(seen.get(one) ?? []), line.id]);
        next.push(other);
      }
    frontier = next;
  }
  return seen;
}''','''): ReadonlyMap<string, readonly Path[]> {
  const reached = new Map<string, Path[]>([[person, [HERE]]]);
  let frontier = [{ one: person, path: HERE }];
  for (let hop = 0; hop < hops; hop += 1) {
    const next: typeof frontier = [];
    const read = new Map<string, readonly Line[]>();
    for (const { one, path } of frontier) {
      const lines = read.get(one) ?? cuts.lines(state, ctx, one, HOP_KINDS, "both");
      read.set(one, lines);
      for (const line of lines) {
        const from = "entity" in line.from ? line.from.entity : null;
        const other = from === one ? line.to.entity : from;
        if (other === null) continue;
        const paths = reached.get(other) ?? [];
        reached.set(other, paths);
        const further = along(path, line);
        if (kept(paths, further)) next.push({ one: other, path: further });
      }
    }
    frontier = next;
  }
  return reached;
}'''),
('''/** A result found: the inputs it cites, the sectors read for them, and each way it was found, as what its events say. */''','''/** A result found: the inputs it cites, the sectors read for them, and each way it was found. */'''),
('''  readonly ways: readonly (readonly Saying[])[];
};''','''  readonly ways: readonly WayFound[];
};'''),
('''  const joins = new Map<string, readonly string[] | null>();
  const joined = (a: string, b: string): readonly string[] | null => {''','''  const joins = new Map<string, readonly Path[]>();
  const joined = (a: string, b: string): readonly Path[] => {'''),
('''    for (const [other, via] of reach(''','''    for (const [other, paths] of reach('''),
('''              const joining = joined(a, b);
              if (joining === null) continue;
              const inputs = [
                { owner: first.owner, id: first.id },
                ...via.map(line),
                { owner: second.owner, id: second.id },
                ...joining.map(line),
              ];
              const key = canonicalJson(inputs);
              const way = [...sayings(first, a, first.end, isOrdered), ...sayings(second, b, second.start, isOrdered)];
              const rests = new Map([...first.rests, ...second.rests].map((one) => [one.entity, one]));
              found.set(key, { inputs, rests: [...rests.values()], ways: [...(found.get(key)?.ways ?? []), way] });
            }''','''              const says = [...sayings(first, a, first.end, isOrdered), ...sayings(second, b, second.start, isOrdered)];
              const rests = new Map([...first.rests, ...second.rests].map((one) => [`${one.entity} ${one.sector}`, one]));
              const joining = joined(a, b);
              for (const [i, via] of paths.entries())
                for (const [j, join] of joining.entries()) {
                  const inputs = [
                    { owner: first.owner, id: first.id },
                    ...via.lines.map(line),
                    { owner: second.owner, id: second.id },
                    ...join.lines.map(line),
                  ];
                  const key = canonicalJson(inputs);
                  const before = [...paths.slice(0, i), ...joining.slice(0, j)].map(({ lines }) => lines);
                  const ways = [...(found.get(key)?.ways ?? []), { says, before }];
                  found.set(key, { inputs, rests: [...rests.values()], ways });
                }
            }'''),
('''/** Evaluates every check's current version over''','''/** Evaluates every check's current version, and each that was as the pass began or has been since, so that none is left
 *  evaluated in part, over'''),
('''  const checks = currentChecks(state);
  const fromLine = (check: InterestCheck): boolean => "line" in check.condition.from;
  const named = checks.some(fromLine) ? peopleOfLines(state, ctx) : [];
  const every = checks.every(fromLine) ? [] : everyPerson(state, ctx);
  const byKey = new Map<string, { check: InterestCheck; person: string }>();
  for (const check of checks)
    for (const person of fromLine(check) ? named : every) byKey.set(unitKey(check, person), { check, person });
  return runPass(''','''  const byKey = new Map<string, { check: InterestCheck; person: string }>();
  return runPass('''),
('''    units: [...byKey.keys()],
    begin: (tx) => {
''','''    begin: (tx) => {
      const versions = Object.fromEntries(currentChecks(state).map(({ id, version }) => [id, version]));
      runIn(tx, sql`UPDATE ${RUN} SET checks = ${JSON.stringify(versions)} WHERE name = ${CONSUMER}`);
'''),
('''    unit: async (key, pass) => {''','''    units: () => {
      const [run] = state.rows(sql`SELECT checks FROM ${RUN} WHERE name = ${CONSUMER}`);
      const began = json<Readonly<Record<string, number>>>(run?.checks ?? "{}");
      const checks = state
        .rows(sql`SELECT * FROM ${CHECK_VERSION} ORDER BY check_id, version`)
        .filter((row) => Number(row.version) >= (began[text(row.check_id)] ?? 1))
        .map((row) => checkOf(state, row));
      const fromLine = (check: InterestCheck): boolean => "line" in check.condition.from;
      const named = checks.some(fromLine) ? peopleOfLines(state, ctx) : [];
      const every = checks.every(fromLine) ? [] : everyPerson(state, ctx);
      for (const check of checks)
        for (const person of fromLine(check) ? named : every) byKey.set(unitKey(check, person), { check, person });
      return [...byKey.keys()];
    },
    unit: async (key, pass) => {'''),
('''              rests: rests.flatMap(({ document }) => document ?? []),
''','''              rests,
'''),
('CHECK_SWITCH, CHECK_VERSION }','CHECK_SWITCH, CHECK_VERSION, RUN }'),
('''import {
  EVENTS_CONCERNING_MAX,
''','''import {
  EVENTS_CONCERNING_MAX,
  type Event,
'''),
('''export function runChecks(state: ChecksState, ctx: CallContext, began: number)''','''export function runChecks(state: ChecksState, ctx: CallContext, began: number)'''),
])
