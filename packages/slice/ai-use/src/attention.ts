// What waits for a caller and what they are told once, derived afresh from the tables at every look. What is told once
// is named by a digest of what it says, so it has the same name each time, and marking it seen keeps only the name.
import type { NotASession } from "@civicsmith/kernel-authority";
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { limitKey } from "./amounts.ts";
import { type Days, daysFor } from "./days.ts";
import { askedToday } from "./explore.ts";
import { DAY_MS, instantOf } from "./instants.ts";
import { isReached } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { isSession } from "./owners.ts";
import type { Running } from "./running.ts";
import type { UseState } from "./state.ts";
import { AI_CALL, SEEN, USE_HOLD } from "./tables.ts";
import { hasEnded, LOOK } from "./words.ts";

/** How long before a term takes effect it is told. */
const SOON = 30 * DAY_MS;

type Waiting = Awaited<ReturnType<Accounts.AccountsHeld["waitingOf"]>>;

/** The name of one thing told once, by what it is. */
const itemOf = (what: JsonValue): C.AttentionItem =>
  sha256(canonicalJson(what)).slice(0, 32) as string as C.AttentionItem;

/** The question of today that waits for an account's owners. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
function* toExplore(state: UseState, days: Days, held: Waiting["accounts"][number]): Generator<C.AiAttention> {
  const asked = askedToday(state, held, days.of(state.nowMs()));
  if (asked === null || asked.answer !== null || !asked.isTold || held.exploring !== "ask_every_day") return;
  const { question, day, estimate } = asked;
  yield { about: "exploring", account: held.account, question, day, estimate };
}

/** What the use of an account leaves to tell. */
function* ofUse(held: Accounts.AiAccount): Generator<C.AiAttention> {
  const { account } = held;
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  for (const limit of held.limits) {
    if (!limit.measurable) {
      yield { about: "limit_unmeasurable", account, limit };
      continue;
    }
    // canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
    for (const used of limit.byMember ?? [{ ...limit, member: null }]) {
      if (!isReached(limit, used)) continue;
      const { member } = used;
      if (limit.does === "stop") yield { about: "limit", account, limit, member };
      else
        yield {
          about: "alert",
          item: itemOf(["alert", account, limitKey(limit), mostText(limit), limit.begins, member]),
          account,
          limit,
          member,
        };
    }
  }
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  for (const loan of held.lentTo)
    if (loan.measurable && isReached(loan.limit, loan)) yield { about: "loan_limit", account, loan };
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  const { free } = held;
  if (free !== null && !free.goesPast && isReached({ amount: { in: "money", most: free.most } }, free))
    yield { about: "free_amount_used", account, free };
}

const mostText = (limit: Accounts.AccountLimit): string =>
  limit.amount.in === "money" ? limit.amount.most.amount : String(limit.amount.most);

/** That an account pays for the looks through limited documents, told once there is an AI on it that may do them: until
 *  then nothing is read, and the switch says so where it stands. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
function* ofLooks(state: UseState, { account, on, uses, ais }: Accounts.AiAccount): Generator<C.AiAttention> {
  if (on && uses.limited_look && ais.some((ai) => state.given.looksTested?.(ai) === true))
    yield { about: "looks_on", item: itemOf(["looks_on", account]), account };
}

/** What the list says of the AIs and plans an owner's accounts are on. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
function* ofList(
  state: Running,
  catalog: Catalog.CatalogNow,
  accounts: readonly Accounts.AccountLine[],
): Generator<C.AiAttention> {
  const now = state.nowMs();
  for (const ai of new Set(accounts.flatMap((held) => held.ais))) {
    const entry = catalog.ai(ai);
    if (entry === null || !("standing" in entry)) continue;
    const { standing } = entry;
    const on = entry.endsOn.known ? entry.endsOn.value : null;
    if (hasEnded(standing.standing) || on !== null)
      yield { about: "ai_ending", item: itemOf(["ai_ending", ai, standing.standing, on]), ai, standing, on };
  }
  for (const id of new Set(accounts.map((held) => held.plan))) {
    const plan = catalog.plan(id);
    if (plan === null) continue;
    if (hasEnded(plan.standing.standing))
      yield {
        about: "plan_ending",
        item: itemOf(["plan_ending", id, plan.standing.standing]),
        plan: id,
        standing: plan.standing,
      };
    for (const term of plan.terms) {
      const takes = term.takesEffect === null ? null : Date.parse(term.takesEffect);
      if (takes !== null && takes >= now - DAY_MS && takes - now <= SOON)
        yield {
          about: "term",
          item: itemOf(["term", id, term.document, term.quote, term.takesEffect]),
          plan: id,
          term,
        };
    }
  }
}

/** What waits by what the accounts say of themselves, each thing told once by its name. */
function asTold(state: UseState, { caller }: CallContext, one: Accounts.AccountWaits): readonly C.AiAttention[] {
  if (one.about === "project_without") {
    // Only who worked there by an account that no longer pays is told, and neither which one nor by whose act.
    // canon:m8v6tg — A refusal never names a project the caller cannot see
    const { about, project, served } = one;
    const worked = served.filter(({ account }) => hasWorkedBy(state, caller, project, account));
    return worked.length === 0
      ? []
      : [{ about, item: itemOf([about, ...worked.map(({ left }) => left).sort()]), project }];
  }
  return [toldAs(one)];
}
/** Whether a member's own work in a project was paid by an account. */
const hasWorkedBy = (state: Running, member: Actor, project: string, account: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${USE_HOLD} h WHERE h.project = ${project} AND h.account = ${account} AND h.member = ${member} AND EXISTS (SELECT 1 FROM ${AI_CALL} c WHERE c.hold = h.hold) LIMIT 1`,
  ) !== null;
function toldAs(one: Exclude<Accounts.AccountWaits, { readonly about: "project_without" }>): C.AiAttention {
  switch (one.about) {
    // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
    case "objection": {
      const { about, account, connecting, opening, toldOfLooks } = one;
      // An objection to what was told before has the name it always had.
      const what = [about, account, connecting, opening.for, ...(toldOfLooks ? [LOOK] : [])];
      return { about, item: itemOf(what), account, opening };
    }
    // canon:m8v6tg — A refusal never names a project the caller cannot see
    case "left_list":
      return { about: one.about, item: itemOf([one.about, one.left]), list: one.list };
    case "account_removed":
      return { ...one, item: itemOf([one.about, one.removed.account]) };
    default:
      return one;
  }
}

/** An AI of the team's own that needs a name at the gateway. */
const gatewayName = (one: Catalog.CatalogNow["atGateway"][number]): readonly C.AiAttention[] =>
  one.needs === "name" ? [{ about: "gateway_name", ai: one.ai }] : [];

/** What administrators are told of the whole copy. */
function* ofTeam(state: Running, catalog: Catalog.CatalogNow): Generator<C.AiAttention> {
  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  for (const row of state.rows(
    sql`SELECT ai, answered_by, MIN(ms) AS since FROM ${AI_CALL} WHERE other_model = 1 GROUP BY ai, answered_by ORDER BY since, ai, answered_by`,
  )) {
    const [ai, answeredBy] = [row.ai as Catalog.AiId, String(row.answered_by)];
    yield {
      about: "another_model",
      item: itemOf(["another_model", ai, answeredBy]),
      ai,
      answeredBy,
      since: instantOf(Number(row.since)),
    };
  }
  // canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
  const { list } = catalog;
  if (list === null) yield { about: "no_list" };
  else if (list.old) yield { about: "list_old", fetched: list.fetched };
  // canon:jg6v82 — Test an AI that isn't listed
  for (const test of catalog.testsOver) yield { about: "test_done", item: itemOf(["test_done", test]), test };
  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  for (const one of catalog.atGateway)
    if (one.needs === "name") yield* gatewayName(one);
    else {
      const { gateway, aiName } = one;
      yield { about: "left_at_gateway", item: itemOf(["left_at_gateway", gateway]), gateway, aiName };
    }
  // canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
  if (catalog.retestsOffSince !== null) yield { about: "retests_off", since: catalog.retestsOffSince };
}

/** The same thing said once, though it concerns several of the caller's accounts. */
function once(all: readonly C.AiAttention[]): readonly C.AiAttention[] {
  const seen = new Set<string>();
  return all.filter((one) => {
    const key = "item" in one ? one.item : canonicalJson(one as unknown as JsonValue);
    return !seen.has(key) && seen.add(key);
  });
}

/** What of all this an act may settle, with the caller's accounts and the list. It adds up no use, since the queue reads
 *  it at every page. */
export async function toSettle(state: UseState, ctx: CallContext) {
  const days = await daysFor(state, ctx);
  const { accounts, waits } = await state.accounts.waitingOf(ctx);
  await state.catalog.ready();
  const catalog = state.catalog.now();
  const all = [
    ...accounts.flatMap((held) => [...toExplore(state, days, held)]),
    ...waits.flatMap((one) => asTold(state, ctx, one)),
    ...(ctx.sight.administers ? catalog.atGateway.flatMap(gatewayName) : []),
  ];
  return { waits: once(all), accounts, catalog };
}

/** Everything for the caller. */
async function allFor(state: UseState, ctx: CallContext): Promise<readonly C.AiAttention[]> {
  const days = await daysFor(state, ctx);
  const { owned, waits } = await state.accounts.ofCaller(ctx);
  await state.catalog.ready();
  const catalog = state.catalog.now();
  const accounts = owned.flatMap((one) => one.accounts);
  const all: C.AiAttention[] = [
    ...accounts.flatMap((held) => [...toExplore(state, days, held), ...ofUse(held), ...ofLooks(state, held)]),
    ...waits.flatMap((one) => asTold(state, ctx, one)),
    ...ofList(state, catalog, accounts),
  ];
  if (ctx.sight.administers) all.push(...ofTeam(state, catalog));
  return once(all);
}

// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export async function aiAttention(
  state: UseState,
  ctx: CallContext,
): Promise<Outcome<readonly C.AiAttention[], NotASession>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const all = await allFor(state, ctx);
  const seen = new Set(
    state.rows(sql`SELECT item FROM ${SEEN} WHERE member = ${ctx.caller}`).map((row) => String(row.item)),
  );
  return accept(all.filter((one) => !("item" in one) || !seen.has(one.item)));
}

export async function markAttentionSeen(
  state: UseState,
  ctx: CallContext,
  { items }: { readonly items: readonly C.AttentionItem[] },
): Promise<Outcome<{ readonly items: readonly C.AttentionItem[] }, NotASession>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const theirs = new Set((await allFor(state, ctx)).flatMap((one) => ("item" in one ? [one.item] : [])));
  state.write(ctx.caller, (put) => {
    for (const item of new Set(items))
      if (theirs.has(item))
        put(
          sql`INSERT INTO ${SEEN} (member, item, seen_at) VALUES (${ctx.caller}, ${item}, ${state.now()}) ON CONFLICT (member, item) DO NOTHING`,
        );
  });
  return accept({ items });
}
