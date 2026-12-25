// Reading steps: one, the lists of them, and what was done to one.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type { LookId } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { lookRow, lookShown } from "./finds.ts";
import { stepId } from "./ids.ts";
import { STEPS_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { orderAfter } from "./positions.ts";
import { listed, shown } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { type StepsState, seesProject } from "./state.ts";
import { stepRead, written } from "./step.ts";
import { ACT, REFERENCE, STEP, TAKEN_IN, WAIT } from "./tables.ts";
import { bit, json, limitOf, plain, textOrNull } from "./values.ts";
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
  if (which.of === "question" && !questionOf(state.given.inquiries, ctx, which.question).ok)
    return refuse("question_unknown");
  const list = ["steps", plain(which)];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  if (which.of === "project" && !seesProject(ctx, which.project)) return accept({ items: [], next: null });
  const states = JSON.stringify(args.states ?? ALL_STATES);
  const page = await pageOf(
    state,
    list,
    batches(from.value, (before) => rowsOf(eyes, which, states, before)),
    limitOf(args.limit, STEPS_PAGE_MAX),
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
  readonly tie?: string;
  readonly made?: C.TieMade;
  readonly look?: string;
  /** The later look an act brought. */
  readonly found?: LookId;
  /** The acts whose words an expunging took. */
  readonly went?: readonly string[];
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
    const look = await lookShown(eyes, lookRow(state, said.look));
    // Of several later finds, a reader is told of the first they may see.
    if (look === null || (said.found !== undefined && look.later?.id !== said.found)) return undefined;
    return { look: look.look };
  }
  // An expunging says why, which tells of what went, so it is told only to who may see every act it took from.
  if (said.went !== undefined) {
    for (const act of said.went) {
      const went = state.row(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
      if (went === null || (await actShown(eyes, went)) === null) return undefined;
    }
    return null;
  }
  if (said.product !== undefined) {
    const { product, tie, made } = said;
    return (await eyes.product(product)) ? { product, tie: tie as C.StepActId, made: made as C.TieMade } : undefined;
  }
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
  const list = ["history", id];
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const rows = batches(from.value, (before) =>
    state.rows(sql`SELECT * FROM ${ACT} WHERE step = ${id} AND n < ${before} ORDER BY n DESC LIMIT 200`),
  );
  return accept(await pageOf(state, list, rows, limitOf(args.limit, STEPS_PAGE_MAX), (row) => actShown(eyes, row)));
}
