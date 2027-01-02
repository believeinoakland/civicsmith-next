// Whose account pays for a step, by which AI, and with how much room. Everything is judged from the tables with nothing
// awaited in between, so the room answered is held before another step can ask.
import type { Figure, PartResult } from "@civicsmith/found-ai-gate";
import type { PositionCode, ProjectId } from "@civicsmith/kernel-authority";
import type { ForTeam } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { amountOf, type Unit, unitOf } from "./amounts.ts";
import { type Days, daysFor } from "./days.ts";
import { estimateFor, together, typicalCost } from "./estimates.ts";
import { instantOf } from "./instants.ts";
import { type Against, against, againstFree, againstLoan, covers } from "./limits.ts";
import { bears, type Decimal, decimal, least, moneyOf, mostFor, plain } from "./money.ts";
import { accept, refuse } from "./outcome.ts";
import { isActive, isSession, keyOf, payerOf, placeIn, sameOwner } from "./owners.ts";
import type { Put } from "./running.ts";
import { isAsked, onPlan, type ServingAi, servedBy } from "./serving.ts";
import { flag, said, whole } from "./shapes.ts";
import { namedTo, placeOf } from "./standing.ts";
import type { UseState } from "./state.ts";
import { END_USER, USE_HOLD } from "./tables.ts";
import { ASKED_PARTS, ID_MAX, isAtGateway, LOOK } from "./words.ts";

/** How long a step's room is held where nothing ends it: longer than a step of several slow calls, and short enough
 *  that one cut short does not keep its room for long. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const HOLD_MS = 30 * 60_000;

/** A piece of work as an account is judged for it. It is counted as the use of its `member`, but for a look through
 *  limited documents, which is that member's to have paid and is counted as nobody's (`countedTo`). */
export type Work = Accounts.WorkToPay & {
  /** The member told, whose own checks bind it; `null` where the paying account's owners stand for it. */
  readonly answers: Actor | null;
  readonly act: string;
  readonly room: Omit<C.Room, "money">;
  readonly reads: number;
  /** For a look through limited documents: every project the document is limited to, whose checks each bind the AI. */
  readonly limitedTo?: readonly ProjectId[];
};

/** Whose use a piece of work is counted as: every member's limit, every total by name and the name a provider is given
 *  go by this. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
const countedTo = ({ use, member }: Work): Actor | null => (use === LOOK ? null : member);

/** What judging needs, read once for the call. */
type Bench = {
  readonly state: UseState;
  readonly catalog: Catalog.CatalogNow;
  readonly days: Days;
};

type Refusal<Code extends string = C.ChooseCode> = {
  readonly ok: false;
  readonly code: Code;
} & C.ChooseDetail;

type Serves = {
  readonly ok: true;
  readonly pay: Accounts.AccountToPay;
  readonly view: ServingAi;
  readonly room: C.Room;
};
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

/** The code by which work is refused for what keeps an account from serving it. */
const KEPT: { readonly [B in Accounts.KeptFromServing["by"]]: C.ChooseCode } = {
  off: "account_off",
  stopped: "account_stopped",
  not_connected: "not_connected",
  warning_unaccepted: "warning_unaccepted",
  use_switched_off: "use_switched_off",
  unattended_ruled_out: "unattended_ruled_out",
};

/** Judges one account for a piece of work: what keeps it from serving first, then its AIs, then its provider, then its
 *  limits. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export function judge(bench: Bench, pay: Accounts.AccountToPay, work: Work): Serves | Cannot {
  const { state, catalog } = bench;
  const { account, owner } = pay.line;
  const cannot = (code: C.ChooseCode, detail: C.ChooseDetail = {}, passes: Cannot["passes"] = null): Cannot => ({
    ok: false,
    code,
    account,
    payer: owner,
    ...detail,
    passes,
  });
  const [kept] = pay.keptBy;
  if (kept?.by === "unattended_ruled_out")
    return cannot(kept.by, { ruledOut: [{ account, words: kept.words }] }, "unattended_ruled_out");
  if (kept !== undefined) return cannot(KEPT[kept.by]);

  const served = servedBy(catalog, pay).map((view) => ({ view, why: whyNot(catalog, pay, view.ai, work) }));
  const isTested = (ai: Catalog.AiId): boolean => work.use !== LOOK || state.given.looksTested?.(ai) === true;
  const offered = served.flatMap(({ view, why }) =>
    why.length === 0 && isAsked(view) && isTested(view.ai) ? [view] : [],
  );
  const prefers = work.member === null ? null : state.accounts.prefers(work.member);
  // canon:62q7rj — Your AI
  const view = offered.find((one) => one.ai === prefers) ?? offered[0];
  if (view === undefined)
    return cannot(
      "no_ai_offered",
      { notOffered: served.map(({ view: one, why }) => ({ ai: one.ai, why })) },
      "no_ai_offered",
    );

  const { health } = pay;
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  if (health.state === "down") return cannot("provider_down");
  if (health.state === "no_credit") return cannot("no_credit", {}, "no_credit");
  if (health.state === "at_provider_limit") return cannot("limit_reached", { until: health.until }, "limit");

  const room = roomFor(bench, pay, view, work);
  return "code" in room ? cannot(room.code, room.detail, PASSED_AS[room.code]) : { ok: true, pay, view, room };
}

/** Why an AI is not offered for a piece of work: for a look, by the checks of every project the document is limited to,
 *  each reason once. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
function whyNot(
  catalog: Catalog.CatalogNow,
  pay: Accounts.AccountToPay,
  ai: Catalog.AiId,
  { part, project, answers, limitedTo }: Work,
): readonly Catalog.NotOffered[] {
  const all = (limitedTo ?? [project]).flatMap((one) =>
    catalog.offered(ai, onPlan(pay), { part, project: one, member: answers }),
  );
  return [...new Map(all.map((why) => [JSON.stringify(why), why])).values()];
}

/** The room a step may take within what the limits that stop leave, or which limit leaves none, or too little for what
 *  the step must send. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export function roomFor(
  { state, catalog, days }: Bench,
  { line: { account, owner, plan }, limits, loan, free: given }: Accounts.AccountToPay,
  view: ServingAi,
  work: Work,
): C.Room | { readonly code: NoRoom; readonly detail: C.ChooseDetail } {
  let { tokens, calls } = work.room;
  const most = mostFor(view.prices, tokens, calls);
  let money: Catalog.Money | null = null;
  let taken: C.ChooseDetail | null = null;
  const isEnough = (left: Decimal, unit: Unit): boolean => bears(view.prices, work.reads, left, unit);
  /** The money a step may take where so much is left, or less if another limit has said so. */
  const holdTo = (free: Decimal, currency: string): void => {
    const wants = most ?? typicalCost(state, catalog, view, plan, work.part, currency);
    const part = wants === null ? free : least(decimal(wants.amount), free);
    money = moneyOf(money === null ? part : least(decimal(money.amount), part), currency);
  };
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  if (given !== null && !given.goesPast) {
    if (!given.measurable) return { code: "money_not_measurable", detail: {} };
    const { left, free, until } = againstFree(state, plan, given.most);
    const { currency } = given.most;
    if (!isEnough(left, { currency })) return { code: "free_amount_used", detail: { until } };
    if (!isEnough(free, { currency })) taken = { until };
    holdTo(free, currency);
  }
  type Binds = {
    readonly limit: NonNullable<C.ChooseDetail["limit"]>;
    readonly amount: Accounts.Amount;
    readonly measurable: boolean;
    readonly stands: () => Against;
  };
  const binding = limits
    .filter((limit) => limit.does === "stop" && covers(limit, work.use))
    // A limit on each member's use says nothing of work that is no member's.
    .filter((limit) => limit.counts === "everyone" || countedTo(work) !== null)
    .map(
      ({ measurable, ...limit }): Binds => ({
        limit: { covers: limit.covers, counts: limit.counts, per: limit.per },
        amount: limit.amount,
        measurable,
        stands: () => against(state, account, limit, days, countedTo(work)),
      }),
    );
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  if (loan !== null && work.project !== null) {
    const { limit, measurable, lender } = loan;
    const lent = { project: work.project, limit, lender };
    binding.push({
      limit: { covers: "all", counts: "everyone", per: limit.per },
      amount: limit.amount,
      measurable,
      stands: () => againstLoan(state, account, lent, days),
    });
  }
  for (const { limit, amount, measurable, stands } of binding) {
    const detail: C.ChooseDetail = { limit };
    if (!measurable) return { code: "money_not_measurable", detail };
    const { left, free } = stands();
    const unit = unitOf(amount);
    if (!isEnough(left, unit)) {
      // canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
      const isTheirs = limit.counts === "each_member" || (owner.kind === "member" && owner.member === work.member);
      const ends = instantOf(days.around(state.nowMs(), limit.per).ends);
      return {
        code: "limit_reached",
        detail: { ...detail, leaves: { most: isTheirs ? amountOf(left, unit) : null, ends } },
      };
    }
    if (unit === "tokens") tokens = Math.min(tokens, Math.floor(Number(plain(free))));
    else if (unit === "calls") calls = Math.min(calls, Number(plain(free)));
    else holdTo(free, unit.currency);
    if (!isEnough(free, unit)) taken ??= detail;
  }
  return taken !== null ? { code: "room_taken", detail: taken } : { tokens, calls, money };
}

// ---- whose account ----

/** Who was given the act's latest step, where it had one: its owner is `null` where that was a project since purged. */
function stepBefore(
  state: UseState,
  act: string,
): { readonly account: Accounts.AiAccountId; readonly owner: Accounts.AccountOwner | null } | null {
  const row = state.row(
    sql`SELECT account, owner FROM ${USE_HOLD} WHERE act = ${act} ORDER BY made_ms DESC, rowid DESC LIMIT 1`,
  );
  return row === null ? null : { account: row.account as Accounts.AiAccountId, owner: payerOf(row.owner) };
}

/** Every account that may pay for a piece of work, in the order they are used. For a look through limited documents the
 *  account of a project that the document isn't limited to is none of them, though its holder has it on a list of their
 *  own, since that project may be the one whose question is asked; nor is one that a teammate lent. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export function mayPayFor({ accounts }: UseState, work: Work): readonly Accounts.AccountToPay[] {
  const { limitedTo } = work;
  const list = accounts.mayPay(work);
  if (limitedTo === undefined) return list;
  return list.filter(
    ({ line: { owner }, loan }) => loan === null && (owner.kind !== "project" || limitedTo.includes(owner.project)),
  );
}

/** What ends the search wherever along the accounts it is met. */
const ENDS: ReadonlySet<C.ChooseCode> = new Set(["use_switched_off", "provider_down", "room_taken"]);

/** Who paid for the act so far, or who pays first where nothing of it was done yet. */
const paidBy = (state: UseState, act: string, first: Accounts.AccountToPay) => stepBefore(state, act) ?? first.line;
/** Whether an owner may pay for an act's next step with nothing asked of the member: the one place that says so. */
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
const isAgreed = (
  owner: Accounts.AccountOwner,
  from: ReturnType<typeof paidBy>,
  agreed: readonly Accounts.AccountOwner[],
): boolean => (from.owner !== null && sameOwner(owner, from.owner)) || agreed.some((one) => sameOwner(one, owner));

type Decided = Serves & { readonly movedFrom: C.Chosen["movedFrom"] };
type Along = {
  readonly list: readonly Accounts.AccountToPay[];
  readonly passed: ReadonlyMap<string, Passes>;
  /** Those among the accounts met whose provider rules the work out, with its words. */
  readonly ruledOut: RuledOut;
  readonly end: Serves | Cannot | null;
};
type RuledOut = NonNullable<C.ChooseDetail["ruledOut"]>;
type Asked = { readonly agreed: readonly Accounts.AccountOwner[]; readonly instead: Accounts.AiAccountId | null };

/** Goes along the accounts available to the account that serves, and answers it with the accounts it passed, or why
 *  none does. Past the first, an account that cannot serve for whatever cause is not available, save one whose owner has
 *  switched the use off, which refuses it; one whose provider is down, which the member is told of; and one whose limits'
 *  room steps under way hold, which waits. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
function along(bench: Bench, work: Work): Along {
  const list = mayPayFor(bench.state, work);
  const passed = new Map<string, Passes>();
  const ruledOut: RuledOut[number][] = [];
  let first: Cannot | null = null;
  for (const pay of list) {
    const judged = judge(bench, pay, work);
    if (judged.ok) return { list, passed, ruledOut, end: judged };
    ruledOut.push(...(judged.ruledOut ?? []));
    if (judged.passes !== null) passed.set(pay.line.account, judged.passes);
    else if (first === null || ENDS.has(judged.code)) return { list, passed, ruledOut, end: judged };
    first ??= judged;
  }
  return { list, passed, ruledOut, end: first };
}

/** Decides who serves a step, holding nothing. Whatever refuses it, every account passed since its provider rules the
 *  work out is told of, with that provider's words. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export function decide(bench: Bench, work: Work, asked: Asked): Decided | Refusal {
  // `UseAsked.only` isn't gone by here yet, and nobody gives it: it comes with the first who asks a stronger AI.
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
    const picked =
      down === undefined || down === instead ? undefined : list.find(({ line }) => line.account === instead);
    if (picked === undefined) return { ok: false, code: "pick_not_open" };
    const judged = judge(bench, picked, work);
    if (!judged.ok) return withoutPasses(judged);
    serves = judged;
  }

  const { pay, view } = serves;
  const { account, owner, plan } = pay.line;
  const from = paidBy(state, work.act, first);
  if (!isAgreed(owner, from, agreed)) {
    // canon:m8v6tg — A refusal never names a project the caller cannot see
    const payer = from.owner === null ? null : namedTo(state, work.member, from.owner);
    return {
      ok: false,
      code: "payer_not_agreed",
      account: from.account,
      ...(payer === null ? {} : { payer }),
      next: { account, payer: owner, adds: estimateFor(state, catalog, view, plan, work.part) },
    };
  }
  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  if (!state.accounts.told(work.answers, owner, view.recipient))
    return { ok: false, code: "recipient_not_told", account, payer: owner, recipient: view.recipient };
  return {
    ...serves,
    movedFrom:
      from.account === account
        ? null
        : {
            account: from.account,
            why: passed.get(from.account) ?? (isDown(state, from.account, work) ? "down" : "changed"),
          },
  };
}

const isDown = (state: UseState, account: Accounts.AiAccountId, work: Work): boolean =>
  state.accounts.forWork(account, work)?.health.state === "down";

function withoutPasses({ passes: _, ...refusal }: Cannot): Refusal {
  return refusal;
}

// ---- before any account ----

/** What the seam asked, read as this package judges it, or `null` where it is malformed. */
function workOf(ctx: CallContext, asked: C.UseAsked): Work | null {
  const { part, use, act, project, room, reads } = asked;
  const isPart = ASKED_PARTS.includes(part);
  if (!isPart || (use !== part && use !== "standing" && use !== "suggestion" && use !== "reply")) return null;
  if (
    !isRoom(room) ||
    whole(0)(reads) === undefined ||
    said(ID_MAX)(act) === undefined ||
    flag(asked.present) === undefined
  )
    return null;
  const member = asked.for === ("team" satisfies ForTeam) ? null : asked.for;
  const unattended = use === "standing" || !isAttended(ctx, asked.present);
  const upTo = { tokens: room.tokens, calls: room.calls };
  return { member, answers: member, act, part, use, project, unattended, room: upTo, reads };
}

/** Whether a call has a person there behind it, by its caller's word. The scheduler's has none, whatever is said. */
export const isAttended = (ctx: CallContext, present: boolean): boolean => present && ctx.class !== "scheduler";

export const isRoom = (room: Omit<C.Room, "money">): boolean =>
  whole(1)(room?.tokens) !== undefined && whole(1)(room?.calls) !== undefined;

/** What had to be waited for before a step is judged: the member's place in its project, the team's days, and the
 *  list. Whatever is judged is read after it, in one go. */
type Ready = { readonly place: Outcome<unknown, PositionCode>; readonly days: Days };

export async function ready(state: UseState, ctx: CallContext, work: Pick<Work, "project" | "member">): Promise<Ready> {
  await state.accounts.ready();
  const place = await placeFor(state, ctx, work);
  const days = await daysFor(state, ctx);
  await state.catalog.ready();
  return { place, days };
}

async function placeFor(
  state: UseState,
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
 *  project, what the project keeps, of a limited document every project it is limited to, and suggestions they did
 *  not switch on. A project's keeping away is said only once the member is known to have joined it, but to a look, which
 *  the scheduler alone asks for. */
// canon:50n2r8 — Keep-away binds every account
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function barred(state: UseState, ctx: CallContext, work: Work, { place }: Ready): Refusal | null {
  const no = (code: C.ChooseCode): Refusal => ({ ok: false, code });
  const kept = state.keptNow();
  if (kept === null) return no("keep_away_unreadable");
  if (kept.team) return no("team_kept_away");
  const { member, project, limitedTo } = work;
  if (ctx.class === "interface" ? member !== ctx.caller || !isSession(ctx) : ctx.class === "stranger")
    return no("member_not_served");
  if (member !== null && !isActive(state, member)) return no("member_not_served");
  if (!place.ok) return no(place.code);
  const away = limitedTo ?? (project === null ? [] : [project]);
  if (away.some((one) => kept.projects.includes(one))) return no("project_kept_away");
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  if (work.use === "suggestion" && (member === null || !state.suggests(member))) return no("suggestions_off");
  return null;
}

export const benchOf = (state: UseState, days: Days): Bench => ({ state, catalog: state.catalog.now(), days });

// ---- holding ----

/** The name a member goes by with a provider, drawn when it is first needed. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
function endUser(state: UseState, put: Put, member: Actor | null, provider: Catalog.AiProviderId): C.EndUserId | null {
  if (member === null) return null;
  const row = state.row(sql`SELECT name FROM ${END_USER} WHERE member = ${member} AND provider = ${provider}`);
  if (row !== null) return row.name as C.EndUserId;
  const name = state.draw("user") as C.EndUserId;
  put(sql`INSERT INTO ${END_USER} (member, provider, name) VALUES (${member}, ${provider}, ${name})`);
  return name;
}

/** The door a call under an account's key goes by, or `null` where the gateway adds none or the list names none. */
const doorOf = (catalog: Catalog.CatalogNow, { line, way }: Accounts.AccountToPay): C.Chosen["door"] =>
  isAtGateway(way) ? (catalog.plan(line.plan)?.keyDoor ?? null) : null;

/** What a step was given to ask its AI by, as its hold keeps it: once the account asks it otherwise, what the account
 *  presents no longer fits what the step would send. */
export const askedAs = (catalog: Catalog.CatalogNow, pay: Accounts.AccountToPay, form: ServingAi["form"]): string =>
  JSON.stringify([form.adapter.name, doorOf(catalog, pay)]);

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
  { pay, view, room }: Serves,
  movedFrom: C.Chosen["movedFrom"],
  also: (put: Put) => void = () => undefined,
): C.Chosen {
  const id = state.draw("hold") as C.UseHoldId;
  const { account, owner, plan } = pay.line;
  const found = view.form.parts[work.part];
  const now = state.nowMs();
  const prices = catalog.plan(plan)?.money === "none" ? null : view.prices;
  // Kept whether or not a limit in money stands now, for one set later counts what this step's calls leave unstated.
  const money =
    room.money ?? mostFor(prices, room.tokens, room.calls) ?? typicalCost(state, catalog, view, plan, work.part, null);
  const counted = countedTo(work);
  const user = state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${USE_HOLD} (hold, account, owner, member, whose, made_by, act, part, use, project, ai, plan, names, prices, made_ms, lapses_ms, tokens, calls, money, currency, unattended, asked_by)
        VALUES (${id}, ${account}, ${keyOf(owner)}, ${counted}, ${work.use === LOOK ? work.member : null}, ${ctx.caller}, ${work.act}, ${work.part}, ${work.use}, ${work.project}, ${view.ai}, ${plan},
          ${JSON.stringify([view.model, ...view.answersAs])}, ${prices === null ? null : JSON.stringify(prices)}, ${now}, ${now + HOLD_MS}, ${room.tokens}, ${room.calls}, ${money?.amount ?? null}, ${money?.currency ?? null}, ${work.unattended ? 1 : 0}, ${askedAs(catalog, pay, view.form)})`,
    );
    also(put);
    return endUser(state, put, work.use === LOOK ? null : (work.member ?? work.answers), view.recipient.provider);
  });
  return {
    hold: id,
    account,
    payer: owner,
    of: pay.of,
    ai: view.ai,
    aiName: view.name,
    model: view.model,
    adapter: view.form.adapter,
    address: view.address,
    door: doorOf(catalog, pay),
    recipient: view.recipient,
    endUser: user,
    partLimits: found.limits,
    falseAlarms: falseAlarmsIn(found),
    room,
    lapses: instantOf(now + HOLD_MS),
    movedFrom,
  };
}

/** Has the alarm set where what was just written names a project, as where the work was done or by whose account paid:
 *  the upkeep takes the name out once the project is purged. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function wakeFor(state: UseState, project: ProjectId | null, payer: Accounts.AccountOwner): Promise<void> {
  if (project !== null || payer.kind === "project") await arm(state.given.scheduler);
}

// ---- what the seam asks ----

// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export async function choose(
  state: UseState,
  ctx: CallContext,
  asked: C.UseAsked,
): Promise<Outcome<C.Chosen, C.ChooseCode, C.ChooseDetail>> {
  const work = workOf(ctx, asked);
  if (work === null) return refuse("arguments_malformed", {});
  const waited = await ready(state, ctx, work);
  const refused = barred(state, ctx, work, waited);
  if (refused !== null) return refused;
  const bench = benchOf(state, waited.days);
  const decided = decide(bench, work, asked);
  if (!decided.ok) return decided;
  const chosen = hold(bench, ctx, work, decided, decided.movedFrom);
  await wakeFor(state, work.project, chosen.payer);
  return accept(chosen);
}

// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export async function others(state: UseState, ctx: CallContext, asked: C.UseAsked) {
  const work = workOf(ctx, asked);
  if (work === null) return [];
  const waited = await ready(state, ctx, work);
  if (barred(state, ctx, work, waited) !== null) return [];
  const bench = benchOf(state, waited.days);
  const { list, end } = along(bench, work);
  if (end === null || end.ok || end.code !== "provider_down" || end.account === undefined) return [];
  const down = end.account;
  const [first] = list;
  if (first === undefined) return [];
  const from = paidBy(state, work.act, first);
  return list.flatMap((pay) => {
    const { line } = pay;
    if (line.account === down) return [];
    const judged = judge(bench, pay, work);
    if (!judged.ok) return [];
    const { ai, recipient } = judged.view;
    return [
      {
        account: line,
        ai,
        adds: estimateFor(state, bench.catalog, judged.view, line.plan, work.part),
        payerAgreed: isAgreed(line.owner, from, asked.agreed),
        recipientToTell: state.accounts.told(work.answers, line.owner, recipient) ? null : recipient,
      },
    ];
  });
}

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
export async function estimate(
  state: UseState,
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
    const bench = benchOf(state, waited.days);
    const decided = barred(state, ctx, work, waited) ?? decide(bench, work, asked);
    if (!decided.ok) {
      const { code, ruledOut } = decided;
      notServed.push(ruledOut === undefined ? { step, code } : { step, code, ruledOut });
      continue;
    }
    const one = estimateFor(state, bench.catalog, decided.view, decided.pay.line.plan, work.part);
    if (one.known) known.push({ estimate: one, times });
    else notEstimated.push(step);
  }
  return { estimate: together(known), notEstimated, notServed };
}
