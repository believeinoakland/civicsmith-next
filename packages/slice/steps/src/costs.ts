// What steps cost, the team's own figures; and what the owners of projects that share a costed step are told of it.
import { addDecimals, compareDecimals, type Decimal, decimalText, parseDecimal } from "@civicsmith/found-calc";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { projectsDrawing } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ActRefused, act, actRemoving } from "./acting.ts";
import { drawn } from "./ids.ts";
import { DAY_MS, STEP_TEXT_MAX, STEPS_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { orderAfter } from "./positions.ts";
import { shownOf } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { actRefused, isSession, runIn, type StepsState } from "./state.ts";
import { type Step, stepHeld, takenIn, written } from "./step.ts";
import { COST, MESSAGE, MESSAGE_WORDS, REFERENCE, STEP, TELLING } from "./tables.ts";
import { idOf, json, limitOf, lineOf, plain, textOf, textOrNull } from "./values.ts";
import { asMember, keepAct, newAct } from "./write.ts";

function decimal(text: string): Decimal {
  const read = parseDecimal(text);
  if (read === null) throw new TypeError("steps: a cost is held that is no decimal");
  return read;
}
const ZERO = decimal("0");

/** The costs on a step, in the order they were recorded. */
// canon:np08vw — A step's cost is the team's working figure, never a money fact, and AI use is not counted in it
export const costsOf = (state: StepsState, step: string): readonly C.StepCost[] =>
  state.rows(sql`SELECT * FROM ${COST} WHERE step = ${step} ORDER BY n`).map((row) => ({
    cost: String(row.cost) as C.StepActId,
    amount: String(row.amount),
    currency: String(row.currency),
    what: written(state, String(row.cost) as C.StepActId),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
  }));

/** Costs added up exactly, one sum for each currency, in order of its code. */
export function totalsOf(costs: readonly Pick<C.StepCost, "amount" | "currency">[]): C.CostTotals {
  const sums = new Map<string, Decimal>();
  for (const { amount, currency } of costs)
    sums.set(currency, addDecimals(sums.get(currency) ?? ZERO, decimal(amount)));
  return [...sums]
    .sort(([one], [other]) => (one < other ? -1 : 1))
    .map(([currency, sum]) => ({ currency, amount: decimalText(sum) }));
}

/** An amount as it is kept: an exact decimal above zero, of at most 40 characters. */
function amountOf(text: string): string | null {
  const read = text.length > 40 ? null : parseDecimal(text);
  return read === null || compareDecimals(read, ZERO) <= 0 ? null : decimalText(read);
}

export async function addRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly amount: string; readonly currency: string; readonly what: string },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.CostMalformed | C.TextMalformed> {
  const done = await act(state, ctx, args.step, (tx, step) => {
    const { currency } = args;
    const amount = amountOf(args.amount);
    if (amount === null || !/^[A-Z]{3}$/.test(currency)) return refuse("cost_malformed");
    const what = lineOf(args.what, STEP_TEXT_MAX.what);
    if (what === null) return refuse("text_malformed");
    const cost = newAct(state);
    runIn(
      tx,
      sql`INSERT INTO ${COST} (cost, step, bundle, amount, currency, by_actor, at) VALUES (${cost}, ${step.id}, ${step.bundle}, ${amount}, ${currency}, ${ctx.caller}, ${state.instant()})`,
    );
    runIn(
      tx,
      sql`UPDATE ${STEP} SET costed = 1, cost_due = coalesce(cost_due, ${state.now()}) WHERE step = ${step.id}`,
    );
    const said = { cost, amount, currency };
    keepAct(state, tx, step, { did: "cost_added", doing: asMember(ctx), act: cost, wrote: what, said });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}

export async function removeRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly cost: string },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.CostUnknown> {
  const done = await actRemoving(state, ctx, args.step, (tx, step) => {
    const { cost } = args;
    const [row] = runIn(tx, sql`SELECT * FROM ${COST} WHERE step = ${step.id} AND cost = ${cost}`);
    if (row === undefined) return refuse("cost_unknown");
    runIn(tx, sql`DELETE FROM ${COST} WHERE cost = ${cost}`);
    const said = { cost, amount: String(row.amount), currency: String(row.currency) };
    keepAct(state, tx, step, { did: "cost_removed", doing: asMember(ctx), said });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}

// ---- who shares a step ----

/** Every project that shares a step, hidden ones included, with since when it has: each drawing on one of its questions,
 *  since both it and the step came to the question, and the one it was taken in, which always did. A step of a project's
 *  own is shared with none. */
type Sharers = ReadonlyMap<string, number>;
function sharersOf(state: StepsState, step: Step): Sharers {
  const sharers = new Map<string, number>();
  if (step.place === "project") return sharers;
  for (const row of state.rows(sql`SELECT question, at FROM ${REFERENCE} WHERE step = ${step.id}`))
    for (const { project, since } of projectsDrawing(state.given.inquiries, idOf(row.question))) {
      const both = Math.max(Date.parse(since), Date.parse(String(row.at)));
      sharers.set(project, Math.min(both, sharers.get(project) ?? both));
    }
  const taken = takenIn(state, step.id);
  return taken === null ? sharers : sharers.set(taken, 0);
}

/** Whether a project can be found by anybody, and could at every moment since an instant. One that is no more is
 *  taken for hidden. */
// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
// canon:yw3b6b — A hidden project answers as an id that names nothing
function isOpenSince(state: StepsState, project: string, since: string | null): boolean {
  const found = state.given.hidden(project as Id<string>);
  if (found === null || found.hidden) return false;
  return since === null || found.lastHidden === null || Date.parse(found.lastHidden) <= Date.parse(since);
}

/** Whether what was told to projects, or written to them, stands: each has shared the step since, without a break, and
 *  none was hidden. */
const stillShared = (state: StepsState, sharers: Sharers, projects: readonly string[], at: string): boolean =>
  projects.every(
    (project) =>
      (sharers.get(project) ?? Number.POSITIVE_INFINITY) <= Date.parse(at) && isOpenSince(state, project, at),
  );

/** What was last told of a step's cost, while it stands. */
function toldOf(state: StepsState, step: Step): Row | null {
  const row = state.row(sql`SELECT * FROM ${TELLING} WHERE step = ${step.id} ORDER BY n DESC LIMIT 1`);
  if (row === null || Number(row.ended) === 1) return null;
  return stillShared(state, sharersOf(state, step), json(row.projects), String(row.at)) ? row : null;
}

/** Works out whom to tell what a step costs, and keeps it where it is not what was told last; and, where it may, clears
 *  what was told or written before and stands no longer. */
// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
export function shareCost(state: StepsState, ctx: CallContext, id: string, mayClear: boolean): void {
  state.write(ctx, (tx) => {
    const step = stepHeld(state, id);
    if (step === null) return;
    const costs = costsOf(state, id);
    const told = costs.length === 0 ? null : toldOf(state, step);
    // What stands no longer never comes back: a project that shares again is told anew.
    if (told === null) runIn(tx, sql`UPDATE ${TELLING} SET ended = 1 WHERE step = ${id}`);
    const projects = [...sharersOf(state, step).keys()].sort();
    if (costs.length > 0 && projects.length > 1 && projects.every((one) => isOpenSince(state, one, null))) {
      const [totals, named] = [canonicalJson(plain(totalsOf(costs))), canonicalJson(projects)];
      if (told === null || told.totals !== totals || told.projects !== named)
        runIn(
          tx,
          sql`INSERT INTO ${TELLING} (telling, step, totals, projects, at, ended) VALUES (${drawn(state.given.randomness, "told")}, ${id}, ${totals}, ${named}, ${state.instant()}, 0)`,
        );
    }
    if (mayClear) clearUntold(state, tx, step);
    const left = [TELLING, MESSAGE].some(
      (table) => state.row(sql`SELECT 1 AS held FROM ${table} WHERE step = ${id}`) !== null,
    );
    const due = costs.length > 0 || left ? state.now() + DAY_MS : null;
    runIn(tx, sql`UPDATE ${STEP} SET cost_due = ${due} WHERE step = ${id}`);
  });
}

/** Clears every telling of a step but the one that stands, and every message that nobody can read again: all of them
 *  while nothing is told. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function clearUntold(state: StepsState, tx: Transaction, step: Step): void {
  const stands = toldOf(state, step);
  const kept = stands === null ? null : String(stands.telling);
  runIn(tx, sql`DELETE FROM ${TELLING} WHERE step = ${step.id} AND telling IS NOT ${kept}`);
  const sharers = sharersOf(state, step);
  for (const row of state.rows(sql`SELECT * FROM ${MESSAGE} WHERE step = ${step.id}`)) {
    if (stands !== null && stillShared(state, sharers, json(row.projects), String(row.at))) continue;
    for (const table of [MESSAGE_WORDS, MESSAGE])
      runIn(tx, sql`DELETE FROM ${table} WHERE message = ${textOrNull(row.message)}`);
  }
}

// ---- what an owner is told ----

const owns = ({ state, ctx }: Eyes, projects: readonly string[]): readonly Id<string>[] =>
  isSession(ctx)
    ? projects.map(idOf).filter((project) => state.given.owners(project)?.active.includes(ctx.caller) === true)
    : [];

/** What one owner is told of a step's cost now, with the projects of theirs it is told for; `null` where nothing is. */
export type Told = {
  readonly row: Row;
  readonly step: Step;
  readonly mine: readonly Id<string>[];
  readonly messages: readonly Row[];
};
export function toldTo(eyes: Eyes, id: string): Told | null {
  const { state } = eyes;
  const step = eyes.step(id);
  const row = step === null ? null : toldOf(state, step);
  if (step === null || row === null) return null;
  const mine = owns(eyes, json(row.projects));
  if (mine.length === 0) return null;
  const sharers = sharersOf(state, step);
  // A message was passed to the owners of the projects told when it was written, and goes with any one of them.
  const messages = state.rows(sql`SELECT * FROM ${MESSAGE} WHERE step = ${id} ORDER BY n`).filter((one) => {
    const projects = json<readonly string[]>(one.projects);
    return stillShared(state, sharers, projects, String(one.at)) && owns(eyes, projects).length > 0;
  });
  return { row, step, mine, messages };
}

const messageWritten = (state: StepsState, message: string): C.Written => ({
  act: message as C.StepActId,
  words: textOrNull(state.row(sql`SELECT words FROM ${MESSAGE_WORDS} WHERE message = ${message}`)?.words),
});

const sharedShown = (state: StepsState, { row, step, messages }: Told): C.SharedCost => ({
  step: step.id,
  totals: json(row.totals),
  projects: json(row.projects),
  told: String(row.at) as Instant,
  messages: messages.map((one) => ({
    by: String(one.by_actor) as Actor,
    at: String(one.at) as Instant,
    text: messageWritten(state, String(one.message)),
  })),
});

/** The tellings that are the last of their steps, and whose step is the one given or any; `up` reads the first told
 *  first. */
export const tellingRows = (state: StepsState, step: string | null, from: number, up: boolean): Iterable<Row> =>
  batches(from, (at) =>
    state.rows(
      up
        ? sql`SELECT * FROM ${TELLING} t WHERE ended = 0 AND n > ${at} AND NOT EXISTS (SELECT 1 FROM ${TELLING} l WHERE l.step = t.step AND l.n > t.n) ORDER BY n LIMIT 100`
        : sql`SELECT * FROM ${TELLING} t WHERE ended = 0 AND n < ${at} AND (${step} IS NULL OR step = ${step}) AND NOT EXISTS (SELECT 1 FROM ${TELLING} l WHERE l.step = t.step AND l.n > t.n) ORDER BY n DESC LIMIT 100`,
    ),
  );

// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
// canon:m3nb22 — A count is a disclosure
export async function sharedRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string | null; readonly after: string | null; readonly limit: number },
): Answer<C.StepsPage<C.SharedCost>, "not_a_session" | C.PositionMalformed> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const list = ["shared", args.step];
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const page = await pageOf(
    state,
    list,
    tellingRows(state, args.step, from.value, false),
    limitOf(args.limit, STEPS_PAGE_MAX),
    (row) => {
      const told = toldTo(eyes, String(row.step));
      return told === null ? null : sharedShown(state, told);
    },
  );
  return accept(page);
}

export async function writeRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly text: string },
): Answer<{ readonly written: C.StepActId }, "not_a_session" | "capability_missing" | C.CostUntold | C.TextMalformed> {
  return state.transact(ctx, (tx: Transaction) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const told = toldTo(new Eyes(state, ctx), args.step);
    if (told === null) return refuse("cost_untold");
    const words = textOf(args.text, STEP_TEXT_MAX.message);
    if (words === null) return refuse("text_malformed");
    const message = newAct(state);
    runIn(
      tx,
      sql`INSERT INTO ${MESSAGE} (message, step, projects, by_actor, at) VALUES (${message}, ${told.step.id}, ${String(told.row.projects)}, ${ctx.caller}, ${state.instant()})`,
    );
    runIn(tx, sql`INSERT INTO ${MESSAGE_WORDS} (message, step, words) VALUES (${message}, ${told.step.id}, ${words})`);
    return accept({ written: message });
  });
}
