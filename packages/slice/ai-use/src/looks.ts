// The looks at use: the caller's own page, and what was used, by whom and for what.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { barred, benchOf, decide, ready, type Work } from "./choose.ts";
import { type Days, daysApart, daysFor } from "./days.ts";
import { budgetsOf } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { isSession, notPlaced, sameOwner, TEAM } from "./owners.ts";
import type { Running } from "./running.ts";
import { byName } from "./shapes.ts";
import type { UseState } from "./state.ts";
import { AI_CALL } from "./tables.ts";
import { totalsOf } from "./totals.ts";
import { ASKED_PARTS, LOOK } from "./words.ts";

/** The most days of use in one look. */
const SPAN_MAX = 400;

// canon:62q7rj — Your AI
export async function myAi(state: UseState, ctx: CallContext, { project }: { readonly project: ProjectId | null }) {
  const no = await notPlaced(state, ctx, project);
  if (no !== null) return refuse(no);
  const member = ctx.caller;
  const waited = await ready(state, ctx, { project, member });
  const mine = await state.accounts.ofMember(ctx);
  const bench = benchOf(state, waited.days);
  const { catalog } = bench;
  const workOf = (part: (typeof ASKED_PARTS)[number]): Work => {
    // An act of its own, so no step before it is taken for the payer so far.
    const act = state.draw("look");
    const room = { tokens: 1, calls: 1 };
    return { member, answers: member, act, part, use: part, project, unattended: false, room, reads: 0 };
  };
  const serving = byName(ASKED_PARTS, (part): C.ServedBy => {
    const work = workOf(part);
    const decided = barred(state, ctx, work, waited) ?? decide(bench, work, { agreed: [], instead: null });
    return decided.ok
      ? { served: true, account: decided.pay.line, ai: decided.view.ai }
      : { served: false, code: decided.code };
  });
  // Which accounts may pay, and in what order, is the same for every part.
  const paying = state.accounts.mayPay(workOf("ask"));
  const { prefers, ranking, order, accounts, removed, canAdd, suggestions, told } = mine;
  return accept({
    serving,
    prefers,
    paying: paying.map(({ line }) => line),
    ranking,
    // canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
    budgets: paying
      .filter(({ line }) => !sameOwner(line.owner, { kind: "member", member }))
      .flatMap((pay) => budgetsOf(state, pay, bench.days, member)),
    order,
    accounts,
    removed,
    canAdd,
    checks: catalog.checksFor(project, member),
    suggestions,
    told,
    keptAway: catalog.keptAway(TEAM),
  });
}

// ---- what was used ----

/** The longest stretch in which every instant is of one local day, whatever the zone: offsets are whole quarters of an
 *  hour. */
const QUARTER = 15 * 60_000;

// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:m8v6tg — A refusal never names a project the caller cannot see
export async function aiLooksCost(
  state: UseState,
  ctx: CallContext,
  { account, month: asked }: { readonly account: Accounts.AiAccountId; readonly month: C.Month | null },
): Promise<Outcome<C.LooksCost, Accounts.AccountCode>> {
  const days = await daysFor(state, ctx);
  const may = await state.accounts.maySet(ctx, account, true);
  if (!may.ok) return may;
  const month = asked ?? (days.of(state.nowMs()).slice(0, 7) as C.Month);
  const { begins, ends } = days.month(month);
  const rows = state.rows(
    sql`SELECT cost, currency, COUNT(*) AS calls, SUM(tokens) AS tokens, SUM(tokens IS NULL) AS untold FROM ${AI_CALL}
      WHERE account = ${account} AND use = ${LOOK} AND ms >= ${begins} AND ms < ${ends} GROUP BY cost, currency ORDER BY currency, cost`,
  );
  const [sum] = totalsOf(rows, () => "");
  if (sum === undefined) return accept({ month, money: [], tokens: null, whole: true });
  // How many calls there were is told in no form: a call is nearly a document.
  const { money, tokens, callsWithoutMoney, callsWithoutTokens } = sum.totals;
  return accept(
    callsWithoutMoney === 0
      ? { month, money, tokens: null, whole: true }
      : { month, money, tokens, whole: callsWithoutTokens === 0 },
  );
}

// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export async function aiUse(
  state: UseState,
  ctx: CallContext,
  args: {
    readonly of: { readonly kind: "mine" } | { readonly kind: "account"; readonly account: Accounts.AiAccountId };
    readonly from: Catalog.Day;
    readonly to: Catalog.Day;
  },
): Promise<Outcome<readonly C.UseLine[], Accounts.AccountCode | C.SpanMalformed>> {
  const { of, from, to } = args;
  const days = await daysFor(state, ctx);
  let account: string | null = null;
  if (of.kind === "account") {
    const may = await state.accounts.maySet(ctx, of.account, true);
    if (!may.ok) return may;
    ({ account } = of);
  } else if (!isSession(ctx)) return refuse("not_a_session");
  if (from > to || daysApart(from, to) > SPAN_MAX) return refuse("span_malformed");
  return accept(linesOf(state, days, account, account === null ? ctx.caller : null, from, to));
}

function linesOf(
  state: Running,
  days: Days,
  account: string | null,
  member: Actor | null,
  from: Catalog.Day,
  to: Catalog.Day,
): readonly C.UseLine[] {
  const { begins, ends } = days.between(from, to);
  // An account's leaves out the looks through limited documents, by which its owners would learn that such a document was
  // read, how often and on which day (`aiLooksCost` is theirs); a member's own has those made for them, by their name.
  // A number is bound as a real one, by which the division would
  // not be whole.
  const rows =
    account !== null
      ? state.rows(
          sql`SELECT ms / CAST(${QUARTER} AS INTEGER) AS quarter, account, member, use, ai, cost, currency, COUNT(*) AS calls, SUM(tokens) AS tokens, SUM(tokens IS NULL) AS untold FROM ${AI_CALL}
            WHERE account = ${account} AND use <> ${LOOK} AND ms >= ${begins} AND ms < ${ends} GROUP BY quarter, account, member, use, ai, cost, currency ORDER BY quarter, account, member, use, ai`,
        )
      : state.rows(
          sql`SELECT ms / CAST(${QUARTER} AS INTEGER) AS quarter, account, ${member} AS member, use, ai, cost, currency, COUNT(*) AS calls, SUM(tokens) AS tokens, SUM(tokens IS NULL) AS untold FROM ${AI_CALL}
            WHERE (member = ${member} OR whose = ${member}) AND ms >= ${begins} AND ms < ${ends} GROUP BY quarter, account, use, ai, cost, currency ORDER BY quarter, account, use, ai`,
        );
  const placed = new Map<number, Catalog.Day>();
  const dayOf = (row: Row): Catalog.Day => {
    const quarter = Number(row.quarter);
    const day = placed.get(quarter) ?? days.of(quarter * QUARTER);
    placed.set(quarter, day);
    return day;
  };
  return totalsOf(rows, (row) => JSON.stringify([dayOf(row), row.account, row.member, row.use, row.ai])).map(
    ({ row, totals }) => ({
      day: dayOf(row),
      account: row.account as Accounts.AiAccountId,
      member: (row.member ?? null) as Actor | null,
      use: row.use as Accounts.AiUse,
      ai: row.ai as Catalog.AiId,
      totals,
    }),
  );
}
