import re
def ed(f, prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/tables.ts',[
(""" *  (`says`), and the lines that lead from the one to the other (`paths`) and join them (`joins`), which hold every line
 *  by which the match holds once, however many. Then when a run first raised the way, by whatever it was, and the pass
 *  that last did: one that no pass raises again is removed when that pass ends. What a reader is told is made of these
 *  rows as they read, one result for each match of the lines they see. */""",
""" *  (`says`), and the lines that lead from the one to the other (`paths`) and join them (`joins`), which hold every line
 *  by which the match holds once, however many. A row holds only so much, so these stand, in their order, in as many
 *  rows as `LINES_PART` asks (`part`, from 0), written and replaced together, of which the first alone holds the rest.
 *  Then when a run first raised the way, by whatever it was, and the pass that last did: one that no pass raises again
 *  is removed when that pass ends. What a reader is told is made of these rows as they read, one result for each match
 *  of the lines they see. */"""),
("way TEXT NOT NULL, ends","way TEXT NOT NULL, part INTEGER NOT NULL, ends"),
("UNIQUE (check_id, first_id, version, second_id, way))","UNIQUE (check_id, first_id, version, second_id, way, part))"),
("held apart: one row for each way that two records","held apart: each way that two records"),
])
s=open('src/tables.ts').read()
i=s.index("/** What the checks noticed, held apart"); print(s[i:i+500])
L="check_id, first_id, version, second_id, way"
ed('src/checks.ts',[
("type RowPlace = readonly [check: string, first: string, version: number, second: string, way: string];",
 "type RowPlace = readonly [check: string, first: string, version: number, second: string, way: string, part: number];"),
("const [check, first, version, second, way] = place;","const [check, first, version, second, way, part] = place;"),
("WHERE (check_id, first_id, version, second_id, way) > (${check}, ${first}, ${version}, ${second}, ${way}) ORDER BY check_id, first_id, version, second_id, way LIMIT",
 "WHERE (check_id, first_id, version, second_id, way, part) > (${check}, ${first}, ${version}, ${second}, ${way}, ${part}) ORDER BY check_id, first_id, version, second_id, way, part LIMIT"),
("AND (first_id, version, second_id, way) > (${first}, ${version}, ${second}, ${way}) ORDER BY check_id, first_id, version, second_id, way LIMIT",
 "AND (first_id, version, second_id, way, part) > (${first}, ${version}, ${second}, ${way}, ${part}) ORDER BY check_id, first_id, version, second_id, way, part LIMIT"),
("      place = [text(last.check_id), text(last.first_id), Number(last.version), text(last.second_id), text(last.way)];",
"""      place = [
        text(last.check_id),
        text(last.first_id),
        Number(last.version),
        text(last.second_id),
        text(last.way),
        Number(last.part),
      ];"""),
("""/** A result as a call is told it, with its key. */""",
"""/** What a column holds of one way, over the rows given of it, in the order of their parts. */
const heldIn = <T>(parts: readonly Row[], column: string): readonly T[] =>
  parts.flatMap((row) => json<readonly T[]>(row[column]));

/** A result as a call is told it, with its key. */"""),
("""    const seen = rows.flatMap((row) => {
      const paths = json<Way["paths"]>(row.paths);
      const joins = json<Way["joins"]>(row.joins);
      const [rests, says] = [json<Way["rests"]>(row.rests), json<Way["says"]>(row.says)];
      const since = waySince(state, ctx, { raised: text(row.made_at) as Instant, rests, says, paths, joins }, now);
      return since === null ? [] : [{ since, paths, joins }];
    });
""","""    const seen = [...together(rows, (row) => text(row.way))].flatMap((parts) => {
      const way: Way = {
        raised: text(parts[0].made_at) as Instant,
        rests: heldIn(parts, "rests"),
        says: heldIn(parts, "says"),
        paths: heldIn(parts, "paths"),
        joins: heldIn(parts, "joins"),
      };
      const since = waySince(state, ctx, way, now);
      return since === null ? [] : [{ since, paths: way.paths, joins: way.joins }];
    });
"""),
('[from.check, from.first, 0, "", ""]','[from.check, from.first, 0, "", "", 0]'),
('[check, "", 0, "", ""]','[check, "", 0, "", "", 0]'),
("""/** Whether whoever sees the second path sees the first, which comes before it. */
const leadsBefore = (first: Path, second: Path): boolean => first.needs.every((id) => second.needs.includes(id));

/** Adds the path to those that lead to the same place, unless whoever sees it sees one before it. Of what is kept, each reader is told by the first they see, which is the one they would be told by were
 *  nothing held that they may not see. */
""","""/** The paths that lead to one place, in the order added, but for those that nobody sees who doesn't see one before. Of
 *  what is kept, each reader is told by the first they see, which is the one they would be told by were nothing held that
 *  they may not see. */
"""),
("""function kept(paths: Path[], path: Path): void {
  if (!paths.some((before) => leadsBefore(before, path))) paths.push(path);
}
""","""class Paths {
  readonly kept: Path[] = [];
  /** What each path kept needs, as one text. A path is looked up by every choice of its own needs, which are six at most
   *  (a document and two events for each of two lines), and never beside each path kept: they may be very many. */
  readonly #needs = new Set<string>();

  add(path: Path): void {
    const choices = [...path.needs].sort().reduce((some, id) => [...some, ...some.map((one) => `${one} ${id}`)], [""]);
    if (choices.some((one) => this.#needs.has(one))) return;
    this.#needs.add(choices.at(-1) as string);
    this.kept.push(path);
  }
}
"""),
("""  const paths: Path[] = [];
  for (const { start, path } of starts)
    for (const line of held.lines(start, join, "from")) if (line.to.entity === b) kept(paths, along(path, line));
  return paths;""","""  const paths = new Paths();
  for (const { start, path } of starts)
    for (const line of held.lines(start, join, "from")) if (line.to.entity === b) paths.add(along(path, line));
  return paths.kept;"""),
("""  // The paths of one line, by whom each leads to, with their place in the order recorded.
  const near = new Map<string, { readonly at: number; readonly path: Path }[]>();
""","""  // The paths of one line, by whom each leads to, and the place of each in the order recorded.
  const near = new Map<string, Paths>();
  const places = new Map<Path, number>();
"""),
("""      const steps = near.get(one) ?? [];
      near.set(one, steps);
      const path = along(HERE, line);
      if (!steps.some((before) => leadsBefore(before.path, path))) steps.push({ at, path });
""","""      const steps = near.get(one) ?? new Paths();
      near.set(one, steps);
      const path = along(HERE, line);
      places.set(path, at);
      steps.add(path);
"""),
("""    const paths = (near.get(other) ?? []).map(({ path }) => path);
    if (hops < 2) return paths;""","""    const direct = near.get(other)?.kept ?? [];
    if (hops < 2) return direct;"""),
("""      return one === null ? [] : (near.get(one) ?? []).map(({ at, path }) => ({ at, path: along(path, line) }));
""","""      const firsts = one === null ? [] : (near.get(one)?.kept ?? []);
      return firsts.map((path) => ({ at: places.get(path) ?? 0, path: along(path, line) }));
"""),
("""    for (const { path } of further.sort((a, b) => a.at - b.at)) kept(paths, path);
    return paths;""","""    const paths = new Paths();
    for (const path of direct) paths.add(path);
    for (const { path } of further.sort((a, b) => a.at - b.at)) paths.add(path);
    return paths.kept;"""),
(""" *  within one first fact's too, so what one writes is bounded, but that a match with every line it holds by is one row. */""",
""" *  within one first fact's too, so what one writes is bounded, but that a match is written with every line it holds by. */"""),
("""/** What a unit's segment writes: each match it found, held once, stamped with the pass, with since when each thing it
 *  rests on was read. */""","""/** The most lines, or two one after another, that one row of a match holds of those that lead to the second's holder, and
 *  of those that join the counterparties. */
const LINES_PART = 500;

/** What a unit's segment writes: each match it found, held once, in as many rows as its lines take, stamped with the
 *  pass, with since when each thing it rests on was read. */"""),
("    const [held] = runIn(","    const held = runIn("),
("AND second_id = ${second.id} AND way = ${way}`,\n    );\n    const heldIn = <T>(column: string): readonly T[] => (held === undefined ? [] : json<readonly T[]>(held[column]));\n",
 "AND second_id = ${second.id} AND way = ${way} ORDER BY part`,\n    );\n"),
('heldIn("rests")','heldIn(held, "rests")'),('heldIn("says")','heldIn(held, "says")'),
('heldIn("paths")','heldIn(held, "paths")'),('heldIn("joins")','heldIn(held, "joins")'),
])
s=open('src/checks.ts').read()
a=s.index("    runIn(\n      tx,\n      sql`INSERT INTO ${CHECK_RESULT}"); b=s.index("  }\n}\n",a)
s=s[:a]+"""    const parts = Math.ceil(Math.max(read.paths.length, read.joins.length) / LINES_PART);
    for (let part = 0; part < parts; part += 1) {
      const linesIn = (all: readonly LinesRead[]) =>
        JSON.stringify(all.slice(part * LINES_PART, (part + 1) * LINES_PART));
      const [both, rest, said] = (part === 0 ? [ends, read.rests, read.says] : [[], [], []]).map((one) =>
        JSON.stringify(one),
      );
      runIn(
        tx,
        sql`INSERT INTO ${CHECK_RESULT} (check_id, first_id, version, second_id, way, part, ends, rests, says, paths, joins, made_at, pass) VALUES (${check.id}, ${first.id}, ${check.version}, ${second.id}, ${way}, ${part}, ${both}, ${rest}, ${said}, ${linesIn(read.paths)}, ${linesIn(read.joins)}, ${at}, ${pass}) ON CONFLICT (check_id, first_id, version, second_id, way, part) DO UPDATE SET rests = excluded.rests, says = excluded.says, paths = excluded.paths, joins = excluded.joins, pass = excluded.pass`,
      );
    }
    // Rows past the last would be read with those just written until the pass ended.
    runIn(
      tx,
      sql`DELETE FROM ${CHECK_RESULT} WHERE check_id = ${check.id} AND first_id = ${first.id} AND version = ${check.version} AND second_id = ${second.id} AND way = ${way} AND part >= ${parts}`,
    );
"""+s[b:]
open('src/checks.ts','w').write(s)
ed('CLAUDE.md',[
("so none grows with what is held of one entity, but that one match with its lines is one row.","so none grows with what is held of one entity, but that one match is written with all its lines."),
("a row of `check_result` is a way that two records were found to match (`Way`), and no result yet.","what `check_result` holds is each way that two records were found to match (`Way`), and no result yet."),
("(`Path`, `kept` in `src/checks.ts`): the row holds, once, the lines","(`Path`, `Paths` in `src/checks.ts`): the way holds, once, the lines"),
("but for those that nobody sees who doesn't see earlier ones.","but for those that nobody sees who doesn't see earlier ones. They stand in rows of `LINES_PART` (`part`), written and replaced in one transaction, since two hops may lead by very many and a row holds only 2 MB; whoever reads a way reads all its parts."),
])
ed('test/workers/checks.cases.ts',[
("""  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "after a merge of events,""","""  // canon:m3nb22 — A count is a disclosure
  "a match by more lines than one row holds is told by the last of them to a reader who sees no other": async (s) => {
    const w = await world(s);
    const [pat, kim, xan] = [
      await entity(w, "person", "Pat Lee"),
      await entity(w, "person", "Kim Ray"),
      await entity(w, "person", "Xan Moss"),
    ];
    const firm = await entity(w, "institution", "Paving Co");
    const post = await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
    const vote = await voted(w, xan, await event(w, "vote", "2021-06-01", [firm]));
    const related = { kind: "related_to", capacity: null, valid: days(null, null) };
    // Each but the last rests on a document of its own that Bo may not see: 23 by 22 ways to go, past the 500 of a row.
    const lines = async (from: string, to: string, count: number) => {
      const made: string[] = [];
      for (let i = 1; i < count; i += 1)
        made.push(await line(w, from, to, { ...related, basis: { passage: onPage(document(w, true)) } }));
      return [...made, await line(w, from, to, related)];
    };
    const [ones, twos] = [await lines(pat, kim, 23), await lines(kim, xan, 22)];
    await gated(w, {
      from: { line: "holds", sector: null },
      to: { eventRole: "voted" },
      join: null,
      order: DOOR.order,
      hops: 2,
    });
    await fireOnce(w);
    const told = async () => [await noticed(w), await noticed(w, w.ctx.bo, PROJECT_B)];
    const first = await told();
    assert.deepEqual(
      first.map((items) => items.map((item) => item.derivation)),
      [[[post, ones[0], twos[0], vote.id]], [[post, ones.at(-1), twos.at(-1), vote.id]]],
    );
    w.clock.advance(3_600_000);
    await fireOnce(w);
    assert.deepEqual(await told(), first, "found as the first run found it");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "after a merge of events,"""),
])
