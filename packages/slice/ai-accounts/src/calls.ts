// What an account presents for one call, and what a call made, a provider's trouble and a step's end leave behind.
import type { ProviderId } from "@civicsmith/fleet-keyholder";
import type { ProgramId } from "@civicsmith/fleet-provider-programs";
import type { ProjectId } from "@civicsmith/kernel-authority";
import { compareInstants, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Account, type HealthHeld, heldAccount, isRuledOut } from "./account.ts";
import { Catalog } from "./catalog.ts";
import { askedAs, isAttended, keptOf } from "./choose.ts";
import { instantOf } from "./days.ts";
import { isLentFor, loanTo } from "./loans.ts";
import { costBy, METERED, type MeteredUse, money, tokensOf } from "./money.ts";
import { openingDue, putOpening } from "./openings.ts";
import { accept, refuse } from "./outcome.ts";
import { openSignIn, secretId } from "./outside.ts";
import { actsFor, namedTo, ownerOf } from "./owners.ts";
import { keptNow, putChange } from "./settings.ts";
import { either, flag, oneOf, orNull, type Read, record, said, text, whole } from "./shapes.ts";
import { type AiState, json, jsonOrNull, MACHINE, type Put, textOrNull } from "./state.ts";
import { ACCOUNT, AI_CALL, GONE_MODEL, USE_HOLD } from "./tables.ts";
import { totalsOf } from "./totals.ts";
import { ID_MAX, id } from "./words.ts";

/** How long a provider's limit that states no end is taken to last, and a provider that is down is left alone. */
const LIMIT_TERM = 60 * 60_000;
const DOWN_TERM = 60_000;
/** The end of what lasts until a call is answered. */
const UNTIL_ANSWERED = Number.MAX_SAFE_INTEGER;

/** A step's hold, as its row keeps it. */
type Hold = {
  readonly id: C.UseHoldId;
  readonly account: C.AiAccountId;
  readonly member: Actor | null;
  readonly madeBy: Actor;
  readonly use: C.AiUse;
  readonly project: ProjectId | null;
  readonly ai: C.AiId;
  readonly plan: C.AiPlanId;
  readonly isUnattended: boolean;
  /** What the step was given to ask its AI by (`askedAs`), `null` for one held before that was kept. */
  readonly askedBy: string | null;
  readonly row: Row;
};

function holdOf(state: AiState, id: unknown): Hold | null {
  if (typeof id !== "string") return null;
  const row = state.row(sql`SELECT * FROM ${USE_HOLD} WHERE hold = ${id}`);
  return row === null
    ? null
    : {
        id: row.hold as C.UseHoldId,
        account: row.account as C.AiAccountId,
        member: textOrNull<Actor>(row.member),
        madeBy: row.made_by as Actor,
        use: row.use as C.AiUse,
        project: textOrNull<ProjectId>(row.project),
        ai: row.ai as C.AiId,
        plan: row.plan as C.AiPlanId,
        isUnattended: Number(row.unattended) === 1,
        askedBy: textOrNull(row.asked_by),
        row,
      };
}

const openHold = (state: AiState, id: unknown): Hold | null => {
  const held = holdOf(state, id);
  return held === null || held.row.ended_at !== null || Number(held.row.lapses_ms) <= state.nowMs() ? null : held;
};

// ---- what an account presents ----

type CredentialCode =
  | C.HoldAbsent
  | C.AccountAbsent
  | C.AccountStopped
  | "team_kept_away"
  | "keep_away_unreadable"
  | C.ProjectKeptAway
  | C.NotConnected
  | C.NoAiOffered
  | C.UnattendedRuledOut
  | "seal_key_missing"
  | "secret_unreadable";

/** Who presents a hold: whom they act for, and whether a person is there behind the call. */
type Presenting = { readonly by: Actor | "scheduler" | null; readonly isAttended: boolean };
type Refused = Pick<C.ChooseDetail, "ruledOut">;
/** An account that serves a call, and the sealed secret that opens its sign-in or key in a program for that call. */
type Serving = { readonly account: Account; readonly secret: string | null };

/** Judges again what may have changed since a hold was given. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:g9d4dd — A member's own subscription serves only that member
function stillServes(
  state: AiState,
  { by, isAttended }: Presenting,
  id: C.UseHoldId,
): Outcome<Serving, CredentialCode, Refused> {
  const held = openHold(state, id);
  // A session and a run are given nothing for the step of a member they do not act for; the scheduler acts for no one.
  if (held === null || (by !== "scheduler" && held.member !== null && held.member !== by)) return refuse("hold_absent");
  const account = heldAccount(state, held.account);
  if (account === null || account.removed !== null) return refuse("account_absent");
  if (account.stop !== null) return refuse("account_stopped");
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  const isLent = isLentFor(account, held);
  if (account.owner.kind === "member" && held.member !== null && held.member !== account.owner.member)
    if (held.project === null || loanTo(state, account, held.project) === null) return refuse("account_absent");
  // What a newer list says of the plan or the AI may be the very reason it may serve no more.
  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  const catalog = new Catalog(state);
  const view = catalog.ai(held.ai);
  if (catalog.plan(account.plan) === null || view === null) return refuse("no_ai_offered");
  // Connected again in another way, or asked by a newer list through another adapter, the account presents what does not
  // fit the request this step would make.
  // canon:251ejq — One adapter per provider, with plans, prices and models held as data
  const form = view.formOn(account.plan, account.way);
  if (held.askedBy !== null && askedAs(catalog, account, form) !== held.askedBy) return refuse("no_ai_offered");
  // The same adapter may be asked for in a later version than this release has.
  if (form !== null && !form.isServable) return refuse("no_ai_offered");
  // A connection's test sends none of the material that is kept away.
  if (held.use !== "connection_test") {
    const kept = keptNow(state);
    if (kept === null) return refuse("keep_away_unreadable");
    if (kept.team) return refuse("team_kept_away");
    if (held.project !== null && kept.projects.includes(held.project)) return refuse("project_kept_away");
    if ((held.isUnattended || !isAttended) && isRuledOut(catalog, account))
      return refuse("unattended_ruled_out", keptOf(catalog, [account]));
  }
  if (account.connection !== "held" && account.connection !== "not_needed") return refuse("not_connected");
  const secret = isLent ? account.lentSecret : account.secret;
  return account.secret !== null && secret === null ? refuse("not_connected") : accept({ account, secret });
}

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export async function credential(
  state: AiState,
  ctx: CallContext,
  id: C.UseHoldId,
  present: boolean,
): Promise<Outcome<C.CallAllowed, CredentialCode, Refused>> {
  const by = ctx.class === "scheduler" ? "scheduler" : await actsFor(state, ctx);
  const presenting: Presenting = { by, isAttended: isAttended(ctx, present) };
  const first = stillServes(state, presenting, id);
  if (!first.ok) return first;
  if (first.value.secret === null) return allowed(state, first.value.account, null);
  const opened = await openSignIn(state, ctx, secretId(first.value.secret));
  // What was waited for may have taken long enough for the account to be stopped, kept from, removed or connected again.
  const now = stillServes(state, presenting, id);
  if (!now.ok) return now;
  if (now.value.account.generation !== first.value.account.generation || now.value.secret !== first.value.secret)
    return credential(state, ctx, id, present);
  if (!opened.ok)
    switch (opened.code) {
      case "seal_key_missing":
      case "secret_unreadable":
        return refuse(opened.code);
      // The call is not one the step was given for.
      case "not_the_calls":
        return refuse("hold_absent");
      case "gone":
        return refuse("not_connected");
    }
  const { value: ref } = opened;
  return allowed(state, now.value.account, { reveal: () => ref });
}

/** What a call goes out with, and which connecting of the account that is, so that what comes of it is taken of what the
 *  provider was shown: the account may be connected again while the call is out. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
function allowed(
  state: AiState,
  account: Account,
  signIn: C.OpenedSignIn | null,
): Outcome<C.CallAllowed, C.NotConnected> {
  const presents = presentedBy(account, signIn);
  if (presents === null) return refuse("not_connected");
  return accept({ presents, connecting: account.generation, opening: openingDue(state, account) });
}

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
function presentedBy(account: Account, signIn: C.OpenedSignIn | null): C.CallCredential | null {
  const { place, route, connectionName, federated, reference } = account;
  if (signIn !== null) return route === null ? null : { by: "program", program: route as ProgramId, signIn };
  if (place !== null) return { by: "gateway", place };
  if (connectionName !== null && route !== null)
    return { by: "keyholder", provider: route as ProviderId, connection: connectionName };
  if (federated !== null) return { by: "federated", name: federated };
  if (reference !== null) return { by: "reference", reference };
  return account.connection === "not_needed" ? { by: "built_in" } : null;
}

// ---- a call made ----

const metered: Read<MeteredUse> = record<{ -readonly [M in C.Metered]: number | null }>({
  input: orNull(whole(0)),
  output: orNull(whole(0)),
  cache_read: orNull(whole(0)),
  cache_write: orNull(whole(0)),
  cache_write_long: orNull(whole(0)),
  search: orNull(whole(0)),
});
const instant: Read<C.CallMade["at"]> = (value) => {
  const read = parseInstant(value);
  return read.ok ? read.value : undefined;
};
const opening: Read<C.OpeningSent> = record<C.OpeningSent>({
  for: oneOf(["one_member", "group_of_members"]),
  reply: orNull(text),
  objected: flag,
});
const callMade: Read<C.CallMade> = record<C.CallMade>({
  hold: id as Read<C.UseHoldId>,
  call: id,
  connecting: whole(0),
  at: instant,
  metered,
  cost: orNull(money),
  answeredBy: orNull(said(ID_MAX)),
  ended: oneOf(["answered", "cut_short", "refused", "failed"]),
  charged: oneOf(["account", "gateway_credits", "not_said"]),
  opening: orNull(opening),
});

/** What two reports of one call say together: what the first left unsaid is the second's to say. */
const filled = (before: MeteredUse, after: MeteredUse): MeteredUse =>
  Object.fromEntries(METERED.map((one) => [one, before[one] ?? after[one]])) as MeteredUse;

// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export function count(
  state: AiState,
  given: C.CallMade,
): Outcome<{ readonly stopped: boolean; readonly otherModel: boolean }, C.ArgumentsMalformed | C.HoldAbsent> {
  const made = callMade(given);
  if (made === undefined) return refuse("arguments_malformed");
  const held = holdOf(state, made.hold);
  if (held === null) return refuse("hold_absent");
  const paid = heldAccount(state, held.account);
  if (paid !== null && made.connecting > paid.generation) return refuse("arguments_malformed");
  const before = state.row(sql`SELECT * FROM ${AI_CALL} WHERE hold = ${made.hold} AND call = ${made.call}`);
  const use = before === null ? made.metered : filled(json(before.metered), made.metered);
  const wasStated = before !== null && before.cost_by === "stated";
  const priced = costBy(jsonOrNull(held.row.prices), use);
  const cost = wasStated ? { amount: String(before.cost), currency: String(before.currency) } : (made.cost ?? priced);
  const costFrom = wasStated || made.cost !== null ? "stated" : priced === null ? null : "priced";
  const answeredBy = textOrNull(before?.answered_by) ?? made.answeredBy;
  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  const otherModel = answeredBy !== null && !json<readonly string[]>(held.row.names).includes(answeredBy);
  const wasCharged = before === null ? "not_said" : String(before.charged);
  // Found by either report, the gateway's credits stand: the other was mistaken.
  const charged = made.charged === "gateway_credits" || wasCharged === "not_said" ? made.charged : wasCharged;
  // Once for each call: a later report of one already found charged so changes nothing.
  const stopped = charged === "gateway_credits" && wasCharged !== "gateway_credits";
  const at = before === null ? made.at : instantOf(Number(before.ms));

  state.write(held.member ?? held.madeBy, (put) => {
    put(
      sql`INSERT INTO ${AI_CALL} (hold, call, account, member, act, use, ai, ms, metered, tokens, cost, currency, cost_by, answered_by, other_model, ended, charged)
        VALUES (${made.hold}, ${made.call}, ${held.account}, ${held.member}, ${held.row.act ?? null}, ${held.use}, ${held.ai}, ${Date.parse(at)}, ${JSON.stringify(use)}, ${tokensOf(use)},
          ${cost?.amount ?? null}, ${cost?.currency ?? null}, ${costFrom}, ${answeredBy}, ${otherModel ? 1 : 0}, ${made.ended}, ${charged})
        ON CONFLICT (hold, call) DO UPDATE SET metered = excluded.metered, tokens = excluded.tokens, cost = excluded.cost, currency = excluded.currency,
          cost_by = excluded.cost_by, answered_by = excluded.answered_by, other_model = excluded.other_model, charged = excluded.charged`,
    );
    const account = heldAccount(state, held.account);
    if (account === null) return;
    if (made.opening !== null) putOpening(state, put, account, made, made.opening);
    if (account.removed !== null) return;
    if (stopped) stop(state, put, account, held, cost);
    // What came of a call on an earlier connecting says nothing of the present one.
    if (before !== null || made.connecting !== account.generation) return;
    if (held.use === "connection_test")
      put(
        sql`UPDATE ${ACCOUNT} SET tested = ${JSON.stringify({ at, worked: made.ended === "answered" || made.ended === "cut_short" })} WHERE account = ${account.account}`,
      );
    // A provider that answered since is neither down nor at its limit, whether or not its AI refused the work.
    if (made.ended !== "failed" && account.health !== null && compareInstants(at, account.health.since) >= 0)
      put(sql`UPDATE ${ACCOUNT} SET health = NULL WHERE account = ${account.account}`);
  });
  return accept({ stopped, otherModel });
}

// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
function stop(state: AiState, put: Put, account: Account, held: Hold, charged: C.Money | null): void {
  if (account.stop !== null) return;
  const stopped: C.AccountStop = { since: state.now(), charged };
  put(sql`UPDATE ${ACCOUNT} SET stop = ${JSON.stringify(stopped)} WHERE account = ${account.account}`);
  putChange(state, put, account.owner, held.member ?? MACHINE, "stopped", account.account, { charged });
}

// ---- a provider's trouble ----

/** Marks an account whose provider refused what it presents, or that it presents nothing, unless it was connected again
 *  since. */
export function refusedBy(state: AiState, account: Pick<Account, "account" | "generation" | "owner">, by: Actor): void {
  const now = heldAccount(state, account.account);
  if (now === null || now.removed !== null || now.generation !== account.generation) return;
  if (now.connection !== "held" && now.connection !== "not_needed") return;
  state.write(by, (put) => {
    put(
      sql`UPDATE ${ACCOUNT} SET connection = ${"refused"}, refused_at = ${state.now()} WHERE account = ${account.account}`,
    );
    putChange(state, put, account.owner, MACHINE, "connection_refused", account.account, null);
  });
}

const troubled: Read<C.ProviderTrouble> = either<C.ProviderTrouble>(
  record<Exclude<C.ProviderTrouble, { readonly what: "limit" }>>({
    what: oneOf(["credential_refused", "no_credit", "down", "model_gone"]),
  }),
  record<Extract<C.ProviderTrouble, { readonly what: "limit" }>>({ what: oneOf(["limit"]), until: orNull(instant) }),
);

// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export function trouble(
  state: AiState,
  hold: C.UseHoldId,
  connecting: number,
  given: C.ProviderTrouble,
): Outcome<true, C.HoldAbsent> {
  const held = openHold(state, hold);
  if (held === null) return refuse("hold_absent");
  const told = troubled(given);
  if (told === undefined) throw new TypeError("ai-accounts: a provider's trouble is not one the contract names");
  if (whole(0)(connecting) === undefined)
    throw new TypeError("ai-accounts: a provider's trouble is of no connecting of an account's");
  const by = held.member ?? held.madeBy;
  if (told.what === "model_gone") {
    // The model a step asked for may have been corrected since; what is asked for now is not the one that went.
    const now = new Catalog(state).ai(held.ai);
    if (now === null || json<readonly string[]>(held.row.names).includes(now.model))
      state.write(by, (put) =>
        put(
          sql`INSERT INTO ${GONE_MODEL} (plan, ai) VALUES (${held.plan}, ${held.ai}) ON CONFLICT (plan, ai) DO NOTHING`,
        ),
      );
  } else if (told.what === "credential_refused")
    refusedBy(state, { account: held.account, generation: connecting, owner: ownerOf(String(held.row.owner)) }, by);
  else {
    const account = heldAccount(state, held.account);
    const now = state.nowMs();
    const kind = told.what === "limit" ? "at_provider_limit" : told.what;
    // A fall that follows another before the provider answered is the same one.
    const since = account?.health?.state === kind ? account.health.since : state.now();
    const until = told.what === "limit" ? told.until : null;
    const ends = until === null ? now + LIMIT_TERM : Date.parse(until);
    const over = { down: now + DOWN_TERM, no_credit: UNTIL_ANSWERED, limit: ends }[told.what];
    const health: HealthHeld = { state: kind, since, until, over };
    state.write(by, (put) =>
      put(
        sql`UPDATE ${ACCOUNT} SET health = ${JSON.stringify(health)} WHERE account = ${held.account} AND generation = ${connecting}`,
      ),
    );
  }
  return accept(true);
}

export function end(state: AiState, hold: C.UseHoldId): void {
  const held = openHold(state, hold);
  if (held !== null)
    state.write(held.member ?? held.madeBy, (put) =>
      put(sql`UPDATE ${USE_HOLD} SET ended_at = ${state.now()} WHERE hold = ${held.id}`),
    );
}

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function costOf(state: AiState, act: string): ReturnType<C.AccountsForWork["costOf"]> {
  const rows = state.rows(
    sql`SELECT c.account AS account, c.ai AS ai, h.owner AS owner, h.member AS member, COUNT(*) AS calls, SUM(c.tokens) AS tokens, SUM(c.tokens IS NULL) AS untold, c.cost AS cost, c.currency AS currency, MIN(c.ms) AS first
      FROM ${AI_CALL} c JOIN ${USE_HOLD} h ON h.hold = c.hold WHERE c.act = ${String(act)} GROUP BY c.account, c.ai, h.owner, h.member, c.cost, c.currency ORDER BY first, c.account, c.ai`,
  );
  return totalsOf(rows, (row) => `${row.account} ${row.ai}`).map(({ row, totals }) => ({
    account: row.account as C.AiAccountId,
    payer: namedTo(state, textOrNull<Actor>(row.member), ownerOf(String(row.owner))),
    ai: row.ai as C.AiId,
    totals,
  }));
}
