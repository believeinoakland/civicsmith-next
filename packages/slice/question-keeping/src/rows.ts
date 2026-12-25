// A question's document and the rows beside it, planned from the question as it is to stand and written by nobody yet:
// whether the document is too long is known before anything is written. It judges nothing and waits for nothing.
import type { FrontMatterFields, Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Statement, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { basisFields, type EdgeOwed, edgesOf, type Held, type Marks, type PastLeg, plainLeg } from "./document.ts";
import { type State, versionNumber, versionRows } from "./state.ts";
import { VERSIONS } from "./states.ts";
import { LEG, LEG_NAMES, QUESTION, SUBJECT, VERSION, WAIT } from "./tables.ts";
import { namedBy } from "./targets.ts";
import { written } from "./values.ts";

/** A question as it is to stand, with what its document keeps and no reader is given as such. */
export type Standing = Omit<C.HeldQuestion, "seen" | "published" | "origin" | "askedIn" | "aside"> & {
  readonly origin: Held["origin"];
  readonly reopened: Held["reopened"];
};
/** What the record is given of it: the fields of its support, `held.json`, and the edges it owes; and the rows. */
export type Planned = {
  readonly fields: FrontMatterFields;
  readonly held: Held;
  readonly edges: readonly EdgeOwed[];
  /** What the rows beside it are written by, in order. */
  readonly statements: readonly Statement[];
};

const subjectOf = (subject: C.Subject): string => ("entity" in subject ? subject.entity : subject.document);

function planVersions(state: State, statements: Statement[], question: Standing): (name: string) => number {
  const rows = versionRows(state, question.id);
  const numbers = new Map(rows.flatMap((row) => (row.gone || row.name === null ? [] : [[row.name, row.v] as const])));
  let next = rows.reduce((most, { v }) => Math.max(most, v), 0);
  for (const { name, digest, derivedFrom, suggested } of question.versions) {
    if (numbers.has(name)) continue;
    next += 1;
    numbers.set(name, next);
    const from = derivedFrom === null ? null : (numbers.get(derivedFrom) ?? null);
    statements.push(
      sql`INSERT INTO ${VERSION} (question, v, name, digest, from_v, gone, proposal, run, over, uptake) VALUES (${question.id}, ${next}, ${name}, ${digest}, ${from}, 0, ${suggested?.proposal ?? null}, ${suggested?.run ?? null}, ${suggested?.over ?? null}, ${suggested?.uptake ?? null})`,
    );
  }
  return (name) => {
    const v = numbers.get(name);
    if (v === undefined) throw new Error("question-keeping: a version named is not among those held");
    return v;
  };
}

type Place = "live" | "withdrawn" | "cleared" | "version";
/** Where a leg stands. A place holds one leg of each key, but the past ones, which their instant tells apart. */
const placeKey = (place: Place, v: number | null, leg: string, at: string | null) => `${place}/${v}/${leg}/${at}`;

/** Every leg's row, written over the ones it had: a leg that stays where it was keeps its number, so that whoever reads
 *  by number misses none. */
function planLegs(state: State, statements: Statement[], question: Standing, was: Held | null) {
  const keyOf = new Map(
    state.rows(sql`SELECT n, leg FROM ${LEG} WHERE question = ${question.id}`).map((row) => [Number(row.n), row.leg]),
  );
  const numbers = new Map<string, number>();
  const had = (place: Place, v: number | null, { n }: Marks, at: string | null) =>
    numbers.set(placeKey(place, v, String(keyOf.get(n)), at), n);
  for (const leg of was?.live.legs ?? []) had("live", null, leg, null);
  for (const { v, legs } of was?.versions ?? []) for (const leg of legs) had("version", v, leg, null);
  for (const { leg, at } of was?.withdrawn ?? []) had("withdrawn", null, leg, at);
  for (const { leg, at } of was?.cleared ?? []) had("cleared", null, leg, at);
  const bundles = new Set(
    state
      .rows(sql`SELECT DISTINCT name FROM ${LEG_NAMES} WHERE question = ${question.id} AND bundle = 1`)
      .map(({ name }) => String(name)),
  );
  const whole = state.given.whole();
  const isBundle = (id: Id<string>): boolean => {
    const held = heldAndVisible(state.given.record, whole, id);
    return held.ok ? held.value.held === "bundle" : bundles.has(id);
  };
  const kept = new Set<number>();
  let last = Number(state.rows(sql`SELECT coalesce(max(n), 0) AS last FROM ${LEG}`)[0]?.last);
  const save = (place: Place, v: number | null, at: string | null, counts: boolean, leg: C.HeldLeg): Marks => {
    const { target, stood } = leg;
    const cited = stood?.cited ?? null;
    const old = numbers.get(placeKey(place, v, leg.leg, at)) ?? null;
    // A version the thing's question expunged since has its number in the row still, and no name to find it by.
    const [before] =
      cited?.versionExpunged && old !== null ? state.rows(sql`SELECT cited_v FROM ${LEG} WHERE n = ${old}`) : [];
    const citedAt =
      cited?.version != null && target.kind === "inquiry"
        ? versionNumber(state, target.inquiry, cited.version)
        : ((before?.cited_v as number | null | undefined) ?? null);
    if (old === null) last += 1;
    const n = old ?? last;
    statements.push(
      sql`INSERT INTO ${LEG} (n, question, place, v, leg, role, target, counts, stood, limited, started_by, cited_v, cited, through, compared) VALUES (${n}, ${question.id}, ${place}, ${v}, ${leg.leg}, ${leg.role}, ${JSON.stringify(target)}, ${counts ? 1 : 0}, ${stood === null ? 0 : 1}, ${written(stood?.limited)}, ${stood?.startedBy ?? null}, ${citedAt}, ${written(cited?.strength)}, ${written(stood?.through)}, ${written(stood?.compared)}) ON CONFLICT (n) DO UPDATE SET counts = excluded.counts, stood = excluded.stood, limited = excluded.limited, started_by = excluded.started_by, cited_v = excluded.cited_v, cited = excluded.cited, through = excluded.through, compared = excluded.compared`,
    );
    kept.add(n);
    statements.push(sql`DELETE FROM ${LEG_NAMES} WHERE leg = ${n}`);
    const name = (id: Id<string>, through: boolean) =>
      statements.push(
        sql`INSERT INTO ${LEG_NAMES} (name, leg, through, bundle, question) VALUES (${id}, ${n}, ${through ? 1 : 0}, ${isBundle(id) ? 1 : 0}, ${question.id}) ON CONFLICT DO NOTHING`,
      );
    for (const id of namedBy(target)) name(id, false);
    for (const id of stood?.through ?? []) name(id, true);
    return { n, drafted: leg.drafted, applied: leg.applied };
  };
  const drop = () => {
    for (const n of keyOf.keys())
      if (!kept.has(n)) {
        statements.push(sql`DELETE FROM ${LEG_NAMES} WHERE leg = ${n}`, sql`DELETE FROM ${LEG} WHERE n = ${n}`);
      }
  };
  return { save, drop };
}

/** What a question's document is to hold and the rows beside it. The rows of an act, of what is told, of how the machine
 *  raised it and of the project it was asked in are their writers' own. `toParent`: whether it has its edge to the
 *  question it was divided from (`joinParts` of `write.ts`). */
export function planned(state: State, question: Standing, was: Held | null, toParent = true): Planned {
  const statements: Statement[] = [];
  const { id, origin, versions, conclusion } = question;
  const opened = origin.from === "package" ? origin : null;
  const parent = origin.from === "division" ? origin.parent : null;
  statements.push(
    sql`INSERT INTO ${QUESTION} (question, state, norm, opened_by, opened_of, parent, concluded_by) VALUES (${id}, ${question.state}, ${question.requirement?.norm ?? null}, ${opened?.package ?? null}, ${opened?.of ?? null}, ${parent}, ${question.concludedBy}) ON CONFLICT (question) DO UPDATE SET state = excluded.state, concluded_by = excluded.concluded_by`,
    sql`DELETE FROM ${SUBJECT} WHERE question = ${id}`,
  );
  for (const { subject } of question.about)
    statements.push(
      sql`INSERT INTO ${SUBJECT} (question, subject) VALUES (${id}, ${subjectOf(subject)}) ON CONFLICT DO NOTHING`,
    );
  for (const wait of question.waits)
    statements.push(
      sql`INSERT INTO ${WAIT} (wait, question, what, from_whom, due, set_by, set_in, looked_by, looked_at, looked_note, ended) VALUES (${wait.wait}, ${id}, ${wait.what}, ${wait.from}, ${wait.by}, ${wait.setBy}, ${wait.setIn}, ${wait.looked?.by ?? null}, ${wait.looked?.at ?? null}, ${wait.looked?.note ?? null}, ${wait.ended}) ON CONFLICT (wait) DO UPDATE SET due = excluded.due, looked_by = excluded.looked_by, looked_at = excluded.looked_at, looked_note = excluded.looked_note, ended = excluded.ended`,
    );

  const numberOf = planVersions(state, statements, question);
  const legs = planLegs(state, statements, question, was);
  const basis = (held: C.HeldBasis, place: "live" | "version", v: number | null, counts: boolean): Held["live"] => ({
    legs: held.legs.map((leg) => legs.save(place, v, null, counts, leg)),
    grounds: held.grounds.map(({ drafted }) => drafted),
  });
  const past = (place: "withdrawn" | "cleared", leg: C.HeldLeg, at: string): PastLeg => ({
    ...legs.save(place, null, at, false, leg),
    was: plainLeg(leg),
  });
  const held: Held = {
    drafted: question.drafted,
    at: question.at,
    askedBy: question.askedBy,
    origin,
    about: question.about.map(({ subject, by, at }) => ({ subject, by, at })),
    requirement: question.requirement,
    ownMatter: question.ownMatter,
    live: basis(question.live, "live", null, true),
    structure: question.structure,
    withdrawn: question.withdrawn.map(({ leg, by, at }) => ({ leg: past("withdrawn", leg, at), by, at })),
    cleared: question.cleared.map(({ leg, how, by, at, reason }) => ({
      leg: past("cleared", leg, at),
      how,
      by,
      at,
      reason,
    })),
    versions: versions.map((version) => {
      const v = numberOf(version.name);
      const { state: stands, moved, hidden, drafted, legLeftBehind } = version;
      const marks = basis(version, "version", v, VERSIONS[stands].counts);
      return { ...marks, v, state: stands, moved, hidden, drafted, legLeftBehind };
    }),
    conclusion: conclusion === null ? null : concludedAs(conclusion, numberOf),
    dividedInto: question.dividedInto,
    reopened: question.reopened,
  };
  legs.drop();
  return {
    fields: basisFields(question, numberOf),
    held,
    edges: edgesOf(question, toParent ? parent : null),
    statements,
  };
}
function concludedAs(conclusion: C.ConclusionMade, numberOf: (name: string) => number): Held["conclusion"] {
  const { version, adopted: _, ...made } = conclusion;
  return { ...made, v: numberOf(version) };
}
