// How a run begins: its row first, then its credential, then its run, and last the move that has it work, wait or read
// (`move`). Till then nobody is shown it, and one cut short on the way is ended.
import type { Bounds } from "@civicsmith/fleet-agent";
import type { RunContext } from "@civicsmith/kernel-credentials";
import type { RunId } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { keepGiven } from "./carried.ts";
import { beginAnswer } from "./moves.ts";
import { type Run, runAt, type Work } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { RUN, WORK } from "./tables.ts";
import { accept, type Json, must, refuse, written } from "./values.ts";
import { putWords, type Words } from "./words.ts";

/** What a run is begun with: all that its row keeps for good, whom its member agreed may pay, the project whose account
 *  a run at a reply is chosen for, and the words it is asked in. */
export type Beginning = Pick<
  Run,
  | "openedBy"
  | "part"
  | "member"
  | "mintedBy"
  | "shown"
  | "request"
  | "workKind"
  | "step"
  | "remakes"
  | "instructions"
  | "told"
  | "lens"
  | "bar"
> & {
  readonly over: RunContext;
  /** The question's words as they stood, of which a digest is kept that only this copy can make again. */
  readonly question: string | null;
  readonly allowed: Bounds;
  readonly agreed: Json;
  readonly replyIn: Work["replyIn"];
  readonly words: Words["asked"];
  readonly job: Work["job"];
  /** Of one that explores alone: the account it does so on, and the act that was chosen under. */
  readonly on: { readonly account: string; readonly act: string } | null;
};

/** Writes a run's row, its first answer and its words. A standing question's own words stand under answer 0, and each
 *  reading has an answer of its own. */
export function begin(state: State, tx: Transaction, of: Beginning): Run {
  const now = state.instant();
  const item = of.over.kind === "record" ? null : of.over.item;
  const project = of.over.kind === "project" ? of.over.item : null;
  const question = of.question === null ? null : state.digest("question", of.question);
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${RUN} (opened_by, part, member, minted_by, over_kind, item, project, shown, request, work_kind, step, remakes, instructions, told, lens, question, bar, allowed, opened, moved) VALUES (${of.openedBy}, ${of.part}, ${of.member}, ${of.mintedBy}, ${of.over.kind}, ${item}, ${project}, ${of.shown}, ${of.request}, ${of.workKind}, ${of.step}, ${of.remakes}, ${written(of.instructions)}, ${of.told}, ${written(of.lens)}, ${question}, ${of.bar === null ? null : written(of.bar)}, ${written(of.allowed)}, ${now}, ${now}) RETURNING n`,
  );
  const n = Number(row?.n);
  const answer = of.openedBy === "standing" ? 0 : 1;
  runIn(
    tx,
    sql`INSERT INTO ${WORK} (n, project, state, since, answer, taken_up, pass, silences, agreed, reply_in, picked, chosen_again, job) VALUES (${n}, ${project}, 'opening', ${now}, ${answer}, 0, 1, 0, ${written(of.agreed)}, ${of.replyIn === null ? null : written(of.replyIn)}, ${of.on?.account ?? null}, 0, ${of.job})`,
  );
  const run = begun(state, n);
  if (answer === 1) beginAnswer(state, tx, run, 1, null, now, of.on?.act);
  putWords(tx, run, answer, "asked", of.words);
  keepGiven(state, tx, run, answer, of.words);
  return run;
}
/** Writes, each as soon as it is there, the credential minted for a run and the run it opened. */
export const credentialed = (tx: Transaction, run: Run, credential: string): void =>
  void runIn(tx, sql`UPDATE ${RUN} SET credential = ${credential} WHERE n = ${run.n}`);
export const openedAs = (tx: Transaction, run: Run, id: RunId): void =>
  void runIn(tx, sql`UPDATE ${RUN} SET run = ${id} WHERE n = ${run.n}`);

const begun = (state: State, n: number): Run => {
  const run = runAt(state, n);
  return must(run === null ? refuse("absent") : accept(run), "a run just begun");
};

/** How many runs a member has open, those that wait among them, and not those that read for a standing question, nor one
 *  that a stop cut short as it was opened. Asked in the transaction that begins another. */
export const openRunsOf = (state: State, member: string): number =>
  state
    .rows(
      sql`SELECT w.n, w.state FROM ${RUN} r JOIN ${WORK} w ON w.n = r.n WHERE r.member = ${member} AND r.opened_by != 'standing'`,
    )
    .filter((row) => row.state !== "opening" || state.opening.has(Number(row.n))).length;
