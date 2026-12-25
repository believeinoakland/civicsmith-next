// A member's own sign-ins at a source: begun and joined by their hand alone, on the source's own page in the team's
// browser; opened for a run they direct; shown to them alone; and destroyed when they say so, when a document captured
// through one is expunged, when the team gives an account up, and when the member leaves.
import type {
  BrowserNotice,
  Leaving,
  MemberSecret,
  Opening,
  Oversight,
  OwnerName,
  Ruling,
  SignInTicket,
  SiteName,
  Unanswered,
} from "@civicsmith/fleet-browser";
import { browserLimits } from "@civicsmith/fleet-browser";
import { readPublicAddress } from "@civicsmith/intake-addresses";
import type { NotASession } from "@civicsmith/kernel-authority";
import {
  type Accepted,
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  type Refused,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext, RefusedWhy } from "@civicsmith/kernel-ops";
import { arm, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ActNotInForce,
  AddressCode,
  BrowserDown,
  BrowserFull,
  BrowserRefusal,
  ChargeMalformed,
  ChargeMembersAct,
  Fetching,
  FetchNotCallers,
  LoginAbsent,
  LoginNotDirected,
  NoticesUntold,
  NotRemembered,
  OwnHost,
  SecretOther,
  SignInForgotten,
  SignInOver,
  SourceLogin,
  SourcePlace,
} from "../contract.ts";
import { heldOwn, hostOf, isUnprotected } from "./address.ts";
import { keepBrowserOf, presentedIn } from "./browsers.ts";
import { asked } from "./order.ts";
import { accept, must, refuse } from "./outcome.ts";
import { browserRefusal, instantOf, restOf, secretRefusal } from "./outlet.ts";
import { admit, cooling, heard } from "./pace.ts";
import {
  forgetMemberIn,
  forgetNow,
  forgetPlaceIn,
  learnWay,
  openWith,
  ownerDrawn,
  ownerOf,
  placeFor,
  placesOf,
  type Whose,
} from "./places.ts";
import { FetchState, ownSession, runIn } from "./state.ts";
import { FORGETTING, LOGIN, OPENING, OWNER, SIGN_IN } from "./tables.ts";

const MINUTE = 60_000;

/** The longest statement of what a source charges, in characters. */
const CHARGE_MAX = 2000;

/** A refusal of the browser's as an op answers it, in the words `kernel/ops` passes on: what is wrong with it, or when
 *  to ask again. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const toMember = (
  refusal: BrowserRefusal,
): Refused<BrowserDown | BrowserFull, Pick<RefusedWhy, "browser" | "askAgain">> =>
  refusal.code === "browser_down"
    ? refuse("browser_down", { browser: refusal.fault })
    : refuse("browser_full", { askAgain: refusal.until });

/** The same of a request that carried a member's secret. */
function secretToMember(state: FetchState, got: Unanswered): ReturnType<typeof toMember> | Refused<SecretOther> {
  const refusal = secretRefusal(state, got);
  return refusal.code === "secret_other" ? refusal : toMember(refusal);
}

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export function browserOwner(fetching: Fetching, ctx: CallContext): Outcome<OwnerName, NotASession> {
  const state = FetchState.of(fetching);
  return ownSession(state, ctx) ? accept(ownerDrawn(state, ctx.caller)) : refuse("not_a_session");
}

// ---- signing in ----

/** What is asked to begin a sign-in. */
export type SignInToBegin = {
  readonly site: SiteName;
  readonly whose: Whose;
  readonly page: string | null;
  readonly window: { readonly width: number; readonly height: number };
  readonly told: readonly BrowserNotice[];
  readonly charge: string | null;
  readonly secret: MemberSecret;
};

/** Destroys now what is still to be destroyed at a place, or of the whole browser it is in, since nothing new may be
 *  kept where it would go too. */
async function forgetFirst(
  state: FetchState,
  owner: OwnerName,
  site: string,
  whose: string,
): Promise<BrowserRefusal | null> {
  const rows = state.rows(
    sql`SELECT * FROM ${FORGETTING} WHERE owner = ${owner} AND (site = '' OR (site = ${site} AND whose = ${whose}))`,
  );
  for (const row of rows) {
    const refused = await forgetNow(state, row);
    if (refused !== null) return refused;
  }
  return null;
}

type BeginCode = OwnHost | AddressCode | ChargeMalformed | NoticesUntold | SecretOther | BrowserDown | BrowserFull;

// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function beginSignIn(
  state: FetchState,
  ctx: CallContext,
  { site, whose, page, window, told, charge: stated, secret }: SignInToBegin,
): Promise<Outcome<{ readonly ticket: SignInTicket; readonly until: Instant }, BeginCode>> {
  const charge = stated?.trim() ? stated : null;
  if (charge !== null && charge.length > CHARGE_MAX) return refuse("charge_malformed");
  if (heldOwn(state, site)) return refuse("own_host");
  if (page !== null) {
    const read = readPublicAddress(page);
    if (!read.ok) return read;
    if (isUnprotected(read.value)) return refuse("address_not_https");
    if (heldOwn(state, hostOf(read.value))) return refuse("own_host");
  }
  const owner = ownerOf(state, ctx.caller);
  // A secret is made with the browser's name, so one made before a name was drawn is of another browser.
  if (owner === null) return refuse("secret_other");
  const undone = await forgetFirst(state, owner, site, whose);
  if (undone !== null) return toMember(undone);
  const presenting = presentedIn(ctx);
  const got = await state.browser.beginSignIn({ owner, secret, site, whose, page, presenting, window, told });
  if (!got.ok)
    switch (got.code) {
      case "notices-untold":
        return refuse("notices_untold");
      case "secret-other":
        return refuse("secret_other");
      case "not-https":
        return refuse("address_not_https");
      default:
        return secretToMember(state, got);
    }
  const { ticket } = got;
  const ends = state.now() + browserLimits.signInMs + browserLimits.awayMs;
  state.write(ctx.caller, (tx) => {
    runIn(tx, sql`DELETE FROM ${SIGN_IN} WHERE until_ms <= ${state.now()}`);
    runIn(
      tx,
      sql`INSERT INTO ${LOGIN} (member, site, whose, charge, way, begun_at) VALUES (${ctx.caller}, ${site}, ${whose}, ${charge}, NULL, ${state.instant()}) ON CONFLICT (member, site, whose) DO UPDATE SET charge = excluded.charge, way = NULL, begun_at = excluded.begun_at`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${SIGN_IN} (ticket, member, session, site, whose, until_ms) VALUES (${sha256(ticket)}, ${ctx.caller}, ${String(ctx.session)}, ${site}, ${whose}, ${ends})`,
    );
  });
  keepBrowserOf(state, ctx);
  return accept({ ticket, until: instantOf(state, got.until) });
}

/** Rules on what a sign-in asks, of which only each request's origin is told: the first page goes at its host's pace,
 *  and all else as a page's parts do. */
// canon:y0zxhv — How a fetch is admitted
const signInOversight = (state: FetchState): Oversight => ({
  async rule({ address, for: what, by }: Leaving): Promise<Ruling> {
    const read = readPublicAddress(address);
    if (!read.ok || heldOwn(state, hostOf(read.value))) return { go: false };
    const host = hostOf(read.value);
    const held = what === "document" && by === "asked" ? await admit(state, host) : cooling(state, host);
    return held === null ? { go: true, to: null } : { go: false };
  },
  answered: (host, status, retryAfter) => void heard(state, hostOf(`https://${host}/`), status, retryAfter),
});

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export async function joinSourceSignIn(
  fetching: Fetching,
  ctx: CallContext,
  request: Request,
  ticket: unknown,
): Promise<
  | Accepted<{ readonly response: Response; readonly ended: Promise<void> }>
  | Refused<NotASession | SignInOver>
  | BrowserRefusal
> {
  const state = FetchState.of(fetching);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  if (typeof ticket !== "string") return refuse("sign_in_over");
  const row = state.row(
    sql`SELECT site, whose FROM ${SIGN_IN} WHERE ticket = ${sha256(ticket)} AND member = ${ctx.caller} AND session = ${String(ctx.session)} AND until_ms > ${state.now()}`,
  );
  if (row === null) return refuse("sign_in_over");
  const got = await state.browser.joinSignIn(request, ticket as SignInTicket, signInOversight(state));
  if (!got.ok) return got.code === "ticket-over" ? refuse("sign_in_over") : browserRefusal(state, got);
  const ended = got.ended.then((result) => {
    if (!result.ok) return;
    const place = placesOf(state, ctx.caller).find(({ site, whose }) => site === row.site && whose === row.whose);
    if (place !== undefined) learnWay(state, place, result.remembered.way);
  });
  // How they are known there is asked again where this could not keep it.
  return accept({ response: got.response, ended: ended.catch(() => {}) });
}

// ---- for a run ----

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export async function openSourceSignIn(
  fetching: Fetching,
  ctx: CallContext,
  { place, run, secret }: { readonly place: SourcePlace; readonly run: Id<string>; readonly secret: MemberSecret },
): Promise<
  | Accepted<{ readonly opening: Opening; readonly until: Instant }>
  | Refused<
      | NotASession
      | FetchNotCallers
      | ActNotInForce
      | LoginAbsent
      | LoginNotDirected
      | ChargeMembersAct
      | NotRemembered
      | SecretOther
    >
  | BrowserRefusal
> {
  const state = FetchState.of(fetching);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const mandate = asked(() => state.mandates.get("run")?.(ctx, run) ?? null);
  if (mandate === null) return refuse("act_not_in_force");
  if (mandate.member !== ctx.caller) return refuse("fetch_not_callers");
  const found = placeFor(state, ctx.caller, place, state.contribute(ctx));
  if (!found.ok) return found;
  const { site, whose, charge } = found.value;
  if (charge !== null) return refuse("charge_members_act");
  if (asked(() => mandate.directsLogin({ site, whose })) !== true) return refuse("login_not_directed");
  const got = await openWith(state, found.value, secret);
  if (!got.ok) return got;
  const { opening } = got.value;
  const until = instantOf(state, got.value.until);
  state.write(ctx.caller, (tx) => {
    runIn(tx, sql`DELETE FROM ${OPENING} WHERE until_ms <= ${state.now()}`);
    runIn(
      tx,
      sql`INSERT INTO ${OPENING} (opening, member, site, whose, run, until_ms) VALUES (${sha256(String(opening))}, ${ctx.caller}, ${site}, ${whose}, ${run}, ${Date.parse(until)})`,
    );
  });
  return accept({ opening, until });
}

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export async function closeSourceSignIn(fetching: Fetching, member: Actor, opening: Opening | null): Promise<void> {
  const state = FetchState.of(fetching);
  state.write(null, (tx) => {
    if (opening !== null)
      return void runIn(
        tx,
        sql`DELETE FROM ${OPENING} WHERE opening = ${sha256(String(opening))} AND member = ${member}`,
      );
    for (const table of [OPENING, SIGN_IN]) runIn(tx, sql`DELETE FROM ${table} WHERE member = ${member}`);
  });
  const owner = ownerOf(state, member);
  if (owner !== null) await state.browser.close({ owner, opening });
}

// ---- what a member sees and forgets ----

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function listLogins(
  state: FetchState,
  ctx: CallContext,
): Promise<Outcome<readonly SourceLogin[], BrowserDown | BrowserFull>> {
  const owner = ownerOf(state, ctx.caller);
  if (owner === null) return accept([]);
  const told = await state.browser.remembered(owner);
  if (!told.ok) return toMember(browserRefusal(state, told));
  const kept = placesOf(state, ctx.caller);
  const contributes = state.contribute(ctx);
  const shown = told.places.flatMap(({ site, whose, way, since, used, asksAgain, saved }): readonly SourceLogin[] => {
    const place = kept.find((one) => one.site === site && one.whose === whose);
    if (place === undefined || (whose === "team" && !contributes)) return [];
    const [first, last] = [instantOf(state, since), instantOf(state, used)];
    return [{ site, whose, kind: way, charge: place.charge, since: first, used: last, asksAgain, saved }];
  });
  return accept(shown);
}

/** Forgets a place of the caller's from this commit on, and destroys it at once where the browser can be asked. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function withdrawLogin(
  state: FetchState,
  ctx: CallContext,
  { site, whose }: SourcePlace,
): Promise<SignInForgotten> {
  const owner = ownerOf(state, ctx.caller);
  if (owner === null) return { destroyed: true };
  state.write(ctx.caller, (tx) => forgetPlaceIn(state, tx, { owner, member: ctx.caller }, { site, whose }));
  keepBrowserOf(state, ctx);
  const destroyed = (await forgetFirst(state, owner, site, whose)) === null;
  if (!destroyed) await arm(state.scheduler);
  return { destroyed };
}

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function giveUp(state: FetchState, ctx: CallContext, site: string): Promise<void> {
  state.write(ctx.caller, (tx) => {
    const held = runIn(
      tx,
      sql`SELECT l.member, o.owner FROM ${LOGIN} l JOIN ${OWNER} o ON o.member = l.member WHERE l.site = ${site} AND l.whose = 'team'`,
    );
    for (const row of held)
      forgetPlaceIn(
        state,
        tx,
        { owner: String(row.owner) as OwnerName, member: String(row.member) as Actor },
        { site, whose: "team" },
      );
  });
  keepBrowserOf(state, ctx);
  await arm(state.scheduler);
}

export async function forgetSaved(
  state: FetchState,
  ctx: CallContext,
  { site, whose }: { readonly site: SiteName; readonly whose: Whose },
): Promise<Outcome<SignInForgotten, BrowserDown | BrowserFull>> {
  const owner = ownerOf(state, ctx.caller);
  if (owner === null) return accept({ destroyed: true });
  const got = await state.browser.forgetSaved({ owner, site, whose });
  if (!got.ok) return toMember(browserRefusal(state, got));
  keepBrowserOf(state, ctx);
  return accept({ destroyed: true });
}

export async function mend(
  state: FetchState,
  ctx: CallContext,
  { from, to }: { readonly from: MemberSecret; readonly to: MemberSecret },
): Promise<Outcome<{ readonly mended: true }, SecretOther | BrowserDown | BrowserFull>> {
  const owner = ownerOf(state, ctx.caller);
  if (owner !== null) {
    const got = await state.browser.changeSecret({ owner, from, to });
    if (!got.ok) return got.code === "secret-other" ? refuse("secret_other") : secretToMember(state, got);
  }
  keepBrowserOf(state, ctx);
  return accept({ mended: true });
}

// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export function forgetMemberSignIns(fetching: Fetching, tx: Transaction, member: Actor): void {
  const state = FetchState.of(fetching);
  forgetMemberIn(state, joinTransaction(tx, state.store), member);
}

// ---- the consumer ----

export const armMemberSignIns = (fetching: Fetching): Promise<Instant | null> => arm(FetchState.of(fetching).scheduler);

/** How many things one run destroys, and how long after each try that failed the next is made, at most. */
const BATCH = 10;
const REST_MOST = 24 * 60 * MINUTE;

/** The members a browser is kept for who are active no more. One of whom that cannot be told is left. */
const departed = (state: FetchState): readonly Actor[] =>
  state
    .rows(sql`SELECT member FROM ${OWNER} ORDER BY member`)
    .map(({ member }) => String(member) as Actor)
    .filter((member) => asked(() => state.activeMember(member)) === false);

// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
function nextDue(state: FetchState, now: Instant): Instant | null {
  if (departed(state).length > 0) return now;
  const due = state.row(sql`SELECT MIN(due) AS due FROM ${FORGETTING}`)?.due ?? null;
  return due === null ? null : instantAt(Number(due), "millisecond");
}

/** Destroys what one row says is to be, or puts it off. */
async function destroy(state: FetchState, row: Row): Promise<boolean> {
  const refused = await forgetNow(state, row);
  if (refused === null) return true;
  const rest = (restOf(refused, state.now()) - state.now()) * 2 ** Math.min(Number(row.tries), 10);
  const due = state.now() + Math.min(REST_MOST, Math.max(MINUTE, rest));
  state.put(
    sql`UPDATE ${FORGETTING} SET due = ${due}, tries = tries + 1 WHERE owner = ${row.owner ?? null} AND site = ${row.site ?? null} AND whose = ${row.whose ?? null}`,
  );
  return false;
}

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const forgetConsumer = (state: FetchState): ConsumerSpec => ({
  name: "forget-sign-ins",
  phase: must(parsePhase(2), "the consumer's phase"),
  wake: (now) => nextDue(state, now),
  due: (now) => nextDue(state, now),
  holdsItself: false,
  run: async () => {
    let ended = false;
    for (const member of departed(state)) {
      state.write(null, (tx) => forgetMemberIn(state, tx, member));
      ended = true;
    }
    const due = state.rows(
      sql`SELECT * FROM ${FORGETTING} WHERE due <= ${state.now()} ORDER BY due, owner, site, whose LIMIT ${BATCH}`,
    );
    for (const row of due) ended = (await destroy(state, row)) || ended;
    return { endedRows: ended };
  },
});
