// Proposing (rule: proposing): each thing that passed the check goes out by itself, written as being sent before it
// does; and one that a stop left so is looked for where its owner holds it, before it is sent again or given up.
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
import type { Held } from "@civicsmith/fleet-agent";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ProposedAs } from "@civicsmith/slice-run-kinds";
import { type AtWork, holdsBack, settlesCheck } from "./composed.ts";
import { enters, stillAt } from "./entering.ts";
import { carryOn, owe } from "./owed.ts";
import { goneFrom, rest } from "./read.ts";
import type { Run } from "./runs.ts";
import { leftOf, spend } from "./spent.ts";
import { alone, runIn, type State } from "./state.ts";
import { PROPOSAL, WORK } from "./tables.ts";
import { nameOfOp, type Proposing, proposes, toolNamed, toolsOf } from "./tools.ts";
import { accept, asText, isObject, refuse, written } from "./values.ts";
import { allWordsOf, type Words, wordsOf } from "./words.ts";

type Row = { readonly state: string; readonly id: string; readonly answer: number };
const rowsOf = (state: State, run: Pick<Run, "n">): readonly Row[] =>
  state
    .rows(sql`SELECT id, state, answer FROM ${PROPOSAL} WHERE n = ${run.n} ORDER BY rowid`)
    .map((row) => ({ id: asText(row.id), state: asText(row.state), answer: Number(row.answer) }));

/** How something is held, and by which id; `null` where its holder answered that there is none. */
type HeldAs = { readonly sort: "proposal" | "thing" | "within"; readonly id: string };
const heldBy = (as: ProposedAs): HeldAs | null =>
  as === null
    ? null
    : "proposal" in as
      ? { sort: "proposal", id: as.proposal }
      : "thing" in as
        ? { sort: "thing", id: as.thing }
        : { sort: "within", id: as.within };

/** What a proposal came to: how it is held; the code it was refused by, which holds nothing; or that nobody can say. */
type CameTo = ProposedAs | { readonly refused: string } | "not_known";
/** Writes what a proposal came to, once. What its holder had already, from this run or by a member's own act, is no
 *  other proposal, and is given back, as what was refused is. A thing held is the product of the step the run does. */
function comesTo(
  state: State,
  tx: Transaction,
  run: Pick<Run, "n" | "project" | "step">,
  { id, answer }: Row,
  came: CameTo,
) {
  const [now] = runIn(tx, sql`SELECT state FROM ${PROPOSAL} WHERE n = ${run.n} AND id = ${id}`);
  if (now?.state !== "sending") return;
  const settles = (stands: string, held: HeldAs | null, code: string | null, isGivenBack: boolean) => {
    if (isGivenBack) spend(tx, run, answer, "proposals", -1);
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET state = ${stands}, held_as = ${held?.sort ?? null}, held_id = ${held?.id ?? null}, code = ${code} WHERE n = ${run.n} AND id = ${id}`,
    );
  };
  if (came === "not_known") return settles("not_known", null, null, false);
  if (came !== null && "refused" in came) return settles("refused", null, came.refused, true);
  const held = heldBy(came);
  if (held === null) return settles("was_done", null, null, true);
  // One held already under an earlier name is told of once. What has no id of its own is new wherever its holder says so.
  const twice =
    held.sort !== "within" &&
    runIn(
      tx,
      sql`SELECT id FROM ${PROPOSAL} WHERE n = ${run.n} AND held_as = ${held.sort} AND held_id = ${held.id} AND id != ${id}`,
    ).length > 0;
  if (twice) return settles("refused", null, null, true);
  settles("held", held, null, false);
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  if (held.sort === "thing" && run.step !== null) owe(tx, run, state.instant(), "product", held.id);
}

/** `unlisted`: its owner lists none, since given the same again it makes no second; `unasked`: it can't be told now. */
type Found = { readonly as: ProposedAs | "not_known" } | "none" | "unlisted" | "unasked";
/** Looks among the open ones of its owner for a proposal of this run's that may have gone out. `caller` is as whom the
 *  run proposes, by which an owner says whose each is. */
async function looksFor(
  state: State,
  run: Run,
  { bearer, caller }: { readonly bearer: unknown; readonly caller: string },
  sent: Words["sent"],
): Promise<Found> {
  const tool = toolNamed(state.given.tools, sent.tool);
  if (tool === null || !proposes(tool) || run.run === null) return "unasked";
  if (tool.proposes.open === null) return "unlisted";
  const { op, args, same } = tool.proposes.open;
  // Where its owner doesn't say whose one is, it is another run's if it was answered to that one; and nobody can say
  // while another run has one by the same op of which it isn't known what it came to.
  let isTold = true;
  const isOurs = (id: string, by: string | null): boolean => {
    if (by !== null) return by === caller;
    if (state.rows(sql`SELECT id FROM ${PROPOSAL} WHERE held_id = ${id} AND n != ${run.n} LIMIT 1`).length > 0)
      return false;
    const doubtful = sql`SELECT id FROM ${PROPOSAL} WHERE op = ${sent.tool} AND state IN ('sending', 'not_known') AND n != ${run.n} LIMIT 1`;
    if (state.rows(doubtful).length > 0) isTold = false;
    return true;
  };
  let asked: JsonValue | null = args(sent.takes, run.run, run.project);
  // Some owners list the oldest first, so one just sent may stand on the last of many pages.
  while (asked !== null) {
    const answered = await state.given.door({ op: nameOfOp(op), args: asked, credential: bearer });
    if (!answered.ok) return "unasked";
    const found = same(answered.value, sent.takes, run.run, isOurs);
    if (found !== null) return isTold ? found : { as: "not_known" };
    asked = nextOf(asked, answered.value);
  }
  // Its own words are given back to no AI once something that it read is gone, so none may read alike though it is held.
  return tool.proposes.free !== undefined && goneFrom(state, run) !== null ? "unasked" : "none";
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

/** What sends or settles one proposal goes by, so that nobody else is at it meanwhile. */
const nameOf = (run: Pick<Run, "n">, id: string): string => `${run.n} ${id}`;

/** Settles each proposal that a run which is over left as being sent: held, where it is found; given up where it isn't;
 *  and not known where it can't be looked for. One that is on its way now is waited for, and settles itself. */
export async function looksForSent(state: State, run: Run): Promise<void> {
  for (;;) {
    const row = rowsOf(state, run).find((one) => one.state === "sending");
    if (row === undefined) return;
    await alone(state, nameOf(run, row.id), async () => {
      const sent = wordsOf(state, run, row.answer, "sent", row.id);
      const found = sent === null ? "unasked" : await foundAfter(state, run, sent);
      const came: CameTo =
        found === "none" ? { refused: "not_sent" } : typeof found === "string" ? "not_known" : found.as;
      state.transact(null, (tx) => accept(comesTo(state, tx, run, row, came)));
    });
  }
}
async function foundAfter(state: State, run: Run, sent: Words["sent"]): Promise<Found> {
  const issued = run.run === null || run.end === null ? null : state.given.bearers.issue(run.run);
  if (!issued?.ok) return "unasked";
  const { bearer } = issued.value;
  const admitted = await admitPackageCaller(state.given.ops, bearer);
  return admitted.ok ? looksFor(state, run, { bearer, caller: admitted.value.caller }, sent) : "unasked";
}

/** Sends what passed the check, one at a time, asking before each whether the run goes on. It answers whether the step
 *  is done; `false` where the run halted, and nothing went out after. Asked again while one is on its way, it waits for
 *  that and sends no second. */
export async function sends(state: State, held: Held, step: string): Promise<boolean> {
  for (;;) {
    // What goes out next was written from what the AI was given, so none does once it may not have that any more.
    const entered = await enters(state, held, step, true);
    if (entered === null) return false;
    const { ctx, run } = entered;
    const rows = new Map(rowsOf(state, run).map((row) => [row.id, row]));
    const next = allWordsOf(state, run, run.work.answer, "sent").find(
      ({ id }) => (rows.get(id)?.state ?? "sending") === "sending",
    );
    if (next === undefined) return true;
    const went = await alone(state, nameOf(run, next.id), () =>
      sendsOne(state, entered, held, step, next, rows.get(next.id) ?? null),
    );
    // Its product is told of once nobody waits for this one.
    if (run.step !== null) await carryOn(state, run.n, ctx);
    if (went === "halts") return false;
    if (went === "spent") return true;
  }
}
/** Sends one proposal, or finds one that a stop left. `spent` where the bound lets no more go out. */
async function sendsOne(
  state: State,
  { ctx, run }: { readonly ctx: CallContext; readonly run: AtWork },
  held: Held,
  step: string,
  { id, value }: { readonly id: string; readonly value: Words["sent"] },
  left: Row | null,
): Promise<"went" | "halts" | "spent"> {
  const { answer } = run.work;
  const tool = toolNamed(toolsOf(state, run), value.tool);
  if (tool === null || !proposes(tool)) throw new TypeError("assistant: a proposal of a tool the run has not");
  const row = left ?? { id, answer, state: "sending" };
  if (left !== null) {
    // A stop came between its sending and its answer. Only where its owner has none of it, or makes no second of the
    // same, it goes again.
    const found = await looksFor(state, run, { bearer: held.bearer, caller: ctx.caller }, value);
    if (found !== "none" && found !== "unlisted") {
      const settled = state.transact(ctx, (tx): Outcome<true, "gone"> => {
        // One of a run that is over by now is looked for as its end is told.
        if (found === "unasked" && stillAt(state, held, step) === null) return refuse("gone");
        comesTo(state, tx, run, row, found === "unasked" ? "not_known" : found.as);
        return accept(true);
      });
      return settled.ok ? "went" : "halts";
    }
  }
  const goes = state.transact(ctx, (tx): Outcome<boolean, "gone"> => {
    const now = stillAt(state, held, step);
    if (now === null) return refuse("gone");
    if (left !== null) return accept(true);
    if (leftOf(state, now).proposals <= 0) {
      const short = { bound: "proposals", at: "send", answer };
      runIn(tx, sql`UPDATE ${WORK} SET short = coalesce(short, ${written(short)}) WHERE n = ${run.n}`);
      return accept(false);
    }
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (n, answer, id, project, op, state, at) VALUES (${run.n}, ${answer}, ${id}, ${run.project}, ${value.tool}, 'sending', ${state.instant()})`,
    );
    rest(tx, run, answer, { role: "names", id }, tool.proposes.names(value.takes), state.instant());
    spend(tx, run, answer, "proposals", 1);
    return accept(true);
  });
  if (!goes.ok) return "halts";
  if (!goes.value) return "spent";
  await goesOut(state, ctx, held, run, tool, row, value.takes, left !== null);
  return "went";
}
async function goesOut(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  tool: Proposing,
  row: Row,
  takes: JsonValue,
  isAgain: boolean,
): Promise<void> {
  const answered = await state.given.door({ op: nameOfOp(tool.op), args: takes, credential: held.bearer });
  const as = answered.ok ? tool.proposes.made(answered.value, takes) : null;
  // Of one that goes again nobody can say whether its holder had it from a member or from its first sending.
  const came: CameTo = !answered.ok ? { refused: answered.code } : as === null && isAgain ? "not_known" : as;
  // What went out is written whatever became of the run meanwhile.
  state.transact(ctx, (tx) => {
    comesTo(state, tx, run, row, came);
    if (!answered.ok) holdsBack(state, tx, run, row.answer, 1);
    return accept(true);
  });
}
/** Closes the check of a pass as its proposals begin to go out. */
export const settles = (state: State, ctx: CallContext, run: AtWork): void =>
  void state.transact(ctx, (tx) => accept(settlesCheck(state, tx, run, run.work.answer)));
