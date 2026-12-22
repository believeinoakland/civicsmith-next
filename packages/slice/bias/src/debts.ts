// Bias debt: what finished work owes once the lens it was made under is no longer the one in force. The consumer reads
// every source of work, compares each finished piece, and raises, restates or settles; a read compares again for
// itself, so it never tells work not yet compared as owing nothing.
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  Bias,
  BiasDebt,
  DebtFeedPosition,
  DebtNotYours,
  DebtRestated,
  DebtSettled,
  DebtStanding,
  DebtStands,
  DebtUnknown,
  LensDifference,
  LensStamp,
  LensStatement,
  LensUnreadable,
  NotAMember,
  ReasonMissing,
  ReasonOver,
  RemadeElsewhere,
  RemadeUnknown,
  RemakeOutcome,
  RemakesItself,
  Settlement,
  WorkProduct,
  WorkProductKind,
  WorkProductRef,
  WorkProductSource,
  WorkProductUnknown,
} from "../contract.ts";
import { RESOLUTION_REASON_MAX } from "./declare.ts";
import { type Core, coreOf, inputsOf, markOf, stampOf, statementsUnder } from "./lens.ts";
import { ranks } from "./order.ts";
import { accept, must, refuse } from "./outcome.ts";
import { numberAt, positionAt } from "./positions.ts";
import { reasonOf } from "./powers.ts";
import { isLimit, json, plain, projectOf, refKey, text, textOrNull } from "./shapes.ts";
import { BiasState, isMember, runIn } from "./state.ts";
import { ADOPTION, CURSOR, DEBT, PASS, REMAKE, SETTLEMENT, WAITING } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How much finished work one firing reads from the sources, and how much of it one firing compares. */
const READ_BATCH = 500;
const COMPARE_BATCH = 100;
/** How long work may wait before it goes ahead of what serves more: the pass runs when there is work, so its cadence is
 *  the longest a piece should wait behind others. */
const CADENCE_MS = 3_600_000;
/** How many settlements a debt is answered with. */
const SETTLEMENTS_SHOWN = 50;
const PAGE_MAX = 200;
const RAISED_FEED = "raised";
const RAISED_LIST = "debts";

// ---- a debt as read ----

/** A work product the call sees, with its source; `null` where none is held, its kind is nobody's, or it is not the
 *  call's to see. */
// canon:bws1me — A debt a viewer may not see answers as absent
function seenProduct(
  state: BiasState,
  ctx: CallContext,
  ref: { readonly kind: string; readonly id: string },
): { readonly product: WorkProduct; readonly source: WorkProductSource } | null {
  const source = state.products.get(ref.kind);
  const product = source?.read(ref.id) ?? null;
  return source === undefined || product === null || !source.sees(ctx, product.id) ? null : { product, source };
}

const debtRow = (state: BiasState, kind: string, id: string): Row | null =>
  state.row(sql`SELECT * FROM ${DEBT} WHERE kind = ${kind} AND id = ${id}`);

/** The statements the second lens adds, those it no longer has, and those it has in other words. */
function differenceOf(then: readonly LensStatement[], now: readonly LensStatement[]): LensDifference {
  const said = (one: LensStatement) =>
    canonicalJson(plain([one.kind, one.effect, one.subject, one.text, one.justification, one.locked]));
  const refOf = (one: LensStatement) => ({ set: one.set, statement: one.id });
  const before = new Map(then.map((one) => [refKey(refOf(one)), one]));
  const after = new Set(now.map((one) => refKey(refOf(one))));
  const known = now.filter((one) => before.has(refKey(refOf(one))));
  return {
    added: now.filter((one) => !before.has(refKey(refOf(one)))).map(refOf),
    removed: then.filter((one) => !after.has(refKey(refOf(one)))).map(refOf),
    changed: known.filter((one) => said(one) !== said(before.get(refKey(refOf(one))) as LensStatement)).map(refOf),
  };
}

function settlementOf(state: BiasState, ctx: CallContext, row: Row): Settlement {
  const kind = text(row.kind) as WorkProductKind;
  const base = {
    at: text(row.made_at) as Instant,
    then: json<LensStamp>(row.then_lens),
    now: json<LensStamp>(row.now_lens),
  };
  if (row.settled === "resolved")
    return { ...base, settled: "resolved", by: text(row.author) as Actor, reason: text(row.reason) };
  if (row.settled === "lens_returned") return { ...base, settled: "lens_returned" };
  const id = text(row.by_id);
  const seen = state.products.get(kind)?.sees(ctx, id) === true;
  return { ...base, settled: "rerun", by: seen ? { kind, id } : null };
}

/** Whom a debt goes to: the work's member and its project's owners, each only while active. Its source names the
 *  member only while they may see the work, and an owner sees their project's. */
// canon:e25vqf — A debt goes to the work product's member and its project's owners
function goesTo(state: BiasState, product: WorkProduct): readonly Actor[] {
  const owners = product.project === null ? [] : (state.projects(product.project)?.owners ?? []);
  const all = product.member === null ? owners : [product.member, ...owners];
  return [...new Set(all)].filter((one) => state.active(one));
}

/** The lens now in force for a piece of work, whoever asks: that of the project it was made for. */
const nowFor = (state: BiasState, product: WorkProduct): Core => coreOf(state, product.project);

function debtFrom(
  state: BiasState,
  ctx: CallContext,
  product: WorkProduct,
  row: Row,
  core: Core = nowFor(state, product),
): BiasDebt {
  const [kind, id] = [text(row.kind), text(row.id)];
  const then = json<LensStamp>(row.made_under);
  const before = statementsUnder(state, then);
  const after = core.inForce === true ? core.statements : core.inForce === false ? [] : null;
  return {
    product: { kind: kind as WorkProductKind, id },
    project: product.project,
    then,
    now: stampOf(product.project, core),
    difference: before === null || after === null ? null : differenceOf(before, after),
    raisedAt: text(row.raised_at) as Instant,
    to: goesTo(state, product),
    open: Number(row.open) === 1,
    settlements: state
      .rows(
        sql`SELECT * FROM ${SETTLEMENT} WHERE kind = ${kind} AND id = ${id} ORDER BY n DESC LIMIT ${SETTLEMENTS_SHOWN}`,
      )
      .map((one) => settlementOf(state, ctx, one)),
  };
}

/** How work stands against the lens now in force. */
// canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
function standsOf(product: WorkProduct, core: Core, row: Row | null): DebtStands {
  if (!product.finished) return "unfinished";
  const then = markOf(product.lens);
  const now = markOf(stampOf(product.project, core));
  if (then === null || now === null) return "undetermined";
  if (row === null) return then === now ? "none" : "not_compared";
  if (Number(row.open) === 0 && then === now) return "settled";
  if (text(row.now_mark) !== now) return "not_compared";
  return Number(row.open) === 1 ? "open" : "settled";
}

function standing(state: BiasState, ctx: CallContext, ref: { readonly kind: string; readonly id: string }) {
  const found = seenProduct(state, ctx, ref);
  if (found === null) return null;
  const { product } = found;
  const core = nowFor(state, product);
  const row = debtRow(state, ref.kind, ref.id);
  return {
    stands: standsOf(product, core, row),
    debt: row === null ? null : debtFrom(state, ctx, product, row, core),
  };
}

export const debtOf = (bias: Bias, ctx: CallContext, product: WorkProductRef): DebtStanding | null =>
  standing(BiasState.serving(bias), ctx, product);

// canon:5tpk7x — Bias debt is tracked per work product and shown wherever the work is consulted
export async function readDebtRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly kind: string; readonly id: string },
): Answer<DebtStanding, ArgumentsMalformed | WorkProductUnknown> {
  const read = standing(state, ctx, args);
  return read === null ? refuse("work_product_unknown") : accept(read);
}

// canon:hwvywx — Every settlement is appended, never rewritten
export async function settlementsRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly kind: string; readonly id: string; readonly after: string | null; readonly limit: number },
): Answer<Page<Settlement>, ArgumentsMalformed | WorkProductUnknown | "position_malformed"> {
  if (!isLimit(args.limit, PAGE_MAX)) return refuse("arguments_malformed");
  if (seenProduct(state, ctx, args) === null) return refuse("work_product_unknown");
  if (args.after !== null && !/^[1-9]\d{0,14}$/.test(args.after)) return refuse("position_malformed");
  const before = args.after === null ? Number.MAX_SAFE_INTEGER : Number(args.after);
  const rows = state.rows(
    sql`SELECT * FROM ${SETTLEMENT} WHERE kind = ${args.kind} AND id = ${args.id} AND n < ${before} ORDER BY n DESC LIMIT ${args.limit + 1}`,
  );
  const page = rows.slice(0, args.limit);
  return accept({
    items: page.map((row) => settlementOf(state, ctx, row)),
    next: rows.length > page.length ? text(page.at(-1)?.n) : null,
  });
}

/** The rows of a read given a page at a time, each page's read from the row before it (`null` for the first), so that
 *  no more are read than are asked for. */
function* paged(pageAfter: (last: Row | null, limit: number) => readonly Row[], limit: number): Generator<Row> {
  let last: Row | null = null;
  for (;;) {
    const page: readonly Row[] = pageAfter(last, limit);
    yield* page;
    last = page.at(-1) ?? null;
    if (last === null || page.length < limit) return;
  }
}

/** The debts of the rows given that the call sees, at most one more than the limit, each with its row. */
function seenDebts(state: BiasState, ctx: CallContext, rows: Iterable<Row>, most: number) {
  const out: { readonly row: Row; readonly debt: BiasDebt }[] = [];
  const lenses = new Map<string | null, Core>();
  for (const row of rows) {
    const found = seenProduct(state, ctx, { kind: text(row.kind), id: text(row.id) });
    if (found === null) continue;
    const { product } = found;
    const core = lenses.get(product.project) ?? nowFor(state, product);
    lenses.set(product.project, core);
    out.push({ row, debt: debtFrom(state, ctx, product, row, core) });
    if (out.length > most) break;
  }
  return out;
}

// canon:0p3yrm — Tracking is continuous; settlement can be batched
export async function debtsRun(
  state: BiasState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly open: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<Page<BiasDebt>, ArgumentsMalformed | "position_malformed"> {
  if (!isLimit(args.limit, PAGE_MAX)) return refuse("arguments_malformed");
  const before = args.after === null ? Number.MAX_SAFE_INTEGER : numberAt(state, RAISED_LIST, args.after);
  if (before === null) return refuse("position_malformed");
  const { project, limit } = args;
  const open = args.open ? 1 : 0;
  const rows = paged((last, most) => {
    const n = last === null ? before : Number(last.raised_n);
    return state.rows(
      project === null
        ? sql`SELECT * FROM ${DEBT} WHERE open = ${open} AND raised_n < ${n} ORDER BY raised_n DESC LIMIT ${most}`
        : sql`SELECT * FROM ${DEBT} WHERE project = ${project} AND open = ${open} AND raised_n < ${n} ORDER BY raised_n DESC LIMIT ${most}`,
    );
  }, limit + 1);
  const seen = seenDebts(state, ctx, rows, limit);
  const page = seen.slice(0, limit);
  const end = page.at(-1);
  return accept({
    items: page.map((one) => one.debt),
    next:
      seen.length > page.length && end !== undefined ? positionAt(state, RAISED_LIST, Number(end.row.raised_n)) : null,
  });
}

export function debtsRaised(
  bias: Bias,
  ctx: CallContext,
  after: DebtFeedPosition | null,
  limit: number,
): { readonly debts: readonly BiasDebt[]; readonly next: DebtFeedPosition | null } {
  const state = BiasState.serving(bias);
  // A position no longer known, as after a purge, is read as the start: no open debt is passed over.
  const from = after === null ? 0 : (numberAt(state, RAISED_FEED, after) ?? 0);
  const most = Math.max(0, Math.floor(limit));
  const rows = paged(
    (last, limit) =>
      state.rows(
        sql`SELECT * FROM ${DEBT} WHERE open = 1 AND feed_n > ${last === null ? from : Number(last.feed_n)} ORDER BY feed_n LIMIT ${limit}`,
      ),
    Math.min(most, PAGE_MAX) + 1,
  );
  const page = seenDebts(state, ctx, rows, most).slice(0, most);
  const end = page.at(-1);
  return {
    debts: page.map((one) => one.debt),
    next: end === undefined ? after : (positionAt(state, RAISED_FEED, Number(end.row.feed_n)) as DebtFeedPosition),
  };
}

// ---- settling ----

/** What a settlement records beyond the lenses: that the lens came back, what re-made the work, or who judged and
 *  why. */
type Settling =
  | { readonly settled: "lens_returned" }
  | { readonly settled: "rerun"; readonly by_id: string }
  | { readonly settled: "resolved"; readonly author: Actor; readonly reason: string };

/** The one writer of a settlement: its row and the debt's state are written of the same facts. */
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
function settle(
  state: BiasState,
  tx: Transaction,
  ref: { readonly kind: string; readonly id: string },
  then: LensStamp,
  now: LensStamp,
  settling: Settling,
): void {
  const { kind, id } = ref;
  const [row] = runIn(tx, sql`SELECT count(*) AS n FROM ${SETTLEMENT} WHERE kind = ${kind} AND id = ${id}`);
  must(
    append(tx, SETTLEMENT, {
      kind,
      id,
      n: Number(row?.n) + 1,
      made_at: state.now(),
      then_lens: canonicalJson(plain(then)),
      now_lens: canonicalJson(plain(now)),
      then_mark: markOf(then),
      now_mark: markOf(now),
      author: null,
      reason: null,
      by_id: null,
      ...settling,
    }),
    "a settlement",
  );
  runIn(tx, sql`UPDATE ${DEBT} SET open = 0, now_mark = ${markOf(now)} WHERE kind = ${kind} AND id = ${id}`);
}

/** Raises a debt, or restates one still open: a debt that opens again after a settlement is raised anew. */
function raise(
  state: BiasState,
  tx: Transaction,
  ref: { readonly kind: string; readonly id: string },
  project: string | null,
  then: LensStamp,
  now: LensStamp,
): void {
  // Each highest number is looked up at the end of an index, open debts and settled apart, whatever the debts held.
  runIn(
    tx,
    sql`INSERT INTO ${DEBT} (kind, id, project, made_under, then_mark, now_mark, raised_at, raised_n, feed_n, open) VALUES (${ref.kind}, ${ref.id}, ${project}, ${canonicalJson(plain(then))}, ${markOf(then)}, ${markOf(now)}, ${state.now()}, 1 + max(coalesce((SELECT max(raised_n) FROM ${DEBT} WHERE open = 0), 0), coalesce((SELECT max(raised_n) FROM ${DEBT} WHERE open = 1), 0)), 1 + max(coalesce((SELECT max(feed_n) FROM ${DEBT} WHERE open = 0), 0), coalesce((SELECT max(feed_n) FROM ${DEBT} WHERE open = 1), 0)), 1) ON CONFLICT (kind, id) DO UPDATE SET now_mark = excluded.now_mark, feed_n = excluded.feed_n, open = 1, raised_at = CASE WHEN open = 1 THEN raised_at ELSE excluded.raised_at END, raised_n = CASE WHEN open = 1 THEN raised_n ELSE excluded.raised_n END`,
  );
}

/** The member's settlement of exactly this difference, if there is one. */
// canon:fq134w — A member is not asked the same question twice
const resolvedBefore = (state: BiasState, kind: string, id: string, then: string, now: string): boolean =>
  state.row(
    sql`SELECT 1 AS one FROM ${SETTLEMENT} WHERE kind = ${kind} AND id = ${id} AND settled = 'resolved' AND then_mark = ${then} AND now_mark = ${now} LIMIT 1`,
  ) !== null;

/** Compares one finished work product with the lens now in force, and writes what follows. Told twice of the same work
 *  under the same lens it changes nothing. */
// canon:thxehm — A sweep over unchanged lenses changes nothing
// canon:gsevcv — When a lens changes, existing work carries bias debt
// canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
function compare(state: BiasState, tx: Transaction, kind: string, product: WorkProduct, now: LensStamp): void {
  const { id, lens: then } = product;
  const ref = { kind, id };
  const before = markOf(then);
  const after = markOf(now);
  if (then === null || before === null) return;
  if (product.remakes !== null)
    runIn(
      tx,
      sql`INSERT INTO ${REMAKE} (kind, id, remade, mark) VALUES (${kind}, ${id}, ${product.remakes}, ${before}) ON CONFLICT (kind, id) DO NOTHING`,
    );
  if (after === null) return;
  const row = debtRow(state, kind, id);
  const open = row !== null && Number(row.open) === 1;
  if (before === after || (row !== null && resolvedBefore(state, kind, id, before, after))) {
    if (open) settle(state, tx, ref, then, now, { settled: "lens_returned" });
    else if (row !== null && text(row.now_mark) !== after)
      runIn(tx, sql`UPDATE ${DEBT} SET now_mark = ${after} WHERE kind = ${kind} AND id = ${id}`);
  } else if (row === null || text(row.now_mark) !== after) raise(state, tx, ref, product.project, then, now);
  dischargeBy(state, tx, kind, id, after, then, now);
  if (product.remakes !== null && before === after) discharge(state, tx, kind, product, now);
}

/** Settles an open debt by finished work that re-made its subject under the lens now in force, if any is known. */
function dischargeBy(
  state: BiasState,
  tx: Transaction,
  kind: string,
  id: string,
  mark: string,
  then: LensStamp,
  now: LensStamp,
): void {
  const row = debtRow(state, kind, id);
  if (row === null || Number(row.open) === 0) return;
  const by = state
    .rows(sql`SELECT id FROM ${REMAKE} WHERE kind = ${kind} AND remade = ${id} AND mark = ${mark} ORDER BY id`)
    .map((one) => text(one.id))
    .find((one) => {
      const again = state.products.get(kind)?.read(one) ?? null;
      return (
        again?.finished === true && sameWork(again, projectOf(row.project), state.products.get(kind)?.read(id)?.over)
      );
    });
  if (by !== undefined) settle(state, tx, { kind, id }, then, now, { settled: "rerun", by_id: by });
}

/** Whether work re-makes what it names: over the same question or project, and for the same project. */
const sameWork = (again: WorkProduct, project: string | null, over: string | undefined): boolean =>
  again.over === over && again.project === project;

/** Settles the open debt of the work a finished product re-made under the lens now in force; answers whether it did. */
function discharge(state: BiasState, tx: Transaction, kind: string, again: WorkProduct, now: LensStamp): boolean {
  const remade = again.remakes;
  const row = remade === null ? null : debtRow(state, kind, remade);
  if (remade === null || row === null || Number(row.open) === 0) return false;
  if (!sameWork(again, projectOf(row.project), state.products.get(kind)?.read(remade)?.over)) return false;
  settle(state, tx, { kind, id: remade }, json<LensStamp>(row.made_under), now, { settled: "rerun", by_id: again.id });
  return true;
}

// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export async function resolveRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly kind: string; readonly id: string; readonly now: string | null; readonly reason: string },
): Answer<
  BiasDebt,
  | ArgumentsMalformed
  | NotAMember
  | DebtUnknown
  | DebtNotYours
  | DebtSettled
  | DebtRestated
  | LensUnreadable
  | ReasonMissing
  | ReasonOver
> {
  if (!isMember(ctx)) return refuse("not_a_member");
  return state.transact(ctx, (tx) => {
    const found = seenProduct(state, ctx, args);
    const row = found === null ? null : debtRow(state, args.kind, args.id);
    if (found === null || row === null) return refuse("debt_unknown");
    const { product } = found;
    const to = goesTo(state, product);
    if (to.length > 0 && !to.includes(ctx.caller) && !ctx.sight.administers) return refuse("debt_not_yours");
    if (Number(row.open) === 0) return refuse("debt_settled");
    const core = nowFor(state, product);
    const now = stampOf(product.project, core);
    const mark = markOf(now);
    const before = markOf(product.lens);
    if (mark === null || before === null) return refuse("lens_unreadable");
    if ((args.now ?? "") !== mark) return refuse("debt_restated");
    // The lens came back, to the one the work was made under or to one resolved already: nobody settles that, and the
    // next pass records it.
    if (mark === before || resolvedBefore(state, args.kind, args.id, before, mark)) return refuse("debt_settled");
    const reason = reasonOf(args.reason, RESOLUTION_REASON_MAX);
    if (!reason.ok) return reason;
    const then = json<LensStamp>(row.made_under);
    settle(state, tx, args, then, now, { settled: "resolved", author: ctx.caller, reason: reason.value });
    return accept(debtFrom(state, ctx, product, debtRow(state, args.kind, args.id) as Row, core));
  });
}

// ---- work re-made ----

// canon:p45szj — The re-run link is the opener's own word, and its refusals are named
export function judgeRemake(
  bias: Bias,
  ctx: CallContext,
  opening: {
    readonly kind: WorkProductKind;
    readonly id: string | null;
    readonly over: Id<string>;
    readonly project: Id<string> | null;
    readonly remakes: string;
  },
): Outcome<true, RemakesItself | RemadeUnknown | RemadeElsewhere> {
  const state = BiasState.serving(bias);
  if (opening.remakes === opening.id) return refuse("remakes_itself");
  const found = seenProduct(state, ctx, { kind: opening.kind, id: opening.remakes });
  if (found === null) return refuse("remade_unknown");
  const { over, project } = found.product;
  return over === opening.over && project === opening.project ? accept(true) : refuse("remade_elsewhere");
}

export function remakeFinished(bias: Bias, ref: WorkProductRef): Outcome<RemakeOutcome, WorkProductUnknown> {
  const state = BiasState.serving(bias);
  const again = state.products.get(ref.kind)?.read(ref.id) ?? null;
  if (again === null) return refuse("work_product_unknown");
  const not = (why: Extract<RemakeOutcome, { discharged: false }>["why"]) =>
    accept<RemakeOutcome>({ discharged: false, why });
  if (again.remakes === null) return not("remade_nothing");
  if (!again.finished) return not("not_finished");
  const remade = again.remakes;
  const row = debtRow(state, ref.kind, remade);
  const now = stampOf(again.project, nowFor(state, again));
  const mark = markOf(again.lens);
  if (mark === null || markOf(now) === null) return not("lens_undetermined");
  if (row === null || Number(row.open) === 0) return not("no_open_debt");
  if (mark !== markOf(now)) return not("other_lens");
  const discharged = state.write(null, (tx) => discharge(state, tx, ref.kind, again, now));
  return discharged ? accept({ discharged: true, remade: { kind: ref.kind, id: remade } }) : not("remade_nothing");
}

// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function workFinished(bias: Bias): Promise<void> {
  await arm(BiasState.serving(bias).scheduler);
}

// ---- the consumer ----

const cursorOf = (state: BiasState, kind: string): string | null =>
  textOrNull(state.row(sql`SELECT read_to FROM ${CURSOR} WHERE kind = ${kind}`)?.read_to);

/** Whether work read from the sources waits to be compared. */
const waits = (state: BiasState): boolean => state.row(sql`SELECT 1 AS one FROM ${WAITING} LIMIT 1`) !== null;

/** Whether a source holds finished work the pass has not read. */
const unread = (state: BiasState): boolean =>
  [...state.products].some(([kind, source]) => source.page(cursorOf(state, kind), 1).products.length > 0);

/** Whether the pass has work: the inputs of a lens moved since its last complete one, or finished work waits. */
function owed(state: BiasState): boolean {
  const pass = state.row(sql`SELECT done FROM ${PASS} WHERE one = 1`);
  // Before the first pass, nothing adopted is nothing moved: an idle instance is not woken for it.
  const moved =
    pass === null ? state.row(sql`SELECT 1 AS one FROM ${ADOPTION} LIMIT 1`) !== null : pass.done !== inputsOf(state);
  if (moved) return true;
  return waits(state) || unread(state);
}

/** The next work to compare, at most a batch: first what has waited longer than a whole cadence, then by what it
 *  serves, as it did when it was read, the longest waiting first within each. Only what is taken is read, so that a
 *  pass costs what its work does, however much waits. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function nextWaiting(state: BiasState, now: number): readonly Row[] {
  const overdue = now - CADENCE_MS;
  const first = state.rows(
    sql`SELECT kind, id FROM ${WAITING} WHERE since_ms < ${overdue} ORDER BY since_ms, n LIMIT ${COMPARE_BATCH}`,
  );
  if (first.length === COMPARE_BATCH) return first;
  const rest = state.rows(
    sql`SELECT kind, id FROM ${WAITING} WHERE since_ms >= ${overdue} ORDER BY serves, since_ms, n LIMIT ${COMPARE_BATCH - first.length}`,
  );
  return [...first, ...rest];
}

/** One firing: it reads finished work from the sources into what waits, then compares a batch of it in the order of
 *  what it serves. Each step's consequences are written before its mark: work leaves what waits in the commit that
 *  compares it, and the pass is marked complete only once nothing waits and nothing is unread. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
function pass(state: BiasState, ctx: CallContext, began: Instant): { readonly endedRows: boolean } {
  state.serve();
  const now = Date.parse(began);
  const inputs = inputsOf(state);
  const held = state.row(sql`SELECT * FROM ${PASS} WHERE one = 1`);
  // A lens moved: every piece of work is compared afresh, from the start of each source.
  if (held === null || held.target !== inputs)
    state.write(ctx, (tx) => {
      runIn(tx, sql`DELETE FROM ${CURSOR}`);
      runIn(
        tx,
        sql`INSERT INTO ${PASS} (one, done, target) VALUES (1, NULL, ${inputs}) ON CONFLICT (one) DO UPDATE SET target = excluded.target`,
      );
    });

  let room = READ_BATCH;
  const rank = ranks(state);
  for (const [kind, source] of state.products) {
    if (room === 0) break;
    const { products, next } = source.page(cursorOf(state, kind), room);
    if (products.length === 0) continue;
    if (next === null) throw new TypeError(`bias: the source of ${kind} answers work and no position to read after`);
    room -= Math.min(room, products.length);
    state.write(ctx, (tx) => {
      for (const { id, over, project } of products)
        runIn(
          tx,
          sql`INSERT INTO ${WAITING} (kind, id, serves, since_ms) VALUES (${kind}, ${id}, ${rank(over, project)}, ${now}) ON CONFLICT (kind, id) DO UPDATE SET serves = excluded.serves`,
        );
      runIn(
        tx,
        sql`INSERT INTO ${CURSOR} (kind, read_to) VALUES (${kind}, ${next}) ON CONFLICT (kind) DO UPDATE SET read_to = excluded.read_to`,
      );
    });
  }

  const lenses = new Map<string | null, LensStamp>();
  for (const row of nextWaiting(state, now)) {
    const [kind, id] = [text(row.kind), text(row.id)];
    const product = state.products.get(kind)?.read(id) ?? null;
    state.write(ctx, (tx) => {
      if (product?.finished === true) {
        const lens = lenses.get(product.project) ?? stampOf(product.project, nowFor(state, product));
        lenses.set(product.project, lens);
        compare(state, tx, kind, product, lens);
      }
      runIn(tx, sql`DELETE FROM ${WAITING} WHERE kind = ${kind} AND id = ${id}`);
    });
  }
  if (!waits(state) && !unread(state))
    state.write(ctx, (tx) => runIn(tx, sql`UPDATE ${PASS} SET done = target WHERE one = 1`));
  return { endedRows: true };
}

/** The consumer `bias-debt`. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function debtConsumer(state: BiasState, phase: number): ConsumerSpec {
  const next = (now: Instant): Instant | null => (owed(state) ? now : null);
  return {
    name: "bias-debt",
    phase: must(parsePhase(phase), "the debt pass' phase"),
    wake: next,
    due: next,
    run: async (ctx, began) => pass(state, ctx, began),
    holdsItself: false,
  };
}
