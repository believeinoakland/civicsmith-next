// What an account presents for one call, and what a call made, a provider's trouble and a step's end leave behind.
import type { ProjectId } from "@civicsmith/kernel-authority";
import {
  destroySecret,
  type OpenedSecret,
  openSecret,
  parseSealedSecretId,
  replaceSecret,
  type SealedSecretId,
} from "@civicsmith/kernel-credentials";
import { compareInstants, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, acquireClaim, type Row, releaseClaim, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Account, type HealthHeld, heldAccount, putPresents } from "./account.ts";
import { Catalog } from "./catalog.ts";
import { instantOf } from "./days.ts";
import { costBy, METERED, type MeteredUse, money, tokensOf } from "./money.ts";
import { accept, must, refuse } from "./outcome.ts";
import { ownerOf } from "./owners.ts";
import { keepPlace, putKey } from "./places.ts";
import { keptNow, putChange } from "./settings.ts";
import { either, oneOf, orNull, type Read, record, said, whole } from "./shapes.ts";
import { type AiState, json, jsonOrNull, MACHINE, type Put, textOrNull } from "./state.ts";
import { ACCOUNT, AI_CALL, GONE_MODEL, USE_HOLD } from "./tables.ts";
import { totalsOf } from "./totals.ts";
import { ID_MAX, id } from "./words.ts";

/** How long before a sign-in's token ends it is traded for the next, so that it does not end during the call. */
const RENEW_BEFORE = 5 * 60_000;
/** How long one caller has to trade a token before another may. */
const RENEW_TERM = 60_000;
/** How long a provider's limit that states no end is taken to last, and a provider that is down is left alone. */
const LIMIT_TERM = 60 * 60_000;
const DOWN_TERM = 60_000;

/** A step's hold, as its row keeps it. */
type Hold = {
  readonly id: C.UseHoldId;
  readonly account: C.AiAccountId;
  readonly generation: number;
  readonly member: Actor | null;
  readonly madeBy: Actor;
  readonly use: C.AiUse;
  readonly project: ProjectId | null;
  readonly ai: C.AiId;
  readonly plan: C.AiPlanId;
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
        generation: Number(row.generation),
        member: textOrNull<Actor>(row.member),
        madeBy: row.made_by as Actor,
        use: row.use as C.AiUse,
        project: textOrNull<ProjectId>(row.project),
        ai: row.ai as C.AiId,
        plan: row.plan as C.AiPlanId,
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
  | "seal_key_missing"
  | "secret_unreadable"
  | C.ProviderUnavailable
  | C.ReferenceUnreachable;

/** Judges again what may have changed since a hold was given. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
function stillServes(state: AiState, ctx: CallContext, id: C.UseHoldId): Outcome<Account, CredentialCode> {
  const held = openHold(state, id);
  // A member's session is given nothing for a step that is not theirs.
  if (held === null || (ctx.class === "interface" && held.member !== null && held.member !== ctx.caller))
    return refuse("hold_absent");
  const account = heldAccount(state, held.account);
  if (account === null || account.removed !== null) return refuse("account_absent");
  if (account.stop !== null) return refuse("account_stopped");
  // A connection's test sends none of the material that is kept away.
  if (held.use !== "connection_test") {
    const kept = keptNow(state);
    if (kept === null) return refuse("keep_away_unreadable");
    if (kept.team) return refuse("team_kept_away");
    if (held.project !== null && kept.projects.includes(held.project)) return refuse("project_kept_away");
  }
  return account.connection === "held" || account.connection === "not_needed"
    ? accept(account)
    : refuse("not_connected");
}

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
export async function credential(
  state: AiState,
  ctx: CallContext,
  id: C.UseHoldId,
): Promise<Outcome<C.CallCredential, CredentialCode>> {
  const first = stillServes(state, ctx, id);
  if (!first.ok) return first;
  const account = first.value;
  if (account.place !== null || account.connection === "not_needed") {
    putPresented(state, id, account);
    return accept(account.place !== null ? { by: "gateway", place: account.place } : { by: "built_in" });
  }
  const opened =
    account.reference !== null
      ? await referred(state, account.reference)
      : account.secret !== null
        ? await signedIn(state, ctx, account)
        : refuse("not_connected");
  if (!opened.ok) return opened;
  // What was waited for may have taken long enough for the account to be stopped, kept from or removed.
  const now = stillServes(state, ctx, id);
  if (!now.ok) return now;
  if (opened.value === "moved") return credential(state, ctx, id);
  putPresented(state, id, account);
  return accept({ by: "secret", secret: opened.value });
}

/** Records which connecting of its account a step presents from now on, so that the trouble it reports is taken of what
 *  the provider was shown: a token may have been traded for a key, or the account connected again, since the step
 *  began. */
function putPresented(state: AiState, id: C.UseHoldId, { generation }: Account): void {
  const held = openHold(state, id);
  if (held !== null && held.generation !== generation)
    state.write(held.member ?? held.madeBy, (put) =>
      put(sql`UPDATE ${USE_HOLD} SET generation = ${generation} WHERE hold = ${id}`),
    );
}

export async function referred(
  state: AiState,
  reference: C.SecretReference,
): Promise<Outcome<OpenedSecret, C.ReferenceUnreachable>> {
  const read = state.given.reach.references;
  return read === null ? refuse("reference_unreachable") : read(reference);
}

type Opened = Outcome<OpenedSecret | "moved", CredentialCode>;

/** Opens an account's sealed token, trading it for the next first where it is about to end; `moved` where the provider
 *  gave a key in its place. */
async function signedIn(state: AiState, ctx: CallContext, account: Account): Promise<Opened> {
  const secret = must(parseSealedSecretId(account.secret), "an account's sealed secret's id");
  const opened = await open(state, ctx, secret);
  const ends = account.secretEnds === null ? null : Date.parse(account.secretEnds);
  if (!opened.ok || ends === null || ends - state.nowMs() > RENEW_BEFORE) return opened;
  // One still good serves this call where it cannot be traded now.
  const orThis = (): Opened => (ends > state.nowMs() ? opened : refuse("provider_unavailable"));
  const { signIns } = state.given.reach;
  const plan = new Catalog(state).plan(account.plan);
  if (signIns === null || plan === null) return orThis();
  const claim = acquireClaim(state.store, `renew ${account.account}`, ctx.caller, RENEW_TERM);
  if (!claim.ok) return orThis();
  try {
    // Another caller may have traded it between this one's opening and its claim.
    if (heldAccount(state, account.account)?.secretEnds !== account.secretEnds) return await open(state, ctx, secret);
    const given = await signIns.renew(plan, opened.value.reveal());
    if (!given.ok) {
      if (given.code === "provider_unavailable") return orThis();
      refusedBy(state, account, ctx.caller);
      return refuse("not_connected");
    }
    return given.value.gives === "key"
      ? await keyInstead(state, ctx, account, secret, given.value.key)
      : await traded(state, ctx, account, secret, opened.value, given.value.token, given.value.ends);
  } finally {
    releaseClaim(state.store, claim.value);
  }
}

async function open(
  state: AiState,
  ctx: CallContext,
  secret: SealedSecretId,
): Promise<Outcome<OpenedSecret, CredentialCode>> {
  const opened = await openSecret(state.given.secrets, ctx, secret);
  if (opened.ok) return opened;
  switch (opened.code) {
    case "seal_key_missing":
    case "secret_unreadable":
      return refuse(opened.code);
    // The call is not one the step was given for.
    case "secret_not_callers":
    case "secret_class_refused":
      return refuse("hold_absent");
    default:
      return refuse("not_connected");
  }
}

/** Seals the token a provider gave for the one before it, and opens it. */
async function traded(
  state: AiState,
  ctx: CallContext,
  account: Account,
  id: SealedSecretId,
  before: OpenedSecret,
  token: string,
  ends: Account["secretEnds"],
): Promise<Opened> {
  const kept = await replaceSecret(state.given.secrets, ctx, before, token);
  if (kept.ok)
    state.write(MACHINE, (put) =>
      put(sql`UPDATE ${ACCOUNT} SET secret_ends = ${ends} WHERE account = ${account.account} AND secret = ${id}`),
    );
  else if (kept.code === "secret_malformed") return refuse("provider_unavailable");
  else if (kept.code !== "secret_replaced")
    return refuse(kept.code === "seal_key_missing" ? "seal_key_missing" : "not_connected");
  return open(state, ctx, id);
}

/** Puts a key the provider gave in place of a token in the gateway's store, and the account is connected by it. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
async function keyInstead(
  state: AiState,
  ctx: CallContext,
  account: Account,
  secret: SealedSecretId,
  key: string,
): Promise<Opened> {
  const put = await putKey(state, ctx.caller, key);
  if (!put.ok) return refuse("provider_unavailable");
  const now = heldAccount(state, account.account);
  if (now === null || now.removed !== null || now.secret !== secret || !keepPlace(state, put.value))
    return accept("moved");
  state.write(MACHINE, (write) =>
    putPresents(state, write, account.account, { way: "sign_in", place: put.value }, account.connectedBy),
  );
  await destroySecret(state.given.secrets, ctx, secret);
  return accept("moved");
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
const callMade: Read<C.CallMade> = record<C.CallMade>({
  hold: id as Read<C.UseHoldId>,
  call: id,
  at: instant,
  metered,
  cost: orNull(money),
  answeredBy: orNull(said(ID_MAX)),
  ended: oneOf(["answered", "refused", "failed"]),
  charged: oneOf(["account", "gateway_credits", "not_said"]),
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
    if (account === null || account.removed !== null) return;
    if (stopped) stop(state, put, account, held, cost);
    if (before !== null) return;
    if (held.use === "connection_test")
      put(
        sql`UPDATE ${ACCOUNT} SET tested = ${JSON.stringify({ at, worked: made.ended === "answered" })} WHERE account = ${account.account}`,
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
function refusedBy(state: AiState, account: Pick<Account, "account" | "generation" | "owner">, by: Actor): void {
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
    what: oneOf(["credential_refused", "down", "model_gone"]),
  }),
  record<Extract<C.ProviderTrouble, { readonly what: "limit" }>>({ what: oneOf(["limit"]), until: orNull(instant) }),
);

// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
export function trouble(state: AiState, hold: C.UseHoldId, given: C.ProviderTrouble): Outcome<true, C.HoldAbsent> {
  const held = openHold(state, hold);
  if (held === null) return refuse("hold_absent");
  const told = troubled(given);
  if (told === undefined) throw new TypeError("ai-accounts: a provider's trouble is not one the contract names");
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
    refusedBy(state, { ...held, owner: ownerOf(String(held.row.owner)) }, by);
  else {
    const account = heldAccount(state, held.account);
    const now = state.nowMs();
    const kind = told.what === "down" ? "down" : "at_provider_limit";
    // A fall that follows another before the provider answered is the same one.
    const since = account?.health?.state === kind ? account.health.since : state.now();
    const until = told.what === "limit" ? told.until : null;
    const over = told.what === "down" ? now + DOWN_TERM : until === null ? now + LIMIT_TERM : Date.parse(until);
    const health: HealthHeld = { state: kind, since, until, over };
    state.write(by, (put) =>
      put(
        sql`UPDATE ${ACCOUNT} SET health = ${JSON.stringify(health)} WHERE account = ${held.account} AND generation = ${held.generation}`,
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
export function costOf(state: AiState, act: string): ReturnType<C.AccountsForWork["costOf"]> {
  const rows = state.rows(
    sql`SELECT c.account AS account, c.ai AS ai, h.owner AS owner, COUNT(*) AS calls, SUM(c.tokens) AS tokens, SUM(c.tokens IS NULL) AS untold, c.cost AS cost, c.currency AS currency, MIN(c.ms) AS first
      FROM ${AI_CALL} c JOIN ${USE_HOLD} h ON h.hold = c.hold WHERE c.act = ${String(act)} GROUP BY c.account, c.ai, h.owner, c.cost, c.currency ORDER BY first, c.account, c.ai`,
  );
  return totalsOf(rows, (row) => `${row.account} ${row.ai}`).map(({ row, totals }) => ({
    account: row.account as C.AiAccountId,
    payer: ownerOf(String(row.owner)),
    ai: row.ai as C.AiId,
    totals,
  }));
}
