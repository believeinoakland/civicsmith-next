// Whose account pays for a step, by which AI, and with how much room. Everything is judged from the tables with nothing
// awaited in between, so the room answered is held before another step can ask.
import type { AiPart, Figure, PartResult } from "@civicsmith/found-ai-gate";
import type { PositionCode, ProjectId } from "@civicsmith/kernel-authority";
import type { ForTeam } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { wake } from "./access.ts";
import { type Account, healthOf, lineOf, liveAccount, servedBy } from "./account.ts";
import { Catalog, type Form, isAsked, judgeShipped, type ServingView } from "./catalog.ts";
import { type Days, daysFor, instantOf } from "./days.ts";
import { estimateFor, together, typicalCost } from "./estimates.ts";
import { type Against, against, againstLoan, covers, freeLeft, isMeasurable, unitOf } from "./limits.ts";
import { isLentFor, loanTo } from "./loans.ts";
import { boundBy, type Decimal, decimal, isAbove, least, moneyOf, plain, ZERO } from "./money.ts";
import { reasonsOn, type Terms, termsFor } from "./offers.ts";
import { accept, refuse } from "./outcome.ts";
import { isSession, keyOf, memberOf, namedTo, ownerOf, ownersNow, placeIn, placeOf, sameOwner } from "./owners.ts";
import { sequenceFor } from "./ranking.ts";
import { keptNow, setting } from "./settings.ts";
import { flag, said, whole } from "./shapes.ts";
import type { AiState, Put } from "./state.ts";
import { END_USER, TOLD, USE_HOLD } from "./tables.ts";
import { ASKED_PARTS, ID_MAX, isAtGateway } from "./words.ts";

/** How long a step's room is held where nothing ends it: longer than a step of several slow calls, and short enough
 *  that one cut short does not keep its room for long. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
const HOLD_MS = 30 * 60_000;

/** A piece of work as an account is judged for it. */
export type Work = {
  /** Whose use it is counted as: the member whose act it is, or no one. */
  readonly member: Actor | null;
  /** The member told, whose own checks bind it; `null` where the paying account's owners stand for it. */
  readonly answers: Actor | null;
  readonly act: string;
  readonly part: AiPart;
  readonly use: C.AiUse;
  readonly project: ProjectId | null;
  /** Whether it is done with nobody there who asked for it. */
  readonly isUnattended: boolean;
  readonly room: Omit<C.Room, "money">;
};

/** What judging needs, read once for the call. */
type Bench = {
  readonly state: AiState;
  readonly catalog: Catalog;
  readonly days: Days;
  readonly terms: Terms;
};

type Refusal<Code extends string = C.ChooseCode> = {
  readonly ok: false;
  readonly code: Code;
} & C.ChooseDetail;

type Serves = { readonly ok: true; readonly held: Account; readonly view: ServingView; readonly room: C.Room };
/** Why work goes on past an account that cannot serve it, where it does though it is the first. */
type Passes = "limit" | "free_amount_used" | "no_credit" | "no_ai_offered" | "unattended_ruled_out";
type Cannot = Refusal & { readonly passes: Passes | null };

type NoRoom = "limit_reached" | "free_amount_used" | "room_taken" | "money_not_measurable";
const PASSED_AS: { readonly [C in NoRoom]: Passes | null } = {
  limit_reached: "limit",
  free_amount_used: "free_amount_used",
  room_taken: null,
  money_not_measurable: null,
};

// ---- one account ----

/** Judges one account for a piece of work: its own state first, then its AIs, then its provider, then its limits. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export function judge(bench: Bench, held: Account, work: Work): Serves | Cannot {
  const { state, catalog, terms } = bench;
  const cannot = (code: C.ChooseCode, detail: C.ChooseDetail = {}, passes: Cannot["passes"] = null): Cannot => ({
    ok: false,
    code,
    account: held.account,
    payer: held.owner,
    ...detail,
    passes,
  });
  if (!held.isOn) return cannot("account_off");
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  if (held.stop !== null) return cannot("account_stopped");
  if (held.connection !== "held" && held.connection !== "not_needed") return cannot("not_connected");
  if (!isWarningAccepted(catalog, held)) return cannot("warning_unaccepted");
  if (!pays(held, work)) return cannot("use_switched_off");
  if (work.isUnattended) {
    const words = catalog.ruledOutOn(held);
    if (words !== null)
      return cannot("unattended_ruled_out", { ruledOut: [{ account: held.account, words }] }, "unattended_ruled_out");
  }

  const served = servedBy(catalog, held).map((view) => ({
    view,
    why: reasonsOn(catalog, view, work.part, terms, held),
  }));
  const offered = served.flatMap(({ view, why }) => (why.length === 0 && isAsked(view) ? [view] : []));
  const prefers =
    work.member === null ? null : setting(state, { kind: "member", member: work.member }, "prefers")?.value;
  // canon:62q7rj — Your AI
  const view = offered.find((one) => one.ai === prefers) ?? offered[0];
  if (view === undefined)
    return cannot(
      "no_ai_offered",
      { notOffered: served.map(({ view: one, why }) => ({ ai: one.ai, why })) },
      "no_ai_offered",
    );

  const health = healthOf(held, state.nowMs());
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  if (health.state === "down") return cannot("provider_down");
  if (health.state === "no_credit") return cannot("no_credit", {}, "no_credit");
  if (health.state === "at_provider_limit") return cannot("limit_reached", { until: health.until }, "limit");

  const room = roomFor(bench, held, view, work);
  return "code" in room ? cannot(room.code, room.detail, PASSED_AS[room.code]) : { ok: true, held, view, room };
}

// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export function isWarningAccepted(catalog: Catalog, held: Account): boolean {
  const warning = catalog.plan(held.plan)?.trainsOnContent ?? null;
  return warning === null || warning.version === held.warning?.version;
}

/** Whether an account pays for a use: for both the part and, where nobody asked at that moment, that use. */
function pays(held: Account, { part, use }: Work): boolean {
  if (part === "explore" || use === "explore" || use === "connection_test") return true;
  return held.uses[part] && held.uses[use];
}

/** The room a step may take within what the limits that stop leave, or which limit leaves none. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export function roomFor(
  { state, catalog, days }: Bench,
  held: Account,
  view: ServingView,
  work: Work,
): C.Room | { readonly code: NoRoom; readonly detail: C.ChooseDetail } {
  let { tokens, calls } = work.room;
  const most = boundBy(view.prices(held.plan), "most", tokens, calls);
  let money: C.Money | null = null;
  let taken: C.ChooseDetail | null = null;
  /** The money a step may take where so much is left, or less if another limit has said so. */
  const holdTo = (free: Decimal, currency: string): void => {
    const wants = most ?? typicalCost(state, catalog, view, held.plan, work.part, currency);
    const part = wants === null ? free : least(decimal(wants.amount), free);
    money = moneyOf(money === null ? part : least(decimal(money.amount), part), currency);
  };
  const given = freeLeft(state, catalog, held);
  if (given !== null) {
    const { isReached, free, currency, until } = given;
    if (!isMeasurable(catalog, held, { currency })) return { code: "money_not_measurable", detail: {} };
    if (isReached) return { code: "free_amount_used", detail: { until } };
    if (!isAbove(free, ZERO)) taken = { until };
    holdTo(free, currency);
  }
  type Binds = {
    readonly limit: NonNullable<C.ChooseDetail["limit"]>;
    readonly amount: C.Amount;
    readonly stands: () => Against;
  };
  const binding = held.limits
    .filter((limit) => limit.does === "stop" && covers(limit, work.use))
    // A limit on each member's use says nothing of work that is no member's.
    .filter((limit) => limit.counts === "everyone" || work.member !== null)
    .map(
      ({ covers: what, counts, per, ...limit }): Binds => ({
        limit: { covers: what, counts, per },
        amount: limit.amount,
        stands: () => against(state, held, { covers: what, counts, per, ...limit }, days, work.member),
      }),
    );
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  const loan = isLentFor(held, work) && work.project !== null ? loanTo(state, held, work.project) : null;
  if (loan !== null)
    binding.push({
      limit: { covers: "all", counts: "everyone", per: loan.limit.per },
      amount: loan.limit.amount,
      stands: () => againstLoan(state, held, loan, days),
    });
  for (const { limit, amount, stands } of binding) {
    const detail: C.ChooseDetail = { limit };
    const unit = unitOf(amount);
    if (!isMeasurable(catalog, held, unit)) return { code: "money_not_measurable", detail };
    const { isReached, free } = stands();
    if (isReached) return { code: "limit_reached", detail };
    if (unit === "tokens") tokens = Math.min(tokens, Math.floor(Number(plain(free))));
    else if (unit === "calls") calls = Math.min(calls, Number(plain(free)));
    else holdTo(free, unit.currency);
    if (!isAbove(free, ZERO)) taken ??= detail;
  }
  return taken !== null ? { code: "room_taken", detail: taken } : { tokens, calls, money };
}

// ---- whose account ----

/** Who was given the act's latest step, where it had one. */
function stepBefore(state: AiState, act: string): Pick<Account, "account" | "owner"> | null {
  const row = state.row(
    sql`SELECT account, owner FROM ${USE_HOLD} WHERE act = ${act} ORDER BY made_ms DESC, rowid DESC LIMIT 1`,
  );
  return row === null ? null : { account: row.account as C.AiAccountId, owner: ownerOf(String(row.owner)) };
}

/** Whether a recipient may be sent the work: the member it is for was told of it, or, for work of no one member's, one
 *  of the paying account's owners. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export function isTold(state: AiState, { answers }: Work, payer: C.AccountOwner, to: C.Recipient): boolean {
  const who = answers === null ? ownersNow(state, payer) : [answers];
  return who.some(
    (member) =>
      state.row(
        sql`SELECT 1 AS held FROM ${TOLD} WHERE member = ${member} AND provider = ${to.provider} AND host = ${to.host}`,
      ) !== null,
  );
}

/** What ends the search wherever along the accounts it is met. */
const ENDS: ReadonlySet<C.ChooseCode> = new Set(["use_switched_off", "provider_down", "room_taken"]);

type Decided = Serves & { readonly movedFrom: C.Chosen["movedFrom"] };
type Along = {
  readonly list: readonly Account[];
  readonly passed: ReadonlyMap<string, Passes>;
  /** Those among the accounts met whose provider rules the work out, with its words. */
  readonly ruledOut: RuledOut;
  readonly end: Serves | Cannot | null;
};
type RuledOut = NonNullable<C.ChooseDetail["ruledOut"]>;
type Asked = { readonly agreed: readonly C.AccountOwner[]; readonly instead: C.AiAccountId | null };

/** Goes along the accounts available to the account that serves, and answers it with the accounts it passed, or why
 *  none does. Past the first, an account that cannot serve for whatever cause is not available, save one whose owner has
 *  switched the use off, which refuses it; one whose provider is down, which the member is told of; and one whose limits'
 *  room steps under way hold, which waits. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
function along(bench: Bench, work: Work): Along {
  const list = sequenceFor(bench.state, work);
  const passed = new Map<string, Passes>();
  const ruledOut: RuledOut[number][] = [];
  let first: Cannot | null = null;
  for (const held of list) {
    const judged = judge(bench, held, work);
    if (judged.ok) return { list, passed, ruledOut, end: judged };
    ruledOut.push(...(judged.ruledOut ?? []));
    if (judged.passes !== null) passed.set(held.account, judged.passes);
    else if (first === null || ENDS.has(judged.code)) return { list, passed, ruledOut, end: judged };
    first ??= judged;
  }
  return { list, passed, ruledOut, end: first };
}

/** Decides who serves a step, holding nothing. Whatever refuses it, every account passed since its provider rules the
 *  work out is told of, with that provider's words. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export function decide(bench: Bench, work: Work, asked: Asked): Decided | Refusal {
  const met = along(bench, work);
  const decided = decideAmong(bench, work, asked, met);
  if (decided.ok) return decided;
  // The account a member picked instead may be such a one too, and not have been met on the way.
  const picked = (decided.ruledOut ?? []).filter(({ account }) => !met.ruledOut.some((one) => one.account === account));
  const ruledOut = [...met.ruledOut, ...picked];
  return ruledOut.length === 0 ? decided : { ...decided, ruledOut };
}

function decideAmong(
  bench: Bench,
  work: Work,
  { agreed, instead }: Asked,
  { list, passed, end }: Along,
): Decided | Refusal {
  const { state, catalog } = bench;
  const [first] = list;
  if (first === undefined || end === null) return { ok: false, code: "no_account" };
  let serves: Serves;
  if (instead === null) {
    if (!end.ok) return withoutPasses(end);
    serves = end;
  } else {
    const down = !end.ok && end.code === "provider_down" ? end.account : undefined;
    const picked = down === undefined || down === instead ? undefined : list.find((held) => held.account === instead);
    if (picked === undefined) return { ok: false, code: "pick_not_open" };
    const judged = judge(bench, picked, work);
    if (!judged.ok) return withoutPasses(judged);
    serves = judged;
  }

  const { held, view } = serves;
  const before = stepBefore(state, work.act);
  // Who paid for the act so far, or who pays first where nothing of it was done yet.
  const from = before ?? first;
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  if (!sameOwner(held.owner, from.owner) && !agreed.some((owner) => sameOwner(owner, held.owner))) {
    // canon:m8v6tg — A refusal never names a project the caller cannot see
    const payer = namedTo(state, work.member, from.owner);
    return {
      ok: false,
      code: "payer_not_agreed",
      account: from.account,
      ...(payer === null ? {} : { payer }),
      next: {
        account: held.account,
        payer: held.owner,
        adds: estimateFor(state, catalog, view, held.plan, work.part),
      },
    };
  }
  if (!isTold(state, work, held.owner, view.recipient))
    return {
      ok: false,
      code: "recipient_not_told",
      account: held.account,
      payer: held.owner,
      recipient: view.recipient,
    };
  return {
    ...serves,
    movedFrom:
      from.account === held.account
        ? null
        : {
            account: from.account,
            why: passed.get(from.account) ?? (isDown(state, from.account) ? "down" : "changed"),
          },
  };
}

function isDown(state: AiState, account: C.AiAccountId): boolean {
  const held = liveAccount(state, account);
  return held !== null && healthOf(held, state.nowMs()).state === "down";
}

function withoutPasses({ passes: _, ...refusal }: Cannot): Refusal {
  return refusal;
}

// ---- before any account ----

/** What the seam asked, read as this package judges it, or `null` where it is malformed. */
function workOf(ctx: CallContext, asked: C.UseAsked): Work | null {
  const { part, use, act, project, room } = asked;
  const isPart = ASKED_PARTS.includes(part);
  if (!isPart || (use !== part && use !== "standing" && use !== "suggestion" && use !== "reply")) return null;
  if (!isRoom(room) || said(ID_MAX)(act) === undefined || flag(asked.present) === undefined) return null;
  const member = asked.for === ("team" satisfies ForTeam) ? null : asked.for;
  const isUnattended = use === "standing" || !isAttended(ctx, asked.present);
  const upTo = { tokens: room.tokens, calls: room.calls };
  return { member, answers: member, act, part, use, project, isUnattended, room: upTo };
}

/** Whether a call has a person there behind it, by its caller's word. The scheduler's has none, whatever is said. */
export const isAttended = (ctx: CallContext, present: boolean): boolean => present && ctx.class !== "scheduler";

export const isRoom = (room: Omit<C.Room, "money">): boolean =>
  whole(1)(room?.tokens) !== undefined && whole(1)(room?.calls) !== undefined;

/** What had to be waited for before a step is judged: the member's place in its project, the team's days, and the
 *  list. Whatever is judged is read after it, in one go. */
type Ready = { readonly place: Outcome<unknown, PositionCode>; readonly days: Days };

export async function ready(state: AiState, ctx: CallContext, work: Pick<Work, "project" | "member">): Promise<Ready> {
  const place = await placeFor(state, ctx, work);
  const days = await daysFor(state, ctx);
  await judgeShipped(state);
  return { place, days };
}

async function placeFor(
  state: AiState,
  ctx: CallContext,
  { project, member }: Pick<Work, "project" | "member">,
): Promise<Outcome<unknown, PositionCode>> {
  if (project === null) return accept(true);
  if (member === null)
    return ctx.sight.projects === "all" || ctx.sight.projects.includes(project)
      ? accept(true)
      : refuse("project_absent");
  return isSession(ctx) ? placeIn(state, ctx, project) : placeOf(state, project, member);
}

/** What refuses a step whichever account would pay: what the team keeps from AI, whose work it is, their place in the
 *  project, what the project keeps, and suggestions they did not switch on. A project's keeping away is said only once
 *  the member is known to have joined it. */
// canon:50n2r8 — Keep-away binds every account
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function barred(state: AiState, ctx: CallContext, work: Work, { place }: Ready): Refusal | null {
  const no = (code: C.ChooseCode): Refusal => ({ ok: false, code });
  const kept = keptNow(state);
  if (kept === null) return no("keep_away_unreadable");
  if (kept.team) return no("team_kept_away");
  const { member, project } = work;
  if (ctx.class === "interface" ? member !== ctx.caller || !isSession(ctx) : ctx.class === "stranger")
    return no("member_not_served");
  if (member !== null && !memberOf(state, member).active) return no("member_not_served");
  if (!place.ok) return no(place.code);
  if (project !== null && kept.projects.includes(project)) return no("project_kept_away");
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  if (work.use === "suggestion" && (member === null || !wantsSuggestions(state, member))) return no("suggestions_off");
  return null;
}

// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export const wantsSuggestions = (state: AiState, member: Actor): boolean =>
  setting(state, { kind: "member", member }, "suggestions")?.value === true;

export const benchOf = (state: AiState, days: Days, work: Pick<Work, "project" | "answers">): Bench => ({
  state,
  catalog: new Catalog(state),
  days,
  terms: termsFor(state, work.project, work.answers),
});

// ---- holding ----

/** The name a member goes by with a provider, drawn when it is first needed. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
function endUser(state: AiState, put: Put, member: Actor | null, provider: C.AiProviderId): C.EndUserId | null {
  if (member === null) return null;
  const row = state.row(sql`SELECT name FROM ${END_USER} WHERE member = ${member} AND provider = ${provider}`);
  if (row !== null) return row.name as C.EndUserId;
  const name = state.draw("user") as C.EndUserId;
  put(sql`INSERT INTO ${END_USER} (member, provider, name) VALUES (${member}, ${provider}, ${name})`);
  return name;
}

/** The door a call under an account's key goes by, or `null` where the gateway adds none or the list names none. */
const doorOf = (catalog: Catalog, { plan, way }: Account): C.Chosen["door"] =>
  isAtGateway(way) ? (catalog.plan(plan)?.keyDoor ?? null) : null;

/** What a step was given to ask its AI by, as its hold keeps it: once the account asks it otherwise, what the account
 *  presents no longer fits what the step would send. */
export const askedAs = (catalog: Catalog, held: Account, form: Form | null): string | null =>
  form === null ? null : JSON.stringify([form.adapter.name, doorOf(catalog, held)]);

/** How often an AI raised what was not there, from how often what it raised was: the same counts seen from the other
 *  side, and the interval turned with them. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
function falseAlarmsIn({ figures, matters, tested }: PartResult): C.FalseAlarms | null {
  const turned = (right: Figure | undefined): Figure | null =>
    right === undefined || right.of === 0
      ? null
      : { met: right.of - right.met, of: right.of, low: 1 - right.high, high: 1 - right.low };
  const alarms = { invented: turned(figures.true_alarms), matters: turned(matters.true_alarms) };
  return tested === null || (alarms.invented === null && alarms.matters === null) ? null : { ...alarms, tested };
}

/** Records a step's room on an account, and answers what the step may use. */
export function hold(
  { state, catalog }: Bench,
  ctx: CallContext,
  work: Work,
  { held, view, room }: Serves,
  movedFrom: C.Chosen["movedFrom"],
  also: (put: Put) => void = () => undefined,
): C.Chosen {
  const id = state.draw("hold") as C.UseHoldId;
  const found = view.form.part(work.part);
  const now = state.nowMs();
  const prices = catalog.plan(held.plan)?.money === "none" ? null : view.prices(held.plan);
  // Kept whether or not a limit in money stands now, for one set later counts what this step's calls leave unstated.
  const money =
    room.money ??
    boundBy(prices, "most", room.tokens, room.calls) ??
    typicalCost(state, catalog, view, held.plan, work.part, null);
  const user = state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${USE_HOLD} (hold, account, owner, member, made_by, act, part, use, project, ai, plan, names, prices, made_ms, lapses_ms, tokens, calls, money, currency, unattended, asked_by)
        VALUES (${id}, ${held.account}, ${keyOf(held.owner)}, ${work.member}, ${ctx.caller}, ${work.act}, ${work.part}, ${work.use}, ${work.project}, ${view.ai}, ${held.plan},
          ${JSON.stringify(view.names)}, ${prices === null ? null : JSON.stringify(prices)}, ${now}, ${now + HOLD_MS}, ${room.tokens}, ${room.calls}, ${money?.amount ?? null}, ${money?.currency ?? null}, ${work.isUnattended ? 1 : 0}, ${askedAs(catalog, held, view.form)})`,
    );
    also(put);
    return endUser(state, put, work.member ?? work.answers, view.recipient.provider);
  });
  return {
    hold: id,
    account: held.account,
    payer: held.owner,
    ai: view.ai,
    aiName: view.name,
    model: view.model,
    adapter: view.form.adapter,
    address: view.address,
    door: doorOf(catalog, held),
    recipient: view.recipient,
    endUser: user,
    partLimits: found.limits,
    falseAlarms: falseAlarmsIn(found),
    room,
    lapses: instantOf(now + HOLD_MS),
    movedFrom,
  };
}

/** Has the alarm set where a step was held in a project, whose name the upkeep takes out once the project is purged. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function wakeFor(state: AiState, project: ProjectId | null): Promise<void> {
  if (project !== null) await wake(state);
}

// ---- what the seam asks ----

// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export async function choose(
  state: AiState,
  ctx: CallContext,
  asked: C.UseAsked,
): Promise<Outcome<C.Chosen, C.ChooseCode, C.ChooseDetail>> {
  const work = workOf(ctx, asked);
  if (work === null) return refuse("arguments_malformed", {});
  const waited = await ready(state, ctx, work);
  const refused = barred(state, ctx, work, waited);
  if (refused !== null) return refused;
  const bench = benchOf(state, waited.days, work);
  const decided = decide(bench, work, asked);
  if (!decided.ok) return decided;
  const chosen = hold(bench, ctx, work, decided, decided.movedFrom);
  await wakeFor(state, work.project);
  return accept(chosen);
}

// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export async function others(state: AiState, ctx: CallContext, asked: C.UseAsked) {
  const work = workOf(ctx, asked);
  if (work === null) return [];
  const waited = await ready(state, ctx, work);
  if (barred(state, ctx, work, waited) !== null) return [];
  const bench = benchOf(state, waited.days, work);
  const { list, end } = along(bench, work);
  if (end === null || end.ok || end.code !== "provider_down" || end.account === undefined) return [];
  const down = end.account;
  return list.flatMap((held) => {
    if (held.account === down) return [];
    const judged = judge(bench, held, work);
    if (!judged.ok) return [];
    const { view } = judged;
    return [
      {
        account: lineOf(bench.catalog, held),
        ai: view.ai,
        adds: estimateFor(state, bench.catalog, view, held.plan, work.part),
        recipientToTell: isTold(state, work, held.owner, view.recipient) ? null : view.recipient,
      },
    ];
  });
}

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
export async function estimate(
  state: AiState,
  ctx: CallContext,
  steps: readonly { readonly asked: C.UseAsked; readonly times: number }[],
): Promise<C.ActEstimate> {
  const known: Parameters<typeof together>[0][number][] = [];
  const notEstimated: number[] = [];
  const notServed: C.ActEstimate["notServed"][number][] = [];
  for (const [step, { asked, times }] of steps.entries()) {
    const work = workOf(ctx, asked);
    if (work === null || whole(1)(times) === undefined) {
      notServed.push({ step, code: "arguments_malformed" });
      continue;
    }
    const waited = await ready(state, ctx, work);
    const bench = benchOf(state, waited.days, work);
    const decided = barred(state, ctx, work, waited) ?? decide(bench, work, asked);
    if (!decided.ok) {
      const { code, ruledOut } = decided;
      notServed.push(ruledOut === undefined ? { step, code } : { step, code, ruledOut });
      continue;
    }
    const one = estimateFor(state, bench.catalog, decided.view, decided.held.plan, work.part);
    if (one.known) known.push({ estimate: one, times });
    else notEstimated.push(step);
  }
  return { estimate: together(known), notEstimated, notServed };
}
