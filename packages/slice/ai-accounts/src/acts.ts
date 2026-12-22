// The acts that set an account and an owner's AI. Each judges the caller first, then what it was given, and writes the
// setting and the record of the change together.
import type { NotAnAdministrator, NotASession, PositionCode, ProjectId } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accountToSet, answered, change, wake } from "./access.ts";
import { type Account, heldAccount, liveAccount, openedTo, openFor, orderOf, ownersList, putLast } from "./account.ts";
import { catalogNow, giveBuiltIn } from "./catalog.ts";
import { isWarningAccepted } from "./choose.ts";
import { putTold } from "./connect.ts";
import { daysFor } from "./days.ts";
import { isMeasurable, isWhole, limitKey, mostOf, standingsOf, unitOf } from "./limits.ts";
import { isAbove, ZERO } from "./money.ts";
import { allowedAt } from "./offers.ts";
import { accept, refuse } from "./outcome.ts";
import { isHidden, isSession, keyOf, maySet, placeIn, sameOwner, TEAM } from "./owners.ts";
import { checksFor, keptAway, putChange, putSetting, setting } from "./settings.ts";
import { said } from "./shapes.ts";
import { type AiState, json } from "./state.ts";
import { ACCOUNT, EXPLORE_ASK, LISTED, ORDER_RULE } from "./tables.ts";

const REASON_MAX = 2000;

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
/** The team or a project, as an act on what either sets names it. */
type TeamOrProject = Exclude<C.OwnerGiven, { readonly kind: "own" }>;
type Admin = NotASession | NotAnAdministrator;

/** The code that refuses a caller who is not an administrator in their own session, or `null`. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const notAdministrator = (ctx: CallContext): Admin | null =>
  !isSession(ctx) ? "not_a_session" : ctx.sight.administers ? null : "not_an_administrator";

// ---- the founder's choice ----

// canon:er5np5 — The founder chooses how members reach the assistant
export async function chooseAssistant(
  state: AiState,
  ctx: CallContext,
  { reach }: { readonly reach: C.AssistantReach },
): Answer<C.AssistantChosen, Admin | C.AssistantAlreadyChosen> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  await catalogNow(state);
  if (setting(state, TEAM, "assistant") !== null) return refuse("assistant_already_chosen");
  state.write(ctx.caller, (put) => {
    putSetting(state, put, TEAM, "assistant", reach, ctx.caller);
    putChange(state, put, TEAM, ctx.caller, "assistant_chosen", null, { reach });
  });
  giveBuiltIn(state);
  await wake(state);
  return accept(chosenNow(state) as C.AssistantChosen);
}

export function chosenNow(state: AiState): C.AssistantChosen | null {
  const held = setting(state, TEAM, "assistant");
  return held === null ? null : { reach: held.value, by: held.by, at: held.at };
}

// ---- one account ----

// canon:7gsw18 — Connect an AI
export async function switchAccount(
  state: AiState,
  ctx: CallContext,
  { account, on }: { readonly account: C.AiAccountId; readonly on: boolean },
): Answer<C.AiAccount, C.AccountCode | C.NotConnected | C.WarningUnaccepted> {
  const catalog = await catalogNow(state);
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  if (on) {
    const { connection } = held.value;
    if (connection !== "held" && connection !== "not_needed") return refuse("not_connected");
    if (!isWarningAccepted(catalog, held.value)) return refuse("warning_unaccepted");
  }
  change(state, ctx, held.value, "switched", { on }, (put) =>
    put(
      sql`UPDATE ${ACCOUNT} SET is_on = ${on ? 1 : 0}, first_on_at = COALESCE(first_on_at, ${on ? state.now() : null}) WHERE account = ${account}`,
    ),
  );
  return accept(await answered(state, ctx, account));
}

// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export async function acceptWarning(
  state: AiState,
  ctx: CallContext,
  { account, version }: { readonly account: C.AiAccountId; readonly version: string },
): Answer<C.AiAccount, C.AccountCode | C.WarningChanged> {
  const catalog = await catalogNow(state);
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  if (catalog.plan(held.value.plan)?.trainsOnContent?.version !== version) return refuse("warning_changed");
  const accepted = { version, by: ctx.caller, at: state.now() };
  change(state, ctx, held.value, "warning_accepted", { version }, (put) =>
    put(sql`UPDATE ${ACCOUNT} SET warning = ${JSON.stringify(accepted)} WHERE account = ${account}`),
  );
  return accept(await answered(state, ctx, account));
}

// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
export async function setAccountUses(
  state: AiState,
  ctx: CallContext,
  {
    account,
    uses,
  }: { readonly account: C.AiAccountId; readonly uses: { readonly [U in keyof C.AccountUses]: boolean | null } },
): Answer<C.AiAccount, C.AccountCode> {
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  const given = Object.fromEntries(Object.entries(uses).filter(([, on]) => on !== null));
  const next = JSON.stringify({ ...held.value.uses, ...given });
  change(state, ctx, held.value, "uses_set", given as { readonly [use: string]: boolean }, (put) =>
    put(sql`UPDATE ${ACCOUNT} SET uses = ${next} WHERE account = ${account}`),
  );
  return accept(await answered(state, ctx, account));
}

// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export async function setExploring(
  state: AiState,
  ctx: CallContext,
  { account, exploring }: { readonly account: C.AiAccountId; readonly exploring: C.Exploring },
): Answer<C.AiAccount, C.AccountCode> {
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  change(state, ctx, held.value, "exploring_set", { exploring }, (put) =>
    put(sql`UPDATE ${ACCOUNT} SET exploring = ${exploring} WHERE account = ${account}`),
  );
  return accept(await answered(state, ctx, account));
}

// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export async function answerExploring(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly account: C.AiAccountId;
    readonly question: Id<string>;
    readonly day: C.Day;
    readonly explore: boolean;
  },
): Answer<
  { readonly account: C.AiAccountId; readonly question: Id<string>; readonly explore: boolean },
  C.AccountCode | C.NothingAsked
> {
  const { account, question, day, explore } = args;
  const days = await daysFor(state, ctx);
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  const asked = askedToday(state, held.value, days.of(state.nowMs()));
  if (asked === null || asked.day !== day || asked.question !== question || asked.answer !== null || !asked.isTold)
    return refuse("nothing_asked");
  state.write(ctx.caller, (put) =>
    put(sql`UPDATE ${EXPLORE_ASK} SET answer = ${explore ? 1 : 0} WHERE account = ${account} AND day = ${day}`),
  );
  return accept({ account, question, explore });
}

type AskedToday = {
  readonly day: C.Day;
  readonly question: Id<string>;
  readonly project: ProjectId | null;
  readonly estimate: C.Estimate;
  readonly answer: boolean | null;
  readonly act: string | null;
  /** Whether it is put before the account's owners: a question in a project hidden since is not told to
   *  administrators, who may not see it. */
  readonly isTold: boolean;
};

/** The question put before an account's owners on a day, or `null` where none was. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function askedToday(state: AiState, held: Account, day: C.Day): AskedToday | null {
  const row = state.row(sql`SELECT * FROM ${EXPLORE_ASK} WHERE account = ${held.account} AND day = ${day}`);
  if (row === null) return null;
  const project = row.project === null ? null : (String(row.project) as ProjectId);
  return {
    day,
    question: String(row.question) as Id<string>,
    project,
    estimate: json(row.estimate),
    answer: row.answer === null ? null : Number(row.answer) === 1,
    act: row.act === null ? null : String(row.act),
    isTold: held.owner.kind !== "team" || project === null || !isHidden(state, project),
  };
}

// canon:s8y8kv — AI for this project
export async function setAccountAis(
  state: AiState,
  ctx: CallContext,
  { account, ais }: { readonly account: C.AiAccountId; readonly ais: readonly C.AiId[] },
): Answer<C.AiAccount, C.AccountCode | C.AisMismatched> {
  const catalog = await catalogNow(state);
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  const reached = new Set(catalog.reachedBy(held.value.plan).map((view) => view.ai));
  if (ais.length === 0 || new Set(ais).size !== ais.length || !ais.every((ai) => reached.has(ai)))
    return refuse("ais_mismatched");
  change(state, ctx, held.value, "ais_set", { ais }, (put) =>
    put(sql`UPDATE ${ACCOUNT} SET ais = ${JSON.stringify(ais)} WHERE account = ${account}`),
  );
  return accept(await answered(state, ctx, account));
}

// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
// canon:g9d4dd — A member's own subscription serves only that member
// canon:m8v6tg — A refusal never names a project the caller cannot see
export async function openAccount(
  state: AiState,
  ctx: CallContext,
  { account, to }: { readonly account: C.AiAccountId; readonly to: C.OpenedTo },
): Answer<C.AiAccount, C.AccountCode | C.NotOpenable> {
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  const { owner } = held.value;
  const isOpenable = owner.kind === "team" || (owner.kind === "project" && !isHidden(state, owner.project));
  if ((to.projects || to.members) && !isOpenable) return refuse("not_openable");
  // One that stands open keeps the instant it was opened, so the lists it is on keep it.
  const since = (kind: "projects" | "members") => (to[kind] ? (openFor(state, held.value, kind) ?? state.now()) : null);
  change(state, ctx, held.value, "opened", { ...to }, (put) =>
    put(
      sql`UPDATE ${ACCOUNT} SET open_projects = ${since("projects")}, open_members = ${since("members")} WHERE account = ${account}`,
    ),
  );
  return accept(await answered(state, ctx, account));
}

// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:m8v6tg — A refusal never names a project the caller cannot see
export async function clearStop(
  state: AiState,
  ctx: CallContext,
  { account }: { readonly account: C.AiAccountId },
): Answer<{ readonly account: C.AiAccountId }, Admin | C.AccountAbsent | C.NotStopped> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const held = heldAccount(state, account);
  if (held === null || held.removed !== null) return refuse("account_absent");
  if (held.stop === null) return refuse(held.owner.kind === "team" ? "not_stopped" : "account_absent");
  change(state, ctx, held, "stop_cleared", null, (put) =>
    put(sql`UPDATE ${ACCOUNT} SET stop = NULL WHERE account = ${account}`),
  );
  return accept({ account });
}

// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:0c78dx — Set a limit on your account, if you want one: for everything or for one use, a day or a month
export async function setLimits(
  state: AiState,
  ctx: CallContext,
  { account, limits }: { readonly account: C.AiAccountId; readonly limits: readonly C.AccountLimit[] },
): Answer<readonly C.LimitStanding[], C.AccountCode | C.LimitMalformed | C.LimitsAlike | C.MoneyNotMeasurable> {
  const catalog = await catalogNow(state);
  const days = await daysFor(state, ctx);
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  for (const { amount } of limits)
    if ((amount.in !== "money" && !Number.isSafeInteger(amount.most)) || !isAbove(mostOf(amount), ZERO))
      return refuse("limit_malformed");
  if (new Set(limits.map(limitKey)).size !== limits.length) return refuse("limits_alike");
  const units = limits.map((limit) => unitOf(limit.amount)).filter((unit) => typeof unit !== "string");
  // A step is held to one sum of money, and two currencies are never added, so one account's limits are in one.
  if (
    new Set(units.map((unit) => unit.currency)).size > 1 ||
    !units.every((unit) => isMeasurable(catalog, held.value, unit))
  )
    return refuse("money_not_measurable");
  change(state, ctx, held.value, "limits_set", { limits }, (put) =>
    put(sql`UPDATE ${ACCOUNT} SET limits = ${JSON.stringify(limits)} WHERE account = ${account}`),
  );
  return accept(standingsOf(state, catalog, { ...held.value, limits }, days));
}

// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export async function payPastFree(
  state: AiState,
  ctx: CallContext,
  { account, agree }: { readonly account: C.AiAccountId; readonly agree: boolean },
): Answer<C.AiAccount, Admin | C.AccountAbsent | C.NothingFree | C.LimitMissing> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  const catalog = await catalogNow(state);
  const held = liveAccount(state, account);
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  if (held === null || held.owner.kind !== "team") return refuse("account_absent");
  if ((catalog.plan(held.plan)?.freeEachDay ?? null) === null) return refuse("nothing_free");
  if (agree && !held.limits.some(isWhole)) return refuse("limit_missing");
  const agreed = agree ? JSON.stringify({ by: ctx.caller, at: state.now() }) : null;
  change(state, ctx, held, "past_free_agreed", { agree }, (put) =>
    put(sql`UPDATE ${ACCOUNT} SET pays_past_free = ${agreed} WHERE account = ${account}`),
  );
  return accept(await answered(state, ctx, account));
}

// ---- lists of accounts ----

// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export async function orderAccounts(
  state: AiState,
  ctx: CallContext,
  args: { readonly owner: C.OwnerGiven; readonly accounts: readonly C.AiAccountId[] },
): Answer<C.AccountOrder, C.OwnerCode | C.ListMismatched> {
  const may = await maySet(state, ctx, args.owner);
  if (!may.ok) return may;
  const owner = may.value;
  const key = keyOf(owner);
  const { accounts: listed } = ownersList(state, owner);
  const own = listed.filter((held) => sameOwner(held.owner, owner)).map((held) => held.account);
  const mayAdd = new Set([
    ...own,
    ...listed.map((held) => held.account),
    ...openedTo(state, owner).map((held) => held.account),
  ]);
  const given = new Set(args.accounts);
  if (
    given.size !== args.accounts.length ||
    !own.every((account) => given.has(account)) ||
    !args.accounts.every((account) => mayAdd.has(account))
  )
    return refuse("list_mismatched");
  const wasListed = new Set(listed.map((held) => held.account));
  state.write(ctx.caller, (put) => {
    for (const account of wasListed)
      if (!given.has(account)) put(sql`DELETE FROM ${LISTED} WHERE owner = ${key} AND account = ${account}`);
    for (const [place, account] of args.accounts.entries())
      if (wasListed.has(account))
        put(sql`UPDATE ${LISTED} SET place = ${place + 1} WHERE owner = ${key} AND account = ${account}`);
      else
        put(
          sql`INSERT INTO ${LISTED} (owner, account, place, added_at) VALUES (${key}, ${account}, ${place + 1}, ${state.now()})
            ON CONFLICT (owner, account) DO UPDATE SET place = excluded.place, added_at = excluded.added_at`,
        );
    put(sql`INSERT INTO ${ORDER_RULE} (owner) VALUES (${key}) ON CONFLICT (owner) DO NOTHING`);
    putChange(state, put, owner, ctx.caller, "ordered", null, { accounts: args.accounts });
  });
  return accept(orderOf(state, owner));
}

// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
export async function addTeamAccount(
  state: AiState,
  ctx: CallContext,
  { project, account }: { readonly project: ProjectId; readonly account: C.AiAccountId },
): Answer<C.AccountOrder, NotASession | PositionCode | C.AccountAbsent | C.ListMismatched> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = await placeIn(state, ctx, project);
  if (!place.ok) return place;
  const owner: C.AccountOwner = { kind: "project", project };
  const held = openedTo(state, owner).find((one) => one.account === account && one.owner.kind === "team");
  if (held === undefined) return refuse("account_absent");
  if (ownersList(state, owner).accounts.some((one) => one.account === account)) return refuse("list_mismatched");
  state.write(ctx.caller, (put) => {
    putLast(state, put, owner, account);
    putChange(state, put, owner, ctx.caller, "ordered", account, { added: account });
  });
  return accept(orderOf(state, owner));
}

// ---- which AIs may be used ----

// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export async function allowAis(
  state: AiState,
  ctx: CallContext,
  args: { readonly for: TeamOrProject; readonly ais: readonly C.AiId[] | null },
): Answer<{ readonly ais: readonly C.AiId[] | null }, C.OwnerCode | C.AiUnknown | C.NotAllowedAbove> {
  const catalog = await catalogNow(state);
  const may = await maySet(state, ctx, args.for);
  if (!may.ok) return may;
  const ais = args.ais === null ? null : [...new Set(args.ais)];
  const already = new Set(setting(state, may.value, "allowed")?.value ?? []);
  if (ais?.some((ai) => catalog.ai(ai) === null && !already.has(ai))) return refuse("ai_unknown");
  const above = allowedAt(state, null);
  if (may.value.kind === "project" && above !== null && ais?.some((ai) => !above.includes(ai)))
    return refuse("not_allowed_above");
  state.write(ctx.caller, (put) => {
    putSetting(state, put, may.value, "allowed", ais, ctx.caller);
    putChange(state, put, may.value, ctx.caller, "allowed", null, { ais });
  });
  return accept({ ais });
}

// canon:62q7rj — Your AI
export async function preferAi(
  state: AiState,
  ctx: CallContext,
  { ai }: { readonly ai: C.AiId | null },
): Answer<{ readonly ai: C.AiId | null }, NotASession | C.AiUnknown | C.NotAllowedAbove> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const catalog = await catalogNow(state);
  if (ai !== null) {
    if (catalog.ai(ai) === null) return refuse("ai_unknown");
    if (allowedAt(state, null)?.includes(ai) === false) return refuse("not_allowed_above");
  }
  state.write(ctx.caller, (put) =>
    putSetting(state, put, { kind: "member", member: ctx.caller }, "prefers", ai, ctx.caller),
  );
  return accept({ ai });
}

// canon:x28xse — The team's administrators set which privacy checks are required, and the checks in force bind every account
export async function requireCheck(
  state: AiState,
  ctx: CallContext,
  args: { readonly for: C.OwnerGiven; readonly check: C.PrivacyCheck; readonly required: boolean },
): Answer<readonly C.CheckStanding[], C.OwnerCode | C.CheckLocked> {
  const may = await maySet(state, ctx, args.for);
  if (!may.ok) return may;
  const { check, required } = args;
  if (may.value.kind !== "team" && !required && setting(state, TEAM, check)?.value !== false)
    return refuse("check_locked");
  state.write(ctx.caller, (put) => {
    putSetting(state, put, may.value, check, required, ctx.caller);
    putChange(state, put, may.value, ctx.caller, "check_required", null, { check, required });
  });
  return accept(checksOf(state, may.value));
}

/** The checks as they stand for one owner's own look. */
export const checksOf = (state: AiState, owner: C.AccountOwner): readonly C.CheckStanding[] =>
  checksFor(state, owner.kind === "project" ? owner.project : null, owner.kind === "member" ? owner.member : null);

// ---- keeping material away ----

// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
// canon:1tn9ty — Keep-away
export async function keepFromAi(
  state: AiState,
  ctx: CallContext,
  args: { readonly what: TeamOrProject; readonly on: boolean; readonly reason: string | null },
): Answer<C.KeptAway, C.OwnerCode | C.ReasonMissing> {
  const may = await maySet(state, ctx, args.what);
  if (!may.ok) return may;
  const reason = args.reason === null || args.reason.trim() === "" ? null : args.reason.trim();
  if ((args.on && reason === null) || (reason !== null && said(REASON_MAX)(reason) === undefined))
    return refuse("reason_missing");
  state.write(ctx.caller, (put) => {
    putSetting(state, put, may.value, "kept_away", { on: args.on, reason }, ctx.caller);
    putChange(state, put, may.value, ctx.caller, "kept_away", null, { on: args.on, reason });
  });
  return accept(keptAway(state, may.value));
}

// ---- a member's own ----

// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export async function agreeToRecipient(
  state: AiState,
  ctx: CallContext,
  to: C.Recipient,
): Answer<C.Recipient, C.ArgumentsMalformed | NotASession> {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!(await catalogNow(state)).knows(to)) return refuse("arguments_malformed");
  state.write(ctx.caller, (put) => putTold(state, put, ctx.caller, [to]));
  return accept(to);
}

// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export async function switchSuggestions(
  state: AiState,
  ctx: CallContext,
  { on }: { readonly on: boolean },
): Answer<{ readonly on: boolean }, NotASession> {
  if (!isSession(ctx)) return refuse("not_a_session");
  state.write(ctx.caller, (put) =>
    putSetting(state, put, { kind: "member", member: ctx.caller }, "suggestions", on, ctx.caller),
  );
  return accept({ on });
}

// ---- the team's switches ----

const teamSwitch =
  (name: "counts" | "retests", what: "counts_shared" | "retests_switched") =>
  async (
    state: AiState,
    ctx: CallContext,
    { on }: { readonly on: boolean },
  ): Answer<{ readonly on: boolean }, Admin> => {
    const no = notAdministrator(ctx);
    if (no !== null) return refuse(no);
    state.write(ctx.caller, (put) => {
      putSetting(state, put, TEAM, name, on, ctx.caller);
      putChange(state, put, TEAM, ctx.caller, what, null, { on });
    });
    await wake(state);
    return accept({ on });
  };

// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export const shareCounts = teamSwitch("counts", "counts_shared");
// canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
export const switchRetests = teamSwitch("retests", "retests_switched");
