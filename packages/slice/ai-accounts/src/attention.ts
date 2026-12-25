// What waits for a caller and what they are told once, derived afresh from the tables at every look. What is told once
// is named by a digest of what it says, so it has the same name each time, and marking it seen keeps only the name.
import type { NotASession } from "@civicsmith/kernel-authority";
import { canonicalJson, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { type Account, accountsBeyondTeam, liveAccounts, ownersList, servedBy } from "./account.ts";
import { askedToday } from "./acts.ts";
import { catalogNow, hasEnded } from "./catalog.ts";
import { DAY_MS, type Days, daysFor, instantOf } from "./days.ts";
import { freeLeft, freeOf, isReached, limitKey, loanStandingsOf, standingsOf } from "./limits.ts";
import { objectionsTo } from "./openings.ts";
import { accept, refuse } from "./outcome.ts";
import { isSession, keyOf, ownerOf, ownersNow, TEAM } from "./owners.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, AI_CALL, LISTED, SEEN } from "./tables.ts";

/** How long before a term takes effect it is told. */
const SOON = 30 * DAY_MS;

/** The name of one thing told once, by what it is. */
const itemOf = (what: JsonValue): C.AttentionItem =>
  sha256(canonicalJson(what)).slice(0, 32) as string as C.AttentionItem;

/** The owners the caller stands for: the team, for an administrator; each project they own that has an account or a
 *  list here; and themselves. */
function ownersFor(state: AiState, ctx: CallContext): readonly C.AccountOwner[] {
  const projects = state
    .rows(
      sql`SELECT owner FROM ${ACCOUNT} WHERE owner LIKE ${"project:%"} UNION SELECT owner FROM ${LISTED} WHERE owner LIKE ${"project:%"} ORDER BY owner`,
    )
    .map((row) => ownerOf(String(row.owner)))
    .filter((owner) => ownersNow(state, owner).includes(ctx.caller));
  return [...(ctx.sight.administers ? [TEAM] : []), ...projects, { kind: "member", member: ctx.caller }];
}

function* ofAccount(state: AiState, catalog: Catalog.CatalogNow, days: Days, held: Account): Generator<C.AiAttention> {
  const { account } = held;
  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  const asked = askedToday(state, held, days.of(state.nowMs()));
  if (asked !== null && asked.answer === null && asked.isTold && held.exploring === "ask_every_day")
    yield { about: "exploring", account, question: asked.question, day: asked.day, estimate: asked.estimate };
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  for (const limit of standingsOf(state, catalog, held, days)) {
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
  for (const loan of loanStandingsOf(state, catalog, held, days))
    if (loan.measurable && isReached(loan.limit, loan)) yield { about: "loan_limit", account, loan };
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  const free = freeOf(state, catalog, held);
  if (free !== null && freeLeft(state, catalog, held)?.isReached === true)
    yield { about: "free_amount_used", account, free };
  if (held.connection === "refused") yield { about: "reconnect", account, since: held.refusedAt ?? held.connected };
  if (held.health?.state === "no_credit") yield { about: "no_credit", account, since: held.health.since };
  const warning = catalog.plan(held.plan)?.trainsOnContent ?? null;
  // One never turned on asks for its warning when it is; one that was serves nothing until the warning is accepted.
  // canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
  if (warning !== null && held.warning?.version !== warning.version && (held.warning !== null || held.wasEverOn))
    yield { about: "warning_changed", account, since: catalog.warnedSince(held.plan) ?? held.connected };
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  if (held.stop !== null)
    yield { about: "stopped", account, whose: held.owner.kind === "team" ? "team" : "another_owner", stop: held.stop };
}

const mostText = (limit: C.AccountLimit): string =>
  limit.amount.in === "money" ? limit.amount.most.amount : String(limit.amount.most);

/** What the list says of the AIs and plans an owner's accounts are on. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
function* ofList(state: AiState, catalog: Catalog.CatalogNow, accounts: readonly Account[]): Generator<C.AiAttention> {
  const now = state.nowMs();
  for (const ai of new Set(accounts.flatMap((held) => servedBy(catalog, held).map((one) => one.ai)))) {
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

/** What an owner's list, removed accounts and AIs' objections leave to tell. */
function* ofOwner(state: AiState, owner: C.AccountOwner): Generator<C.AiAttention> {
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  for (const { account, generation, opening } of objectionsTo(state, owner))
    yield { about: "objection", item: itemOf(["objection", account, generation, opening.for]), account, opening };
  // Neither which account left, why nor when is said, and its name here is a digest.
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  for (const left of ownersList(state, owner).left)
    yield { about: "left_list", item: itemOf(["left_list", left]), list: owner };
  for (const row of state.rows(
    sql`SELECT account, name, plan, removed_at, removed_with FROM ${ACCOUNT} WHERE owner = ${keyOf(owner)} AND removed_with IS NOT NULL ORDER BY removed_at, account`,
  ))
    yield {
      about: "account_removed",
      item: itemOf(["account_removed", String(row.account)]),
      removed: {
        account: row.account as C.AiAccountId,
        name: String(row.name),
        plan: row.plan as Catalog.AiPlanId,
        removed: row.removed_at as Instant,
      },
      aiName: String(row.removed_with),
    };
}

/** What administrators are told of the whole copy. */
function* ofTeam(state: AiState, catalog: Catalog.CatalogNow): Generator<C.AiAttention> {
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  for (const held of accountsBeyondTeam(state))
    if (held.stop !== null) yield { about: "stopped", account: held.account, whose: "another_owner", stop: held.stop };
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
    if (one.needs === "name") yield { about: "gateway_name", ai: one.ai };
    else {
      const { gateway, aiName } = one;
      yield { about: "left_at_gateway", item: itemOf(["left_at_gateway", gateway]), gateway, aiName };
    }
  // canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
  if (catalog.retestsOffSince !== null) yield { about: "retests_off", since: catalog.retestsOffSince };
}

/** Everything for the caller, the same thing said once though it concerns several of their accounts. */
async function allFor(state: AiState, ctx: CallContext): Promise<readonly C.AiAttention[]> {
  const days = await daysFor(state, ctx);
  const catalog = await catalogNow(state);
  const all: C.AiAttention[] = [];
  const lives: Account[] = [];
  for (const owner of ownersFor(state, ctx)) {
    const accounts = liveAccounts(state, owner);
    lives.push(...accounts);
    for (const held of accounts) all.push(...ofAccount(state, catalog, days, held));
    all.push(...ofOwner(state, owner));
  }
  all.push(...ofList(state, catalog, lives));
  if (ctx.sight.administers) all.push(...ofTeam(state, catalog));
  const seen = new Set<string>();
  return all.filter((one) => {
    const key = "item" in one ? one.item : canonicalJson(one as unknown as JsonValue);
    return !seen.has(key) && seen.add(key);
  });
}

// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export async function aiAttention(
  state: AiState,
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
  state: AiState,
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
