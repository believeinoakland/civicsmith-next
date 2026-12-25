import re
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:80]); return s.replace(a,b)
def cut(s,a,b,new):
    i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
p='src/told.ts'; s=open(p).read()
s=cut(s,'/** Lines one after another, by which','/** A way two records were found to match','''/** Lines one after another, by which a match was found to hold. */
export type Lines = readonly string[];

/** One line among those that lead from one entity to another, as a run finds it: by itself (`step` 0; `line` is `null`
 *  where the two are one and no line is needed), or as the first or the second of two, by the entity where the two meet
 *  (`via`). Every first with every second that meets it there leads the whole way, and those pairs are never made or held:
 *  they would grow with the product of the two. */
export type Leg = { readonly line: string | null; readonly step: 0 | 1 | 2; readonly via: string | null };

/** A leg as held, with the entity it meets the other at in turn, since a merge may give it another. */
export type LegRead = Omit<Leg, "via"> & { readonly via: readonly Turn[] };

''')
s=sub(s,''' *  say with since when it was read; and the lines by which it holds, those that lead to the second record's holder
 *  (`paths`) and those that join the two counterparties (`joins`), in the order that a reader is told it by: by the
 *  first of each that they see. One that rests on no event says nothing. */''',''' *  say with since when it was read; and the lines by which it holds, those that lead to the second record's holder
 *  (`paths`) and those that join the two counterparties (`joins`), each step's in the order recorded. One that rests on
 *  no event says nothing. */''')
s=sub(s,'''readonly paths: readonly LinesRead[];
  readonly joins: readonly LinesRead[];''','''readonly paths: readonly LegRead[];
  readonly joins: readonly LegRead[];''')
s=cut(s,'/** The lines by which a run finds a way','/** The sector asked of the far end of a line, and','''/** The legs by which a run finds a way to hold, in its order, each with since when the runs have read it so. */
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

/** Since when the runs have read the lines to lead the whole way, or `null` where the last did not: for two, the first run,
 *  back from the last, since which they have met at one entity. */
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

''')
open(p,'w').write(s)

p='src/checks.ts'; s=open(p).read()
s=sub(s,'''  type Lines,
  type LinesRead,
  latest,
  linesRead,
''','''  type Leg,
  type LegRead,
  latest,
  legsRead,
  linesSince,
  linesTold,
''')
s=sub(s,'''  const seesLines = ({ lines }: LinesRead): boolean => lines.every((id) => sees({ owner: "line", id }));
''','''  const seesLine = (id: string): boolean => sees({ owner: "line", id });
''')
s=sub(s,'''      const [path, join] = [paths.find(seesLines), joins.find(seesLines)];
      if (path === undefined || join === undefined) continue;
      const derivation = [first.id, ...path.lines, second.id, ...join.lines] as Id<string>[];''','''      const [path, join] = [linesTold(paths, seesLine), linesTold(joins, seesLine)];
      if (path === null || join === null) continue;
      const derivation = [first.id, ...path, second.id, ...join] as Id<string>[];''')
s=sub(s,'''        const [by, joined] = [linesIn(way.paths, path.lines), linesIn(way.joins, join.lines)];
        return by === undefined || joined === undefined ? [] : [latest([way.since, by.since, joined.since])];''','''        const [by, joined] = [linesSince(way.paths, path), linesSince(way.joins, join)];
        return by === null || joined === null ? [] : [latest([way.since, by, joined])];''')
s=cut(s,'/** The lines given, among those by which a way holds','/** What the checks shown for the project noticed','')
s=sub(s,'in lines, acts or paths, so','in lines or acts, so')
s=cut(s,'/** Lines one after another that lead from one entity to another, with','/** The other end of a line, from','''/** Where the two are one, so no line is needed. */
const HERE: Leg = { line: null, step: 0, via: null };

/** A line that leads to an entity or from it, by which two of them meet. */
type Half = { readonly line: string; readonly via: string };

/** The legs that lead from one entity to another: the lines that do by themselves, then the firsts that some second
 *  meets, then the seconds, each in the order given. */
function legsOf(whole: readonly string[], firsts: readonly Half[], seconds: readonly Half[]): readonly Leg[] {
  const met = new Set(seconds.map(({ via }) => via));
  return [
    ...whole.map((line): Leg => ({ line, step: 0, via: null })),
    ...firsts.filter(({ via }) => met.has(via)).map((half): Leg => ({ ...half, step: 1 })),
    ...seconds.map((half): Leg => ({ ...half, step: 2 })),
  ];
}

/** The legs joining two counterparties, none where nothing does: they are the same one where no kinds are named; else a
 *  standing line of the kinds from the first (or the body it is a post in or part of) to the second. */
function joinOf(held: Held, a: string, b: string, join: readonly LineKind[] | null): readonly Leg[] {
  if (join === null) return a === b ? [HERE] : [];
  const toSecond = (start: string): readonly string[] =>
    held.lines(start, join, "from").flatMap((line) => (line.to.entity === b ? [line.id] : []));
  const bodies = held
    .lines(a, ["post_in", "part_of"], "from")
    .map((line): Half => ({ line: line.id, via: line.to.entity }));
  const seconds = [...new Set(bodies.map(({ via }) => via))].flatMap((via) =>
    toSecond(via).map((line): Half => ({ line, via })),
  );
  return legsOf(toSecond(a), bodies, seconds);
}

''')
s=cut(s,'/** Whom a person reaches through at most two','/** The most one read of the people lines lead from','''/** Whom a person reaches through at most two standing "related to" and "associate of" lines, the person among them, in
 *  the order of their ids; and the legs that lead to one of them, in the order recorded, read for one at a time, since a
 *  person may reach very many. */
type Reach = { readonly others: readonly string[]; readonly pathsTo: (other: string) => readonly Leg[] };

function reach(held: Held, person: string, hops: number): Reach {
  // The person's own lines, by whom each leads to, with the place of each in the order recorded.
  const near = new Map<string, (Half & { readonly at: number })[]>();
  if (hops > 0)
    for (const [at, line] of held.lines(person, HOP_KINDS, "both").entries()) {
      const via = farEnd(line, person);
      if (via === null || via === person) continue;
      const known = near.get(via) ?? [];
      near.set(via, known);
      known.push({ line: line.id, via, at });
    }
  const others = new Set([person, ...near.keys()]);
  if (hops > 1)
    for (const one of near.keys())
      for (const line of held.lines(one, HOP_KINDS, "both")) others.add(farEnd(line, one) ?? person);
  const pathsTo = (other: string): readonly Leg[] => {
    if (other === person) return [HERE];
    const whole = (near.get(other) ?? []).map(({ line }) => line);
    if (hops < 2) return legsOf(whole, [], []);
    const seconds = held.lines(other, HOP_KINDS, "both").flatMap((line): readonly Half[] => {
      const via = farEnd(line, other);
      return via !== null && near.has(via) ? [{ line: line.id, via }] : [];
    });
    const firsts = [...new Set(seconds.map(({ via }) => via))]
      .flatMap((via) => near.get(via) ?? [])
      .sort((a, b) => a.at - b.at)
      .map(({ line, via }): Half => ({ line, via }));
    return legsOf(whole, firsts, seconds);
  };
  return { others: [...others].sort(), pathsTo };
}

''')
s=sub(s,'''  readonly paths: readonly Path[];
  readonly joins: readonly Path[];''','''  readonly paths: readonly Leg[];
  readonly joins: readonly Leg[];''')
s=sub(s,'for a match every line or two by which it holds beyond the first. */','for a match every line by which it holds beyond the first. */')
s=sub(s,'new AtHand<Path>()','new AtHand<Leg>()')
s=cut(s,'/** The most lines, or two one after another','/** What a unit','''/** The most lines that one row of a match holds of those that lead to the second's holder, and of those that join the
 *  counterparties. */
const LINES_PART = 100;

''')
s=sub(s,'''  const linesOf = (paths: readonly Path[]): readonly Lines[] => paths.map(({ lines }) => lines);
''','')
for k in('paths','joins'):
    s=sub(s,f'{k}: linesRead(heldIn(held, "{k}"), linesOf({k}), at)',f'{k}: legsRead(heldIn(held, "{k}"), {k}, at)')
s=sub(s,'(all: readonly LinesRead[])','(all: readonly LegRead[])')
open(p,'w').write(s)

p='src/tables.ts'; s=open(p).read()
s=sub(s,'''by which the match holds once, however many.''','''by which the match holds once (\u0060Leg\u0060), never each two that lead on from one another, however many.''')
open(p,'w').write(s)

p='CLAUDE.md'; s=open(p).read()
s=cut(s,'- **One match by several lines**','- Several units may find','''- **One match by several lines** (`Leg` in `src/told.ts`; `legsOf` in `src/checks.ts`): the way holds, once, each line that leads to a person (`paths`) and each that joins two counterparties (`joins`): one that does by itself, or the first or the second of two, with the entity where the two meet. Never each pair of a first and a second, nor of a path and a join: they grow with the product of the two, and would fill the memory of the object before any row. They stand in rows of `LINES_PART` (`part`), written and replaced in one transaction, since a row holds only 2 MB; whoever reads a way reads all its parts. `judging` tells each reader the match by the first that they see whole (`linesTold`), found since the two have met (`linesSince`), which a merge of entities may bring about later than either was read.
''')
open(p,'w').write(s)

p='test/workers/checks.cases.ts'; s=open(p).read()
s=sub(s,'''of its own that Bo may not see: 23 by 22 ways to go, past the 500 of a row.''','''of its own that Bo may not see: 60 and 50 lines, past the 100 of a row.''')
s=sub(s,'[await lines(pat, kim, 23), await lines(kim, xan, 22)]','[await lines(pat, kim, 60), await lines(kim, xan, 50)]')
open(p,'w').write(s)
