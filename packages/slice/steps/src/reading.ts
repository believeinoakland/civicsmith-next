// Reading steps: one, the lists of them, and what was done to one.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { lookRow, lookShown } from "./finds.ts";
import { stepId } from "./ids.ts";
import { STEPS_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { listed, shown } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { type StepsState, seesProject } from "./state.ts";
import { stepRead, written } from "./step.ts";
import { ACT, REFERENCE, STEP, TAKEN_IN, WAIT } from "./tables.ts";
import { bit, json, limitOf, textOrNull } from "./values.ts";
import { awaitedOf, seesAwaited } from "./waits.ts";

export async function readRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string },
): Answer<C.StepShown, C.StepUnknown> {
  const eyes = new Eyes(state, ctx);
  const id = stepId(args.step);
  const step = id === null ? null : eyes.step(id);
  return step === null ? refuse("step_unknown") : accept(await shown(eyes, step));
}

/** The rows of the steps asked for, planned before one, newest first, whoever may see each. */
function rowsOf(eyes: Eyes, which: C.StepsOf, states: string, before: number): readonly Row[] {
  const { state } = eyes;
  switch (which.of) {
    case "question":
      return state.rows(
        sql`SELECT s.* FROM ${STEP} s JOIN ${REFERENCE} r ON r.step = s.step WHERE r.question = ${which.question} AND s.n < ${before} AND s.state IN (SELECT value FROM json_each(${states})) ORDER BY s.n DESC LIMIT 100`,
      );
    case "project": {
      // Of a hidden project its own steps alone, to its members too, since one on a question names it to nobody.
      const { project } = which;
      const isNamed = eyes.named(project as Id<string>) === null ? 0 : 1;
      return state.rows(
        sql`SELECT s.* FROM ${STEP} s WHERE (s.bundle = ${project} OR (${isNamed} = 1 AND EXISTS (SELECT 1 FROM ${TAKEN_IN} t WHERE t.step = s.step AND t.project = ${project}))) AND s.n < ${before} AND s.state IN (SELECT value FROM json_each(${states})) ORDER BY s.n DESC LIMIT 100`,
      );
    }
    case "team":
      return state.rows(
        sql`SELECT s.* FROM ${STEP} s WHERE s.place = 'team' AND s.n < ${before} AND s.state IN (SELECT value FROM json_each(${states})) ORDER BY s.n DESC LIMIT 100`,
      );
  }
}
const ALL_STATES: readonly C.StepState[] = ["planned", "under_way", "ended", "set_aside"];

// canon:aqb9q2 — What is saved, searched and used later is the question, with its work, evidence and answer
// canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
export async function listRun(
  state: StepsState,
  ctx: CallContext,
  args: {
    readonly which: C.StepsOf;
    readonly states: readonly C.StepState[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.StepsPage<C.StepListed>, "question_unknown" | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const { which, after } = args;
  if (which.of === "question" && !eyes.thing(which.question)) return refuse("question_unknown");
  const from = after === null ? null : eyes.step(after);
  if (after !== null && from === null) return refuse("position_malformed");
  if (which.of === "project" && !seesProject(ctx, which.project)) return accept({ items: [], next: null });
  const states = JSON.stringify(args.states ?? ALL_STATES);
  const page = await pageOf(
    batches(from?.n ?? Number.MAX_SAFE_INTEGER, (before) => rowsOf(eyes, which, states, before)),
    limitOf(args.limit, STEPS_PAGE_MAX),
    (row) => row.step,
    (row) => {
      const step = stepRead(row);
      return eyes.sees(step) ? listed(eyes, step) : null;
    },
  );
  return accept(page);
}

// ---- its history ----

type SaidHeld = {
  readonly outcome?: C.StepOutcome | null;
  readonly day?: string | null;
  readonly cost?: C.StepActId;
  readonly amount?: string;
  readonly currency?: string;
  readonly wait?: string;
  readonly came?: boolean;
  readonly product?: C.Product;
  readonly look?: string;
};

/** What an act said beside its words, as the call may read it: `undefined` where it may not, or where what it was about
 *  is there no longer. */
async function saidShown(eyes: Eyes, row: Row): Promise<C.StepActSaid | null | undefined> {
  const { state } = eyes;
  const said = row.said === null ? null : json<SaidHeld>(row.said);
  if (said === null) return null;
  if (said.wait !== undefined) {
    const wait = state.row(sql`SELECT * FROM ${WAIT} WHERE wait = ${said.wait}`);
    if (wait === null || !seesAwaited(eyes, wait)) return undefined;
    return { wait: said.wait as C.StepActId, awaited: awaitedOf(state, wait), came: said.came ?? null };
  }
  if (said.look !== undefined) {
    const look = lookShown(eyes, lookRow(state, said.look));
    if (look === null || (row.did === "found_later" && look.later === null)) return undefined;
    return { look: look.look };
  }
  if (said.product !== undefined) return (await eyes.product(said.product)) ? { product: said.product } : undefined;
  if (said.cost !== undefined) return { cost: said.cost, amount: String(said.amount), currency: String(said.currency) };
  if (said.outcome !== undefined) return { outcome: said.outcome };
  return { day: said.day ?? null };
}

/** One act as the call may read it, `null` for one it may not: about a question, a find or something awaited that it
 *  does not see. */
// canon:m3nb22 — A count is a disclosure
export async function actShown(eyes: Eyes, row: Row): Promise<C.StepAct | null> {
  const question = textOrNull<QuestionId>(row.question);
  if (question !== null && !eyes.thing(question)) return null;
  const said = await saidShown(eyes, row);
  if (said === undefined) return null;
  const act = String(row.act) as C.StepActId;
  return {
    act,
    did: String(row.did) as C.StepAct["did"],
    by: textOrNull<Actor>(row.by_actor),
    at: String(row.at) as Instant,
    wrote: bit(row.wrote) ? written(eyes.state, act) : null,
    question,
    said,
  };
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function historyRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly after: string | null; readonly limit: number },
): Answer<C.StepsPage<C.StepAct>, C.StepUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const id = stepId(args.step);
  if (id === null || eyes.step(id) === null) return refuse("step_unknown");
  const from =
    args.after === null ? null : state.row(sql`SELECT n FROM ${ACT} WHERE act = ${args.after} AND step = ${id}`);
  if (args.after !== null && from === null) return refuse("position_malformed");
  const rows = batches(Number(from?.n ?? Number.MAX_SAFE_INTEGER), (before) =>
    state.rows(sql`SELECT * FROM ${ACT} WHERE step = ${id} AND n < ${before} ORDER BY n DESC LIMIT 200`),
  );
  return accept(
    await pageOf(
      rows,
      limitOf(args.limit, STEPS_PAGE_MAX),
      (row) => row.act,
      (row) => actShown(eyes, row),
    ),
  );
}
