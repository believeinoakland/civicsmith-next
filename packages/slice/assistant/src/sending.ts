// Proposing (rule: proposing): each thing that passed the check goes out by itself, written as being sent before it
// does; and one that a stop left so is looked for where its owner holds it, before it is sent again or given up.
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
import type { Held } from "@civicsmith/fleet-agent";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ProposedAs } from "@civicsmith/slice-run-kinds";
import { recordProduct } from "@civicsmith/slice-steps";
import { type AtWork, holdsBack, settlesCheck } from "./composed.ts";
import { enters, stillAt } from "./entering.ts";
import { rest } from "./read.ts";
import type { Run } from "./runs.ts";
import { leftOf, spend } from "./spent.ts";
import { runIn, type State } from "./state.ts";
import { PROPOSAL, WORK } from "./tables.ts";
import { nameOfOp, type Proposing, proposes, toolNamed, toolsOf } from "./tools.ts";
import { accept, asText, isObject, refuse, written } from "./values.ts";
import { allWordsOf, type Words, wordsOf } from "./words.ts";

type Row = { readonly state: string; readonly id: string; readonly answer: number };
const rowsOf = (state: State, run: Pick<Run, "n">): readonly Row[] =>
  state
    .rows(sql`SELECT id, state, answer FROM ${PROPOSAL} WHERE n = ${run.n} ORDER BY rowid`)
    .map((row) => ({ id: asText(row.id), state: asText(row.state), answer: Number(row.answer) }));

/** The thing or the proposal that something is held as, or `null` where its holder answered that there is none. */
const idOf = (as: ProposedAs): { readonly sort: "proposal" | "thing"; readonly id: string } | null =>
  as === null ? null : "proposal" in as ? { sort: "proposal", id: as.proposal } : { sort: "thing", id: as.thing };

/** Writes what a proposal came to. What its holder had already, from this run or by a member's own act, is no other
 *  proposal, and is given back, as what was refused is. */
function comesTo(tx: Transaction, run: Pick<Run, "n" | "project">, { id, answer }: Row, as: ProposedAs | string) {
  const back = () => spend(tx, run, answer, "proposals", -1);
  if (typeof as === "string") {
    back();
    runIn(tx, sql`UPDATE ${PROPOSAL} SET state = 'refused', code = ${as} WHERE n = ${run.n} AND id = ${id}`);
    return;
  }
  const held = idOf(as);
  const [twice] =
    held === null
      ? []
      : runIn(tx, sql`SELECT id FROM ${PROPOSAL} WHERE n = ${run.n} AND held_id = ${held.id} AND id != ${id}`);
  if (held === null || twice !== undefined) back();
  // One held already under an earlier name is told of once.
  if (twice !== undefined)
    runIn(tx, sql`UPDATE ${PROPOSAL} SET state = 'refused', code = NULL WHERE n = ${run.n} AND id = ${id}`);
  else
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET state = ${held === null ? "was_done" : "held"}, held_as = ${held?.sort ?? null}, held_id = ${held?.id ?? null} WHERE n = ${run.n} AND id = ${id}`,
    );
}

type Found = { readonly as: ProposedAs } | "none" | "unasked";
/** Looks among the open ones of its owner for a proposal that may have gone out; `unasked` where that can't be told. */
async function looksFor(state: State, run: Run, bearer: unknown, sent: Words["sent"]): Promise<Found> {
  const tool = toolNamed(state.given.tools, sent.tool);
  if (tool === null || !proposes(tool) || tool.proposes.open === null || run.run === null) return "unasked";
  const { op, args, same } = tool.proposes.open;
  let asked: JsonValue | null = args(sent.takes, run.run);
  // Some owners list the oldest first, so one just sent may stand on the last of many pages.
  while (asked !== null) {
    const answered = await state.given.door({ op: nameOfOp(op), args: asked, credential: bearer });
    if (!answered.ok) return "unasked";
    const found = same(answered.value, sent.takes, run.run);
    if (found !== null) return found;
    asked = nextOf(asked, answered.value);
  }
  return "none";
}
/** What asks for the page after one, or `null` where nothing follows: by the position a page answers, or, where a whole
 *  page is a list alone, by the last id on it. */
function nextOf(asked: JsonValue, page: JsonValue): JsonValue | null {
  if (!isObject(asked)) return null;
  const isFull = Array.isArray(page) && page.length > 0 && page.length === asked.limit;
  const last = isFull ? page.at(-1) : null;
  const after = isObject(page) ? page.next : isObject(last) ? last.id : null;
  return typeof after === "string" && after !== asked.after ? ({ ...asked, after } as JsonValue) : null;
}

/** Settles each proposal that a run which is over left as being sent: held, where it is found; given up where it isn't;
 *  and not known where it can't be looked for. */
export async function looksForSent(state: State, run: Run): Promise<void> {
  const left = rowsOf(state, run).filter((row) => row.state === "sending");
  if (left.length === 0) return;
  const issued = run.run === null || run.end === null ? null : state.given.bearers.issue(run.run);
  for (const row of left) {
    const sent = wordsOf(state, run, row.answer, "sent", row.id);
    const found: Found =
      sent === null || !issued?.ok ? "unasked" : await looksFor(state, run, issued.value.bearer, sent);
    state.transact(null, (tx) => {
      if (found === "unasked")
        runIn(
          tx,
          sql`UPDATE ${PROPOSAL} SET state = 'not_known' WHERE n = ${run.n} AND id = ${row.id} AND state = 'sending'`,
        );
      else comesTo(tx, run, row, found === "none" ? "not_sent" : found.as);
      return accept(true);
    });
  }
}

/** Sends what passed the check, one at a time, asking before each whether the run goes on. It answers whether the step
 *  is done; `false` where the run halted, and nothing went out after. */
export async function sends(state: State, held: Held, step: string): Promise<boolean> {
  for (;;) {
    const entered = await enters(state, held, step, false);
    if (entered === null) return false;
    const { ctx, run } = entered;
    const { answer } = run.work;
    const rows = new Map(rowsOf(state, run).map((row) => [row.id, row]));
    const next = allWordsOf(state, run, answer, "sent").find(
      ({ id }) => (rows.get(id)?.state ?? "sending") === "sending",
    );
    if (next === undefined) return true;
    const tool = toolNamed(toolsOf(state, run), next.value.tool);
    if (tool === null || !proposes(tool)) throw new TypeError("assistant: a proposal of a tool the run has not");
    const row = rows.get(next.id) ?? { id: next.id, answer, state: "sending" };
    if (rows.has(next.id)) {
      // A stop came between its sending and its answer. Where its owner makes no second of the same, it just goes again.
      const found = await looksFor(state, run, held.bearer, next.value);
      if (typeof found === "object") {
        state.transact(ctx, (tx) => accept(comesTo(tx, run, row, found.as)));
        continue;
      }
    }
    const goes = state.transact(ctx, (tx) => {
      const now = stillAt(state, held, step);
      if (now === null) return refuse("gone");
      if (rows.has(next.id)) return accept(true);
      if (leftOf(state, now).proposals <= 0) {
        const short = { bound: "proposals", at: "compose", answer };
        runIn(tx, sql`UPDATE ${WORK} SET short = coalesce(short, ${written(short)}) WHERE n = ${run.n}`);
        return accept(false);
      }
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL} (n, answer, id, project, op, state, at) VALUES (${run.n}, ${answer}, ${next.id}, ${run.project}, ${next.value.tool}, 'sending', ${state.instant()})`,
      );
      rest(tx, run, answer, { role: "names", id: next.id }, tool.proposes.names(next.value.takes));
      spend(tx, run, answer, "proposals", 1);
      return accept(true);
    });
    if (!goes.ok) return false;
    if (!goes.value) return true;
    await goesOut(state, ctx, held, run, tool, row, next.value.takes);
  }
}
async function goesOut(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  tool: Proposing,
  row: Row,
  takes: JsonValue,
): Promise<void> {
  const answered = await state.given.door({ op: nameOfOp(tool.op), args: takes, credential: held.bearer });
  const as = answered.ok ? tool.proposes.made(answered.value, takes) : null;
  // What went out is written whatever became of the run meanwhile.
  state.transact(ctx, (tx) => {
    comesTo(tx, run, row, answered.ok ? as : answered.code);
    if (!answered.ok) holdsBack(state, tx, run, row.answer, 1);
    return accept(true);
  });
  // canon:ysgr1e — A member or the system may do a step, and its record says which
  if (run.step !== null && as !== null && "thing" in as)
    await recordProduct(state.given.steps, ctx, run.step, { record: as.thing }, run.run);
}
/** Closes the check of a pass as its proposals begin to go out. */
export const settles = (state: State, ctx: CallContext, run: AtWork): void =>
  void state.transact(ctx, (tx) => accept(settlesCheck(state, tx, run, run.work.answer)));
