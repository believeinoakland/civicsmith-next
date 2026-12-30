// What a run was told of another run: whoever reads the words of an AI has read what those rest on. The turns of a
// conversation given back are told of as the run begins, as is what a package's request names; what a look tells of
// another run's proposals is noted where that is judged, for the owner of a proposal (`runReads`), so that no owner
// thinks of it, and kept with the use.
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { aiMayHave, type Had, hadRead, isAllSeen, lostFrom, type ReadRow, rest, restAs, rowsRead } from "./read.ts";
import { type Run, runAt, runKept } from "./runs.ts";
import { State } from "./state.ts";
import { ANSWER, RESTS, RUN } from "./tables.ts";
import { proposes, toolNamed, workOf } from "./tools.ts";
import { isObject, type Json } from "./values.ts";
import type { Words } from "./words.ts";

/** What another run had read up to an instant, or ever, as what this one has read by being told of it; and what that one
 *  was over, where this one isn't over the same. */
function rowsOf(state: State, run: Pick<Run, "over">, from: Run, until: Instant | null): readonly ReadRow[] {
  const read = rowsRead(state, from)
    .filter(({ at }) => until === null || at <= until)
    .map((row) => (row.sort === "work" ? row : { ...row, within: String(from.n) }));
  const { over } = from;
  if (over.kind === "record" || (run.over.kind !== "record" && run.over.item === over.item)) return read;
  const what = over.item as string;
  const its: ReadRow =
    over.kind === "question"
      ? { sort: "thing", what, within: String(from.n), at: from.opened }
      : { sort: "work", what, within: what, at: from.opened };
  return [...read, its];
}

/** Keeps, as a run begins, what it is given to begin with: what the runs had read whose turns it is given back, and what
 *  a package's request names, which may tell of that, as by a sheet's name. What a member said is their own. The rows stay
 *  though a turn is taken away again: what the run proposed before that may tell of it. */
export function keepGiven(state: State, tx: Transaction, run: Run, answer: number, { asked, given }: Words["asked"]) {
  const receiver = workOf(state, run)?.kind.receiver.name;
  const tool = receiver === undefined ? null : toolNamed(state.given.tools, receiver);
  const ask = isObject(given) ? ((given.ask ?? null) as Json) : null;
  if (tool !== null && proposes(tool) && ask !== null)
    rest(tx, run, answer, { role: "read", id: "request" }, tool.proposes.names(ask), state.instant());
  if (asked === null || !("before" in asked)) return;
  for (const id of new Set(asked.before.filter(({ by }) => by === "assistant").map((turn) => turn.run))) {
    const said = runKept(state, id);
    if (said !== null) restAs(tx, run, answer, { role: "read", id: `turn/${id}` }, rowsOf(state, run, said, null));
  }
}

// ---- what a look tells of another run's proposals ----

/** The runs, by number, whose words a run was told since a use of its began, each with the latest instant at which what
 *  it was told of was made. */
export type ToldOf = ReadonlyMap<number, Instant>;
/** Does a use of a tool, and notes meanwhile what its run is told of others. Uses of one run side by side can't be told
 *  apart, so each has what any of them was told: too much, and never too little. It is held in memory: a stop loses it
 *  with the use, which is then asked again. */
export async function noting<T>(state: State, run: string, does: (told: ToldOf) => Promise<T>): Promise<T> {
  const under = state.told.get(run) ?? { uses: 0, of: new Map<number, Instant>() };
  state.told.set(run, under);
  under.uses += 1;
  try {
    return await does(under.of);
  } finally {
    under.uses -= 1;
    if (under.uses === 0) state.told.delete(run);
  }
}
/** Keeps with a use what the runs had read that it told of. */
export function keepTold(state: State, tx: Transaction, run: Run, answer: number, use: string, told: ToldOf): void {
  for (const [n, until] of told) {
    const from = runAt(state, n);
    if (from !== null) restAs(tx, run, answer, { role: "read", id: use }, rowsOf(state, run, from, until));
  }
}
/** Whether a run's AI may have what the runs had read that a use told of. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export function mayHaveTold(state: State, run: Pick<Run, "project">, told: ToldOf): boolean {
  const documents = [...told].flatMap(([n, until]) =>
    rowsRead(state, { n }).filter(({ sort, at }) => sort === "document" && at <= until),
  );
  const ids = [...new Set(documents.map(({ what }) => what as Id<string>))];
  return aiMayHave(state, run, ids).size === ids.length;
}

// ---- who may see what a run's proposals rest on ----

/** The run that a proposal is kept as made by: the name of its calls, or its id. */
function runNamed(state: State, by: string): Run | null {
  const [row] = state.rows(sql`SELECT n FROM ${RUN} WHERE run = ${by} OR caller = ${by} ORDER BY n DESC LIMIT 1`);
  return row === undefined ? null : runAt(state, Number(row.n));
}
/** Whether it is known what a run read: of one that came with a team's copy taken before that travelled, nothing says. */
const isKnown = (state: State, { n }: Run): boolean =>
  state.rows(sql`SELECT n FROM ${ANSWER} WHERE n = ${n} UNION ALL SELECT n FROM ${RESTS} WHERE n = ${n} LIMIT 1`)
    .length > 0;

export const runReads: typeof C.runReads = (assistant) => {
  const state = State.of(assistant);
  return {
    seen(ctx) {
      type Judged = { readonly run: Run; readonly had: Pick<Had, "unseen" | "old"> } | null;
      const runs = new Map<string, Judged>();
      const judge = (by: string): Judged => {
        const run = runNamed(state, by);
        if (run === null || !isKnown(state, run)) return null;
        // A run sees what it proposed itself, or it would take that for not held; but nothing goes to an AI of what it may
        // no longer have.
        const isOwn = ctx.run !== null && ctx.run.id === run.run;
        return { run, had: isOwn ? { unseen: null, old: lostFrom(state, run) } : hadRead(state, ctx, run) };
      };
      return ({ by, at }) => {
        const known = runs.get(by);
        const judged = known === undefined ? judge(by) : known;
        runs.set(by, judged);
        if (judged === null || !isAllSeen(judged.had, at)) return false;
        const told = ctx.run === null || ctx.run.id === judged.run.run ? undefined : state.told.get(ctx.run.id);
        const before = told?.of.get(judged.run.n);
        if (before === undefined || before < at) told?.of.set(judged.run.n, at);
        return true;
      };
    },
  };
};
