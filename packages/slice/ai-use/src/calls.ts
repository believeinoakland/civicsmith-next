// What a call goes out with, judged again right before it, and what a call made, a provider's trouble and a step's end
// leave behind. What they did to the account is written in the same transaction.
import type { ProjectId } from "@civicsmith/kernel-authority";
import { type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { askedAs, HOLD_MS, isAttended } from "./choose.ts";
import { instantOf } from "./instants.ts";
import {
  costBy,
  type Decimal,
  decimal,
  isAbove,
  lessOrZero,
  METERED,
  type MeteredUse,
  money,
  moneyOf,
  mostAt,
  plus,
  tokensOf,
  ZERO,
} from "./money.ts";
import { accept, refuse } from "./outcome.ts";
import { isActive, payerOf } from "./owners.ts";
import { json, jsonOrNull, MACHINE, textOrNull } from "./running.ts";
import { onPlan } from "./serving.ts";
import { either, flag, oneOf, orNull, type Read, record, said, text, whole } from "./shapes.ts";
import { actsFor, namedTo } from "./standing.ts";
import type { UseState } from "./state.ts";
import { AI_CALL, USE_HOLD } from "./tables.ts";
import { totalsOf } from "./totals.ts";
import { ID_MAX, id } from "./words.ts";

/** A step's hold, as its row keeps it. */
type Hold = {
  readonly id: C.UseHoldId;
  readonly account: Accounts.AiAccountId;
  readonly payer: Accounts.AccountOwner | null;
  readonly member: Actor | null;
  /** The member a look through limited documents is for; `null` for any other step. */
  readonly whose: Actor | null;
  readonly madeBy: Actor;
  readonly part: Accounts.WorkToPay["part"];
  readonly use: Accounts.AiUse;
  readonly project: ProjectId | null;
  readonly ai: Catalog.AiId;
  readonly plan: Catalog.AiPlanId;
  readonly isUnattended: boolean;
  /** What the step was given to ask its AI by (`askedAs`). */
  readonly askedBy: string;
  readonly row: Row;
};

function holdOf(state: UseState, id: unknown): Hold | null {
  if (typeof id !== "string") return null;
  const row = state.row(sql`SELECT * FROM ${USE_HOLD} WHERE hold = ${id}`);
  return row === null
    ? null
    : {
        id: row.hold as C.UseHoldId,
        account: row.account as Accounts.AiAccountId,
        payer: payerOf(row.owner),
        member: textOrNull<Actor>(row.member),
        whose: textOrNull<Actor>(row.whose),
        madeBy: row.made_by as Actor,
        part: row.part as Accounts.WorkToPay["part"],
        use: row.use as Accounts.AiUse,
        project: textOrNull<ProjectId>(row.project),
        ai: row.ai as Catalog.AiId,
        plan: row.plan as Catalog.AiPlanId,
        isUnattended: Number(row.unattended) === 1,
        askedBy: String(row.asked_by),
        row,
      };
}

const openHold = (state: UseState, id: unknown): Hold | null => {
  const held = holdOf(state, id);
  return held === null || held.row.ended_at !== null || Number(held.row.lapses_ms) <= state.nowMs() ? null : held;
};

// ---- what an account presents ----

type CredentialCode =
  | C.HoldAbsent
  | Accounts.AccountAbsent
  | Accounts.AccountStopped
  | "team_kept_away"
  | "keep_away_unreadable"
  | C.ProjectKeptAway
  | Accounts.NotConnected
  | "seal_key_missing"
  | "secret_unreadable"
  | C.NoAiOffered
  | C.UnattendedRuledOut;
type CredentialDetail = Pick<C.ChooseDetail, "ruledOut">;

/** Who presents a hold: whom they act for, and whether a person is there behind the call. */
type Presenting = { readonly by: Actor | "scheduler" | null; readonly isAttended: boolean };

/** A step as it stands now: the work it is, and the account that serves it. */
type Serving = { readonly work: Accounts.WorkToPay; readonly pay: Accounts.AccountToPay };

/** Whose step it is: the member whose act it was, or the one whose own account explores their own question, which is
 *  counted as nobody's; `null` for no one's. */
const whoseStep = ({ member, payer }: Hold): Actor | null => member ?? (payer?.kind === "member" ? payer.member : null);

/** Judges again what may have changed since a hold was given. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:g9d4dd — A member's own subscription serves only that member
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
function stillServes(
  state: UseState,
  { by, isAttended }: Presenting,
  id: C.UseHoldId,
): Outcome<Serving, CredentialCode, CredentialDetail> {
  const catalog = state.catalog.now();
  const held = openHold(state, id);
  // A session and a run are given nothing for the step of a member they do not act for; the scheduler acts for no one.
  if (held === null) return refuse("hold_absent");
  const whose = whoseStep(held);
  // A look through limited documents is nobody's asking: no session and no run presents it, its holder's among them.
  if (held.whose !== null && (by !== "scheduler" || !isActive(state, held.whose))) return refuse("hold_absent");
  if (by !== "scheduler" && whose !== null && whose !== by) return refuse("hold_absent");
  const { payer, project, part, use } = held;
  const member = held.member ?? held.whose;
  // A purged project's account went with it, whether or not its row is cleared yet.
  if (payer === null || (payer.kind === "project" && state.given.projects(payer.project) === null))
    return refuse("account_absent");
  const work = { member, project, part, use, unattended: held.isUnattended || !isAttended };
  // The upkeep takes a purged project's name out of the step, and the loan by which it paid went with the project.
  const pay = state.accounts.forWork(held.account, work);
  if (pay === null) return refuse("account_absent");
  // Its owner's switching it or a use off, or a warning that changed, ends no step under way.
  const kept = (what: Accounts.AccountToPay["keptBy"][number]["by"]) => pay.keptBy.find(({ by }) => by === what);
  if (kept("stopped") !== undefined) return refuse("account_stopped");
  if (catalog.plan(pay.line.plan) === null || catalog.ai(held.ai) === null) return refuse("no_ai_offered");
  // Connected again in another way, or asked by a newer list through another adapter, the account presents what does not
  // fit the request this step would make.
  // canon:251ejq — One adapter per provider, with plans, prices and models held as data
  const form = catalog.asked(onPlan(pay)).find((one) => one.ai === held.ai)?.form ?? null;
  if (form === null || askedAs(catalog, pay, form) !== held.askedBy) return refuse("no_ai_offered");
  // The same adapter may be asked for in a later version than this release has.
  if (!form.servable) return refuse("no_ai_offered");
  // A connection's test sends none of the material that is kept away.
  if (use !== "connection_test") {
    const away = state.keptNow();
    if (away === null) return refuse("keep_away_unreadable");
    if (away.team) return refuse("team_kept_away");
    if (project !== null && away.projects.includes(project)) return refuse("project_kept_away");
  }
  const ruledOut = kept("unattended_ruled_out");
  if (ruledOut?.by === "unattended_ruled_out")
    return refuse("unattended_ruled_out", { ruledOut: [{ account: held.account, words: ruledOut.words }] });
  return kept("not_connected") === undefined ? accept({ work, pay }) : refuse("not_connected");
}

// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export async function credential(
  state: UseState,
  ctx: CallContext,
  id: C.UseHoldId,
  present: boolean,
): Promise<Outcome<C.CallAllowed, CredentialCode, CredentialDetail>> {
  const by = ctx.class === "scheduler" ? "scheduler" : await actsFor(state, ctx);
  const presenting: Presenting = { by, isAttended: isAttended(ctx, present) };
  await state.accounts.ready();
  await state.catalog.ready();
  const first = stillServes(state, presenting, id);
  if (!first.ok) return first;
  const { work, pay } = first.value;
  const presented = await state.accounts.presents(ctx, pay.line.account, work);
  // What was waited for may have taken long enough for the account to be stopped, kept from, removed or connected again.
  const now = stillServes(state, presenting, id);
  if (!now.ok) return now;
  const { connecting } = presented.ok ? presented.value : pay;
  if (now.value.pay.connecting !== connecting) return credential(state, ctx, id, present);
  if (presented.ok) {
    // The room is held for as long as the call may last, though the step has gone on for a while.
    // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
    state.write(ctx.caller, (put) =>
      put(
        sql`UPDATE ${USE_HOLD} SET lapses_ms = MAX(lapses_ms, ${state.nowMs() + HOLD_MS}), told_looks = COALESCE(told_looks, ${presented.value.opening === null ? null : 1}) WHERE hold = ${id}`,
      ),
    );
    return presented;
  }
  // The account serves the step still, so the call is not one the step was given for.
  return refuse(presented.code === "account_absent" ? "hold_absent" : presented.code);
}

// ---- what a call may take ----

/** What a call cost by what was counted of it, in one currency; `null` where that was not told. */
function countedCost(state: UseState, hold: C.UseHoldId, call: string, currency: string): Decimal | null {
  const row = state.row(
    sql`SELECT cost FROM ${AI_CALL} WHERE hold = ${hold} AND call = ${call} AND currency = ${currency}`,
  );
  return row === null || row.cost === null ? null : decimal(String(row.cost));
}

// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export function fits(
  state: UseState,
  id: C.UseHoldId,
  room: C.Room,
  made: readonly C.CallHeld[],
  { reads, writes, searches, opens }: C.CallWanted,
): ReturnType<C.AccountsForWork["fits"]> {
  const held = openHold(state, id);
  if (held === null) return refuse("hold_absent");
  const answers = opens ? 2 : 1;
  const tokens = made.reduce((left, one) => left - one.reads - one.writes, room.tokens) - reads;
  if (made.length >= room.calls || tokens <= 0) return refuse("room_taken");
  const byTokens = Math.max(1, Math.min(writes, Math.floor(tokens / answers)));
  if (room.money === null) return accept({ writes: byTokens, searches });

  const { amount, currency } = room.money;
  const prices = jsonOrNull<readonly Catalog.PriceLine[]>(held.row.prices);
  let spent = ZERO;
  for (const one of made) {
    const cost = countedCost(state, id, one.call, currency) ?? mostAt(prices, one.reads, currency)?.whole(one) ?? null;
    // What nobody can tell the cost of may have taken all there was.
    if (cost === null) return refuse("room_taken");
    spent = plus(spent, cost);
  }
  const left = lessOrZero(decimal(amount), spent);
  if (!isAbove(left, ZERO)) return refuse("room_taken");
  const at = mostAt(prices, reads, currency);
  if (at === null) return accept({ writes: byTokens, searches });
  const afterReading = lessOrZero(left, at.reading);
  // As much is kept for what it writes as its searches may take.
  const bySearch = Math.min(searches, Math.floor(at.searchesFor(afterReading) / 2));
  const byMoney = Math.floor(at.writesFor(lessOrZero(afterReading, at.searching(bySearch))) / answers);
  return byMoney < 1 ? refuse("room_taken") : accept({ writes: Math.min(byTokens, byMoney), searches: bySearch });
}

// ---- a call made ----

const metered: Read<MeteredUse> = record<{ -readonly [M in Catalog.Metered]: number | null }>({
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
  connecting: whole(1),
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
  state: UseState,
  given: C.CallMade,
): Outcome<{ readonly stopped: boolean; readonly otherModel: boolean }, Catalog.ArgumentsMalformed | C.HoldAbsent> {
  const made = callMade(given);
  if (made === undefined) return refuse("arguments_malformed");
  const held = holdOf(state, made.hold);
  if (held === null) return refuse("hold_absent");
  const latest = state.accounts.latestConnecting(held.account);
  if (latest !== null && made.connecting > latest) return refuse("arguments_malformed");
  const before = state.row(sql`SELECT * FROM ${AI_CALL} WHERE hold = ${made.hold} AND call = ${made.call}`);
  const use = before === null ? made.metered : filled(json(before.metered), made.metered);
  const wasStated = before !== null && before.cost_by === "stated";
  const inMoney = textOrNull(held.row.currency);
  // What took nothing cost nothing, whether or not a price is known, in the money that its step's room is told in.
  const isNothing = inMoney !== null && METERED.every((one) => use[one] === 0);
  const priced = isNothing ? moneyOf(ZERO, inMoney) : costBy(jsonOrNull(held.row.prices), use);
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
      sql`INSERT INTO ${AI_CALL} (hold, call, account, member, whose, act, use, ai, ms, metered, tokens, cost, currency, cost_by, answered_by, other_model, ended, charged)
        VALUES (${made.hold}, ${made.call}, ${held.account}, ${held.member}, ${held.whose}, ${held.row.act ?? null}, ${held.use}, ${held.ai}, ${Date.parse(at)}, ${JSON.stringify(use)}, ${tokensOf(use)},
          ${cost?.amount ?? null}, ${cost?.currency ?? null}, ${costFrom}, ${answeredBy}, ${otherModel ? 1 : 0}, ${made.ended}, ${charged})
        ON CONFLICT (hold, call) DO UPDATE SET metered = excluded.metered, tokens = excluded.tokens, cost = excluded.cost, currency = excluded.currency,
          cost_by = excluded.cost_by, answered_by = excluded.answered_by, other_model = excluded.other_model, charged = excluded.charged`,
    );
    const { account, use: kind } = held;
    const { connecting, ended, opening } = made;
    if (opening !== null)
      state.accounts.noteOpening(put.tx, {
        ...opening,
        // One sent by the release before may be reported to this one, and said nothing of those looks.
        toldOfLooks: held.row.told_looks !== null,
        account,
        connecting,
        hold: made.hold,
        call: made.call,
        at: made.at,
      });
    if (stopped) state.accounts.stopAccount(put.tx, { account, charged: cost, by: held.member ?? MACHINE });
    if (before === null)
      state.accounts.noteCall(put.tx, { account, connecting, at, ended, test: kind === "connection_test" });
  });
  return accept({ stopped, otherModel });
}

// ---- a provider's trouble ----

const troubled: Read<C.ProviderTrouble> = either<C.ProviderTrouble>(
  record<Exclude<C.ProviderTrouble, { readonly what: "limit" }>>({
    what: oneOf(["credential_refused", "no_credit", "down", "model_gone"]),
  }),
  record<Extract<C.ProviderTrouble, { readonly what: "limit" }>>({ what: oneOf(["limit"]), until: orNull(instant) }),
);

// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export function trouble(
  state: UseState,
  hold: C.UseHoldId,
  connecting: number,
  given: C.ProviderTrouble,
): Outcome<true, C.HoldAbsent> {
  const held = openHold(state, hold);
  if (held === null) return refuse("hold_absent");
  const told = troubled(given);
  if (told === undefined) throw new TypeError("ai-use: a provider's trouble is not one the contract names");
  if (whole(1)(connecting) === undefined)
    throw new TypeError("ai-use: a provider's trouble is of no connecting of an account's");
  const { account, ai, plan } = held;
  state.write(held.member ?? held.madeBy, ({ tx }) => {
    if (told.what === "model_gone") return state.catalog.modelGone(tx, { ai, plan, names: json(held.row.names) });
    const until = told.what === "limit" ? told.until : null;
    state.accounts.noteTrouble(tx, { account, connecting, what: told.what, until, by: MACHINE });
  });
  return accept(true);
}

export function end(state: UseState, hold: C.UseHoldId): void {
  const held = openHold(state, hold);
  if (held !== null)
    state.write(held.member ?? held.madeBy, (put) =>
      put(sql`UPDATE ${USE_HOLD} SET ended_at = ${state.now()} WHERE hold = ${held.id}`),
    );
}

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function costOf(state: UseState, act: string): ReturnType<C.AccountsForWork["costOf"]> {
  const rows = state.rows(
    sql`SELECT c.account AS account, c.ai AS ai, h.owner AS owner, c.member AS member, COUNT(*) AS calls, SUM(c.tokens) AS tokens, SUM(c.tokens IS NULL) AS untold, c.cost AS cost, c.currency AS currency, MIN(c.ms) AS first
      FROM ${AI_CALL} c JOIN ${USE_HOLD} h ON h.hold = c.hold WHERE c.act = ${String(act)} GROUP BY c.account, c.ai, h.owner, c.member, c.cost, c.currency ORDER BY first, c.account, c.ai`,
  );
  return totalsOf(rows, (row) => `${row.account} ${row.ai}`).map(({ row, totals }) => {
    const payer = payerOf(row.owner);
    return {
      account: row.account as Accounts.AiAccountId,
      payer: payer === null ? null : namedTo(state, textOrNull<Actor>(row.member), payer),
      ai: row.ai as Catalog.AiId,
      totals,
    };
  });
}
