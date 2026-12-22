// Connecting an account: a key handed to the gateway's store, a key to be entered there, a provider's own sign-in, a
// reference, or nothing; connecting it again; and removing it. What an act puts outside the tables is recorded before
// it is put, or found again by the upkeep, so an act cut short leaves nothing that nobody knows of.
import {
  destroySecret,
  keepSecret,
  openSecret,
  type PasswordWrong,
  parseSealedSecretId,
  type SealedSecretId,
  type SignInPaused,
} from "@civicsmith/kernel-credentials";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, acquireClaim, releaseClaim, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accountToSet, answered, change, wake } from "./access.ts";
import { type Account, type Presents, putAccount, putPresents } from "./account.ts";
import { referred } from "./calls.ts";
import { ACCOUNT_NAME_MAX, type Catalog, catalogNow, hasEnded } from "./catalog.ts";
import { AI_SIGN_IN_OPEN_PURPOSE, AI_SIGN_IN_PURPOSE } from "./declare.ts";
import { putMark } from "./marks.ts";
import { accept, must, refuse } from "./outcome.ts";
import { maySet } from "./owners.ts";
import { emptyPlace, keepPlace, newPlace, putKey } from "./places.ts";
import { putChange } from "./settings.ts";
import { said } from "./shapes.ts";
import { type AiState, json, type Put } from "./state.ts";
import { ACCOUNT, LISTED, SIGN_IN, TOLD } from "./tables.ts";

/** The longest a provider's key may be, and the longest code a provider shows. */
const KEY_MAX = 4096;
/** How long one caller has to finish a sign-in before another may try. */
const FINISH_TERM = 2 * 60_000;

/** A key as it was typed or pasted, short of the spaces around it, or `null` where it cannot be one. */
export function keyFrom(given: string): string | null {
  const key = given.trim();
  return said(KEY_MAX)(key) !== undefined && !/[\s\p{Cc}]/u.test(key) ? key : null;
}

export const nameFrom = (given: string): string | null => said(ACCOUNT_NAME_MAX)(given.trim()) ?? null;

/** Records that a member was told of recipients. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export function putTold(state: AiState, put: Put, member: Actor, told: readonly C.Recipient[]): void {
  for (const { provider, host } of told)
    put(
      sql`INSERT INTO ${TOLD} (member, provider, host, told_at) VALUES (${member}, ${provider}, ${host}, ${state.now()}) ON CONFLICT (member, provider, host) DO NOTHING`,
    );
}

type PlanCode = C.PlanUnknown | C.PlanNotOffered | C.WayNotOffered;

/** The plan, if an account may be connected to it that way; one that ended takes no new account, and connects again one
 *  it has. */
function planFor(catalog: Catalog, id: string, way: C.ConnectWay, isNew: boolean): Outcome<C.ListedPlan, PlanCode> {
  const plan = catalog.plan(id);
  if (plan === null) return refuse("plan_unknown");
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  if (isNew && hasEnded(plan.standing.standing)) return refuse("plan_not_offered");
  return plan.ways.includes(way) ? accept(plan) : refuse("way_not_offered");
}

type GivenCode = C.KeyMalformed | C.KeyStoreUnavailable | C.KeyRefused | C.ReferenceUnreachable;

/** Puts what was given where it is to be, and answers what the account will present. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
async function placed(state: AiState, by: Actor, given: C.ConnectionGiven): Promise<Outcome<Presents, GivenCode>> {
  switch (given.way) {
    case "key": {
      const key = keyFrom(given.key);
      if (key === null) return refuse("key_malformed");
      const put = await putKey(state, by, key);
      return put.ok ? accept({ way: "key", place: put.value }) : put;
    }
    case "key_at_gateway":
      return state.given.reach.keys === null
        ? refuse("key_store_unavailable")
        : accept({ way: "key_at_gateway", due: newPlace(state, by) });
    case "reference": {
      // Opened once, so that a reference that names nothing is said now and not at the first piece of work.
      const read = await referred(state, given.reference);
      return read.ok ? accept({ way: "reference", reference: given.reference }) : read;
    }
    case "built_in":
      return accept({ way: "built_in" });
  }
}

/** Whether a place taken for a connecting is still this package's: one that took too long was emptied meanwhile. */
const isPlaceHeld = (state: AiState, presents: Presents): boolean =>
  !("place" in presents) || keepPlace(state, presents.place);

// ---- connecting ----

// canon:7gsw18 — Connect an AI
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict nothing
export async function connectAccount(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly owner: C.OwnerGiven;
    readonly plan: C.AiPlanId;
    readonly name: string;
    readonly password: string;
    readonly given: C.ConnectionGiven;
    readonly told: readonly C.Recipient[];
  },
): Promise<Outcome<C.AiAccount, C.ConnectCode>> {
  const may = await maySet(state, ctx, args.owner);
  if (!may.ok) return may;
  const name = nameFrom(args.name);
  if (name === null) return refuse("name_malformed");
  const catalog = await catalogNow(state);
  const plan = planFor(catalog, args.plan, args.given.way, true);
  if (!plan.ok) return plan;
  if (!args.told.every((recipient) => catalog.knows(recipient))) return refuse("arguments_malformed");
  if (args.given.way === "key" && keyFrom(args.given.key) === null) return refuse("key_malformed");
  const confirmed = await state.given.confirmPassword(ctx, args.password);
  if (!confirmed.ok) return confirmed;
  const presents = await placed(state, ctx.caller, args.given);
  if (!presents.ok) return presents;
  const stillMay = await maySet(state, ctx, args.owner);
  if (!stillMay.ok) return stillMay;
  if (!isPlaceHeld(state, presents.value)) return refuse("key_store_unavailable");
  const account = connectNew(state, ctx, {
    owner: stillMay.value,
    name,
    plan: args.plan,
    presents: presents.value,
    told: args.told,
  });
  await wake(state);
  return accept(await answered(state, ctx, account));
}

function connectNew(
  state: AiState,
  ctx: CallContext,
  one: {
    readonly owner: C.AccountOwner;
    readonly name: string;
    readonly plan: C.AiPlanId;
    readonly presents: Presents;
    readonly told: readonly C.Recipient[];
  },
  also: (put: Put) => void = () => undefined,
): C.AiAccountId {
  return state.write(ctx.caller, (put) => {
    const account = putAccount(state, put, { ...one, by: ctx.caller, isOn: false });
    putTold(state, put, ctx.caller, one.told);
    putChange(state, put, one.owner, ctx.caller, "connected", account, {
      plan: one.plan,
      way: one.presents.way,
      name: one.name,
    });
    // An administrator who connects the built-in AI has settled whether the team has it.
    if (one.owner.kind === "team" && one.presents.way === "built_in") putMark(put, "built_in_given", account);
    also(put);
    return account;
  });
}

/** Puts new in place of what an account presented, and then does away with the old. */
async function replaced(
  state: AiState,
  ctx: CallContext,
  held: Account,
  presents: Presents,
  told: readonly C.Recipient[],
  also: (put: Put) => void = () => undefined,
): Promise<C.AiAccount> {
  change(state, ctx, held, "reconnected", { way: presents.way }, (put) => {
    putPresents(state, put, held.account, presents, ctx.caller);
    putTold(state, put, ctx.caller, told);
    also(put);
  });
  if ("due" in presents) await emptyPlace(state, held.keyDue);
  else await forgotten(state, ctx, held);
  await wake(state);
  return answered(state, ctx, held.account);
}

/** Does away with what an account presented, and answers whether no key of it is left in the gateway's store. */
export async function forgotten(state: AiState, ctx: CallContext, held: Account): Promise<boolean> {
  const secret = held.secret === null ? null : parseSealedSecretId(held.secret);
  if (secret?.ok) await destroySecret(state.given.secrets, ctx, secret.value);
  const isGone = await emptyPlace(state, held.place);
  return (await emptyPlace(state, held.keyDue)) && isGone;
}

// canon:7gsw18 — Connect an AI
export async function reconnectAccount(
  state: AiState,
  ctx: CallContext,
  args: { readonly account: C.AiAccountId; readonly password: string; readonly given: C.ConnectionGiven },
): Promise<Outcome<C.AiAccount, C.AccountCode | C.ConnectCode>> {
  const held = await accountToSet(state, ctx, args.account);
  if (!held.ok) return held;
  const plan = planFor(await catalogNow(state), held.value.plan, args.given.way, false);
  if (!plan.ok) return plan;
  if (args.given.way === "key" && keyFrom(args.given.key) === null) return refuse("key_malformed");
  const confirmed = await state.given.confirmPassword(ctx, args.password);
  if (!confirmed.ok) return confirmed;
  const presents = await placed(state, ctx.caller, args.given);
  if (!presents.ok) return presents;
  const now = await accountToSet(state, ctx, args.account);
  if (!now.ok) return now;
  if (!isPlaceHeld(state, presents.value)) return refuse("key_store_unavailable");
  return accept(await replaced(state, ctx, now.value, presents.value, []));
}

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export async function confirmKeyEntered(
  state: AiState,
  ctx: CallContext,
  args: { readonly account: C.AiAccountId },
): Promise<Outcome<C.AiAccount, C.AccountCode | C.WayNotOffered | C.KeyStoreUnavailable | C.KeyNotFound>> {
  const held = await accountToSet(state, ctx, args.account);
  if (!held.ok) return held;
  const { keyDue, plan } = held.value;
  if (keyDue === null) {
    const offers = (await catalogNow(state)).plan(plan)?.ways.includes("key_at_gateway") ?? false;
    return refuse(offers ? "key_not_found" : "way_not_offered");
  }
  const { keys } = state.given.reach;
  if (keys === null) return refuse("key_store_unavailable");
  if ((await keys.held(keyDue)) !== true) return refuse("key_not_found");
  const now = await accountToSet(state, ctx, args.account);
  if (!now.ok) return now;
  // The account may have been connected otherwise, or waits for a key at another place now.
  if (now.value.keyDue !== keyDue) return refuse("key_not_found");
  return accept(
    await replaced(state, ctx, { ...now.value, keyDue: null }, { way: "key_at_gateway", place: keyDue }, []),
  );
}

// ---- signing in with the provider ----

/** What a sign-in begun is for, as its row keeps it: whose, and what the account is to be, or which it is. */
type For = { readonly owner: C.OwnerGiven; readonly name: string } | { readonly account: C.AiAccountId };

// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
export async function beginSignIn(
  state: AiState,
  ctx: CallContext,
  args: { readonly for: C.SignInFor; readonly password: string; readonly told: readonly C.Recipient[] },
): Promise<
  Outcome<
    C.SignInShown,
    | C.AccountCode
    | C.OwnerCode
    | PasswordWrong
    | SignInPaused
    | C.NameMalformed
    | PlanCode
    | C.ProviderUnavailable
    | "seal_key_missing"
  >
> {
  const wanted = args.for;
  let made: For;
  let planId: C.AiPlanId;
  if ("account" in wanted) {
    const held = await accountToSet(state, ctx, wanted.account);
    if (!held.ok) return held;
    made = { account: held.value.account };
    planId = held.value.plan;
  } else {
    const may = await maySet(state, ctx, wanted.owner);
    if (!may.ok) return may;
    const name = nameFrom(wanted.name);
    if (name === null) return refuse("name_malformed");
    made = { owner: wanted.owner, name };
    planId = wanted.plan;
  }
  const catalog = await catalogNow(state);
  const plan = planFor(catalog, planId, "sign_in", !("account" in made));
  if (!plan.ok) return plan;
  const ends = plan.value.signInEnds;
  if (ends === null) return refuse("way_not_offered");
  if (!args.told.every((recipient) => catalog.knows(recipient))) return refuse("arguments_malformed");
  const confirmed = await state.given.confirmPassword(ctx, args.password);
  if (!confirmed.ok) return confirmed;
  const { signIns } = state.given.reach;
  if (signIns === null) return refuse("provider_unavailable");
  const opened = await signIns.open(plan.value);
  if (!opened.ok) return opened;
  const { page, codeToType, lapses, keep } = opened.value;
  const kept = await keepSecret(state.given.secrets, ctx, {
    purpose: AI_SIGN_IN_OPEN_PURPOSE,
    member: ctx.caller,
    subject: planId,
    secret: keep,
  });
  if (!kept.ok) return refuse(sealing(kept.code, "provider_unavailable"));
  const signIn = state.draw("signin") as C.SignInId;
  state.write(ctx.caller, (put) =>
    put(
      sql`INSERT INTO ${SIGN_IN} (sign_in, member, made_for, plan, told, lapses, secret) VALUES (${signIn}, ${ctx.caller}, ${JSON.stringify(made)}, ${planId}, ${JSON.stringify(args.told)}, ${lapses}, ${kept.value.id})`,
    ),
  );
  await wake(state);
  return accept({ signIn, page, codeToType, ends, lapses });
}

/** The code a refusal to seal is answered with: no key to seal under, a session that ended meanwhile, or a secret that
 *  is not one, which is told as `malformed` says. */
function sealing<M extends string>(code: string, malformed: M): "seal_key_missing" | "not_a_session" | M {
  if (code === "seal_key_missing") return code;
  if (code === "secret_not_callers") return "not_a_session";
  if (code === "secret_malformed") return malformed;
  throw new TypeError(`ai-accounts: a secret was not sealed (${code})`);
}

// canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
export async function finishSignIn(
  state: AiState,
  ctx: CallContext,
  args: { readonly signIn: C.SignInId; readonly code: string | null },
): Promise<
  Outcome<
    C.AiAccount,
    | C.AccountCode
    | C.OwnerCode
    | C.SignInAbsent
    | C.SignInLapsed
    | C.SignInWaiting
    | C.SignInRefusedByProvider
    | C.ProviderUnavailable
    | C.KeyStoreUnavailable
    | C.KeyRefused
    | "seal_key_missing"
    | "secret_malformed"
  >
> {
  const row = state.row(sql`SELECT * FROM ${SIGN_IN} WHERE sign_in = ${args.signIn} AND member = ${ctx.caller}`);
  if (row === null) return refuse("sign_in_absent");
  if (Date.parse(String(row.lapses)) <= state.nowMs()) return refuse("sign_in_lapsed");
  const plan = (await catalogNow(state)).plan(String(row.plan));
  if (plan === null) return refuse("sign_in_absent");
  const code = args.code === null ? null : (keyFrom(args.code) ?? undefined);
  // A page that takes the member's code gives none; every other ends in one.
  if (code === undefined || (code === null) !== (plan.signInEnds === "code_shown"))
    return refuse("arguments_malformed");
  const made = json<For>(row.made_for);
  const before = await target(state, ctx, made);
  if (!before.ok) return before;
  const { signIns } = state.given.reach;
  if (signIns === null) return refuse("provider_unavailable");
  const secret = must(parseSealedSecretId(row.secret), "a sign-in's sealed secret's id");
  // The provider takes a code once: two finishing at once would have one of them told it was refused.
  const claim = acquireClaim(state.store, `finish ${args.signIn}`, ctx.caller, FINISH_TERM);
  if (!claim.ok) return refuse("sign_in_waiting");
  try {
    const opened = await openSecret(state.given.secrets, ctx, secret);
    if (!opened.ok) {
      if (opened.code === "seal_key_missing") return refuse(opened.code);
      return refuse(opened.code === "secret_not_callers" ? "not_a_session" : "sign_in_absent");
    }
    const given = await signIns.finish(plan, opened.value.reveal(), code);
    if (!given.ok) return given;
    const presents = await presented(state, ctx, before.value, plan.plan, given.value);
    if (!presents.ok) return presents;
    return await connected(state, ctx, made, plan.plan, presents.value, {
      signIn: args.signIn,
      secret,
      told: json<readonly C.Recipient[]>(row.told),
    });
  } finally {
    releaseClaim(state.store, claim.value);
  }
}

/** Whom a sign-in connects for, judged as it stands now: an owner to make an account for, or an account. */
async function target(
  state: AiState,
  ctx: CallContext,
  made: For,
): Promise<Outcome<C.AccountOwner | Account, C.AccountCode | C.OwnerCode>> {
  return "account" in made ? accountToSet(state, ctx, made.account) : maySet(state, ctx, made.owner);
}
const isAccount = (one: C.AccountOwner | Account): one is Account => "account" in one;
const ownerIn = (one: C.AccountOwner | Account): C.AccountOwner => (isAccount(one) ? one.owner : one);

/** Seals a token, or hands a key to the gateway's store. */
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
async function presented(
  state: AiState,
  ctx: CallContext,
  to: C.AccountOwner | Account,
  plan: C.AiPlanId,
  given: C.SignInGiven,
): Promise<
  Outcome<Presents, C.KeyStoreUnavailable | C.KeyRefused | "seal_key_missing" | "not_a_session" | "secret_malformed">
> {
  if (given.gives === "key") {
    const put = await putKey(state, ctx.caller, given.key);
    return put.ok ? accept({ way: "sign_in", place: put.value }) : put;
  }
  const owner = ownerIn(to);
  const kept = await keepSecret(state.given.secrets, ctx, {
    purpose: AI_SIGN_IN_PURPOSE,
    member: owner.kind === "member" ? owner.member : null,
    subject: plan,
    secret: given.token,
  });
  if (!kept.ok) return refuse(sealing(kept.code, "secret_malformed" as const));
  return accept({ way: "sign_in", secret: kept.value.id, ends: given.ends as Instant | null });
}

/** Connects the account a sign-in was for, the sign-in ending with it. */
async function connected(
  state: AiState,
  ctx: CallContext,
  made: For,
  plan: C.AiPlanId,
  presents: Presents,
  from: { readonly signIn: C.SignInId; readonly secret: SealedSecretId; readonly told: readonly C.Recipient[] },
): Promise<Outcome<C.AiAccount, C.AccountCode | C.OwnerCode | C.KeyStoreUnavailable>> {
  const now = await target(state, ctx, made);
  if (!now.ok) return now;
  if (!isPlaceHeld(state, presents)) return refuse("key_store_unavailable");
  const over = (put: Put) => put(sql`DELETE FROM ${SIGN_IN} WHERE sign_in = ${from.signIn}`);
  let answer: C.AiAccount;
  if (isAccount(now.value)) answer = await replaced(state, ctx, now.value, presents, from.told, over);
  else {
    const name = "name" in made ? made.name : "";
    const account = connectNew(state, ctx, { owner: now.value, name, plan, presents, told: from.told }, over);
    await wake(state);
    answer = await answered(state, ctx, account);
  }
  await destroySecret(state.given.secrets, ctx, from.secret);
  return accept(answer);
}

// ---- removing ----

/** Takes accounts off every list of their owner's and ends them; what they paid for stays recorded. */
export function putRemoved(state: AiState, put: Put, held: Account, by: Actor, ownAi: string | null): void {
  put(
    sql`UPDATE ${ACCOUNT} SET removed_at = ${state.now()}, removed_with = ${ownAi}, is_on = 0, place = NULL, key_due = NULL, secret = NULL WHERE account = ${held.account}`,
  );
  put(
    sql`DELETE FROM ${LISTED} WHERE account = ${held.account} AND owner = (SELECT owner FROM ${ACCOUNT} WHERE account = ${held.account})`,
  );
  putChange(state, put, held.owner, by, "removed", held.account, { name: held.name, plan: held.plan });
}

// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
// canon:9wkf8f — The member can disconnect at any time
export async function removeAccount(
  state: AiState,
  ctx: CallContext,
  args: { readonly account: C.AiAccountId },
): Promise<Outcome<{ readonly account: C.AiAccountId; readonly keyGone: boolean }, C.AccountCode>> {
  const held = await accountToSet(state, ctx, args.account);
  if (!held.ok) return held;
  state.write(ctx.caller, (put) => putRemoved(state, put, held.value, ctx.caller, null));
  const keyGone = await forgotten(state, ctx, held.value);
  await wake(state);
  return accept({ account: held.value.account, keyGone });
}
