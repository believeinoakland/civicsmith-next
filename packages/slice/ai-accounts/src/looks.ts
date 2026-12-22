// The looks: a member's own page, an owner's AI, what is kept away, the catalog, the changes, and what was used.
import type { NotASession, PositionCode, ProjectId } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accountToSet, shown } from "./access.ts";
import { type Account, lineOf, openedTo, orderOf, ownersList, removedAccounts } from "./account.ts";
import { chosenNow } from "./acts.ts";
import { catalogNow } from "./catalog.ts";
import { checksFor, checksOf, teamChecks } from "./checks.ts";
import { barred, benchOf, decide, ready, type Work } from "./choose.ts";
import { type Days, daysApart, daysFor } from "./days.ts";
import { allowedAt, reasonsAnywhere, termsFor } from "./offers.ts";
import { accept, refuse } from "./outcome.ts";
import { isSession, maySet, ownersNow, placeIn, sameOwner, TEAM } from "./owners.ts";
import { myBudgets, sequenceFor } from "./ranking.ts";
import { changesOf, keptAway, setting } from "./settings.ts";
import { byName } from "./shapes.ts";
import type { AiState } from "./state.ts";
import { AI_CALL, TOLD } from "./tables.ts";
import { totalsOf } from "./totals.ts";
import { ASKED_PARTS, PARTS } from "./words.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
type Placed = NotASession | PositionCode;

/** The most changes in a page, and the most days of use in one look. */
const CHANGES_MAX = 200;
const SPAN_MAX = 400;

/** The code that refuses a caller with no session, or no place in the project named, or `null`. */
async function notPlaced(state: AiState, ctx: CallContext, project: ProjectId | null): Promise<Placed | null> {
  if (!isSession(ctx)) return "not_a_session";
  if (project === null) return null;
  const place = await placeIn(state, ctx, project);
  return place.ok ? null : place.code;
}

// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export async function keptFromAi(
  state: AiState,
  ctx: CallContext,
  { project }: { readonly project: ProjectId | null },
): Answer<C.KeptAway, Placed> {
  const no = await notPlaced(state, ctx, project);
  return no === null ? accept(keptAway(state, project === null ? TEAM : { kind: "project", project })) : refuse(no);
}

// canon:a77h97 — AI providers
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
export async function aiCatalog(state: AiState, ctx: CallContext, { project }: { readonly project: ProjectId | null }) {
  const no = await notPlaced(state, ctx, project);
  if (no !== null) return refuse(no);
  const catalog = await catalogNow(state);
  const terms = termsFor(state, project, ctx.caller);
  return accept({
    list: catalog.listState,
    providers: [
      ...(catalog.list?.providers ?? []),
      ...catalog.own.map(({ ai }) => ({
        provider: ai.recipient.provider,
        name: { und: ai.host },
        page: ai.address,
      })),
    ],
    plans: catalog.plans,
    teamChecks: teamChecks(state),
    entries: catalog.views.map((view) => ({
      ai: view.entry,
      notOffered: byName(PARTS, (part) => reasonsAnywhere(catalog, view, part, terms)),
    })),
  });
}

// canon:npzxaq — Results other teams sent
export async function aiResults(state: AiState, ctx: CallContext): Answer<readonly C.SharedResult[], NotASession> {
  if (!isSession(ctx)) return refuse("not_a_session");
  return accept((await catalogNow(state)).list?.results ?? []);
}

// canon:62q7rj — Your AI
export async function myAi(state: AiState, ctx: CallContext, { project }: { readonly project: ProjectId | null }) {
  const no = await notPlaced(state, ctx, project);
  if (no !== null) return refuse(no);
  const member = ctx.caller;
  const own: C.AccountOwner = { kind: "member", member };
  const waited = await ready(state, ctx, { project, member });
  const bench = benchOf(state, waited.days, { project, answers: member });
  const { catalog } = bench;
  const serving = byName(ASKED_PARTS, (part): C.ServedBy => {
    // An act of its own, so no step before it is taken for the payer so far.
    const act = state.draw("look");
    const room = { tokens: 1, calls: 1 };
    const work: Work = { member, answers: member, act, part, use: part, project, isUnattended: false, room };
    const decided = barred(state, ctx, work, waited) ?? decide(bench, work, { agreed: [], instead: null });
    return decided.ok
      ? { served: true, account: lineOf(catalog, decided.held), ai: decided.view.ai }
      : { served: false, code: decided.code };
  });
  const order = orderOf(state, own);
  const paying = sequenceFor(state, { member, project });
  return accept({
    serving,
    prefers: setting(state, own, "prefers")?.value ?? null,
    paying: paying.map((held) => lineOf(catalog, held)),
    ranking: setting(state, own, "ranking")?.value ?? null,
    budgets: myBudgets(state, catalog, bench.days, member, paying),
    order,
    accounts: inOrder(state, own).map((held) => shown(state, catalog, bench.days, held)),
    removed: removedAccounts(state, own),
    canAdd: openedTo(state, own)
      .filter((held) => !order.accounts.includes(held.account))
      .map((held) => lineOf(catalog, held)),
    checks: checksFor(state, project, member),
    suggestions: setting(state, own, "suggestions")?.value === true,
    told: state
      .rows(sql`SELECT provider, host FROM ${TOLD} WHERE member = ${member} ORDER BY told_at, provider, host`)
      .map((row) => ({ provider: row.provider as C.AiProviderId, host: row.host as C.AiProviderId })),
    keptAway: keptAway(state, TEAM),
  });
}

/** An owner's own live accounts, in the order of its list. */
const inOrder = (state: AiState, owner: C.AccountOwner): readonly Account[] =>
  ownersList(state, owner).accounts.filter((held) => sameOwner(held.owner, owner));

// canon:s8y8kv — AI for this project
// canon:a77h97 — AI providers
export async function ownersAi(
  state: AiState,
  ctx: CallContext,
  { of }: { readonly of: Exclude<C.OwnerGiven, { readonly kind: "own" }> },
): Answer<C.OwnersAi, Placed> {
  const project = of.kind === "project" ? of.project : null;
  const no = await notPlaced(state, ctx, project);
  if (no !== null) return refuse(no);
  const days = await daysFor(state, ctx);
  const maySetIt = (await maySet(state, ctx, of)).ok;
  const catalog = await catalogNow(state);
  const seenBy = (held: Account): C.OwnersAi["accounts"][number] => {
    const isOwn = sameOwner(held.owner, of);
    if (isOwn && maySetIt) return shown(state, catalog, days, held);
    const line = lineOf(catalog, held);
    return project === null ? line : { ...line, limits: isOwn ? held.limits : null };
  };
  return accept({
    decide: ownersNow(state, of),
    order: orderOf(state, of),
    accounts: ownersList(state, of).accounts.map(seenBy),
    removed: maySetIt ? removedAccounts(state, of) : null,
    federated: maySetIt
      ? state.given.reach.federated
          .filter((one) => sameOwner(one.owner, of))
          .map(({ name, provider }) => ({ name, provider }))
      : null,
    allowed: allowedAt(state, project),
    checks: checksOf(state, of),
    keptAway: keptAway(state, of),
    sharesCounts: project === null ? setting(state, TEAM, "counts")?.value === true : null,
    // Re-testing is on until an administrator switches it off.
    retests: project === null ? setting(state, TEAM, "retests")?.value !== false : null,
    assistantChosen: project === null ? chosenNow(state) : null,
  });
}

// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export async function aiChanges(
  state: AiState,
  ctx: CallContext,
  { of, after, limit }: { readonly of: C.OwnerGiven; readonly after: C.ChangesAfter | null; readonly limit: number },
): Answer<{ readonly changes: readonly C.AiChange[]; readonly next: C.ChangesAfter | null }, C.OwnerCode> {
  const may = await maySet(state, ctx, of);
  return may.ok ? changesOf(state, may.value, after, Math.min(limit, CHANGES_MAX)) : may;
}

// ---- what was used ----

/** The longest stretch in which every instant is of one local day, whatever the zone: offsets are whole quarters of an
 *  hour. */
const QUARTER = 15 * 60_000;

// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export async function aiUse(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly of: { readonly kind: "mine" } | { readonly kind: "account"; readonly account: C.AiAccountId };
    readonly from: C.Day;
    readonly to: C.Day;
  },
): Answer<readonly C.UseLine[], C.AccountCode | C.SpanMalformed> {
  const { of, from, to } = args;
  const days = await daysFor(state, ctx);
  let account: string | null = null;
  if (of.kind === "account") {
    const held = await accountToSet(state, ctx, of.account, { orRemoved: true });
    if (!held.ok) return held;
    ({ account } = held.value);
  } else if (!isSession(ctx)) return refuse("not_a_session");
  if (from > to || daysApart(from, to) > SPAN_MAX) return refuse("span_malformed");
  return accept(linesOf(state, days, account, account === null ? ctx.caller : null, from, to));
}

function linesOf(
  state: AiState,
  days: Days,
  account: string | null,
  member: Actor | null,
  from: C.Day,
  to: C.Day,
): readonly C.UseLine[] {
  const { begins, ends } = days.between(from, to);
  // The two reads differ only in the index each goes by.
  const rows =
    account !== null
      ? state.rows(
          sql`SELECT ms / ${QUARTER} AS quarter, account, member, use, ai, cost, currency, COUNT(*) AS calls, SUM(tokens) AS tokens, SUM(tokens IS NULL) AS untold FROM ${AI_CALL}
            WHERE account = ${account} AND ms >= ${begins} AND ms < ${ends} GROUP BY quarter, account, member, use, ai, cost, currency ORDER BY quarter, account, member, use, ai`,
        )
      : state.rows(
          sql`SELECT ms / ${QUARTER} AS quarter, account, member, use, ai, cost, currency, COUNT(*) AS calls, SUM(tokens) AS tokens, SUM(tokens IS NULL) AS untold FROM ${AI_CALL}
            WHERE member = ${member} AND ms >= ${begins} AND ms < ${ends} GROUP BY quarter, account, member, use, ai, cost, currency ORDER BY quarter, account, member, use, ai`,
        );
  const placed = new Map<number, C.Day>();
  const dayOf = (row: Row): C.Day => {
    const quarter = Number(row.quarter);
    const day = placed.get(quarter) ?? days.of(quarter * QUARTER);
    placed.set(quarter, day);
    return day;
  };
  return totalsOf(rows, (row) => JSON.stringify([dayOf(row), row.account, row.member, row.use, row.ai])).map(
    ({ row, totals }) => ({
      day: dayOf(row),
      account: row.account as C.AiAccountId,
      member: (row.member ?? null) as Actor | null,
      use: row.use as C.AiUse,
      ai: row.ai as C.AiId,
      totals,
    }),
  );
}
