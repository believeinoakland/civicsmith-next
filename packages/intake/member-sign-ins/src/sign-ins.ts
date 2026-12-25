// A member's own sign-ins at a source: begun and joined by their hand alone, on the source's own page in the team's
// browser; opened for a run they direct; shown to them alone; and destroyed when they say so, when a document captured
// through one is expunged, when the team gives an account up, and when the member leaves.
import type {
  BrowserNotice,
  MemberSecret,
  Opening,
  OwnerName,
  SignInTicket,
  SiteName,
  Unanswered,
} from "@civicsmith/fleet-browser";
import { browserLimits } from "@civicsmith/fleet-browser";
import {
  type ActNotInForce,
  type AddressCode,
  type BrowserDown,
  type BrowserFull,
  type BrowserRefusal,
  type ChargeMembersAct,
  type FetchNotCallers,
  keepBrowser,
  type LoginAbsent,
  type LoginNotDirected,
  loginDirected,
  type NotRemembered,
  type OwnHost,
  readPublicAddress,
  type SecretOther,
  type SourcePlace,
  signInOversight,
} from "@civicsmith/intake-fetch";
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
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  ChargeMalformed,
  MemberSignIns,
  NoticesUntold,
  SignInForgotten,
  SignInOver,
  SourceLogin,
} from "../contract.ts";
import { heldOwn, hostName, isUnprotected } from "./address.ts";
import { accept, must, refuse } from "./outcome.ts";
import { browserRefusal, instantOf, restOf, secretRefusal } from "./outlet.ts";
import {
  browsersOf,
  forgetMemberIn,
  forgetNow,
  forgetPlaceIn,
  learnWay,
  leftSince,
  openWith,
  ownerDrawn,
  ownerOf,
  placeFor,
  placesOf,
  type Whose,
} from "./places.ts";
import { MemberSignInsState, ownSession, runIn } from "./state.ts";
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
function secretToMember(
  state: MemberSignInsState,
  got: Unanswered,
): ReturnType<typeof toMember> | Refused<SecretOther> {
  const refusal = secretRefusal(state, got);
  return refusal.code === "secret_other" ? refusal : toMember(refusal);
}

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export function browserOwner(signIns: MemberSignIns, ctx: CallContext): Outcome<OwnerName, NotASession> {
  const state = MemberSignInsState.of(signIns);
  return ownSession(state, ctx) ? accept(ownerDrawn(state, ctx.caller)) : refuse("not_a_session");
}

/** The same for their page, with the alarm armed for a browser left from before that this drew another in place of. */
export async function browserNamed(state: MemberSignInsState, ctx: CallContext): Promise<OwnerName> {
  const held = ownerOf(state, ctx.caller);
  const owner = held ?? ownerDrawn(state, ctx.caller);
  keepBrowser(state.fetching, ctx);
  if (held === null) await arm(state.scheduler);
  return owner;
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

/** Destroys now what is still to be destroyed at a member's place, and every whole browser of theirs that is: nothing
 *  new may be kept where it would go too, and none of it is destroyed while one left from before still stands. */
async function forgetFirst(
  state: MemberSignInsState,
  member: Actor,
  site: string,
  whose: string,
): Promise<BrowserRefusal | null> {
  const rows = state.rows(
    sql`SELECT * FROM ${FORGETTING} WHERE member = ${member} AND (site = '' OR (site = ${site} AND whose = ${whose}))`,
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
  state: MemberSignInsState,
  ctx: CallContext,
  { site, whose, page, window, told, charge: stated, secret }: SignInToBegin,
): Promise<Outcome<{ readonly ticket: SignInTicket; readonly until: Instant }, BeginCode>> {
  const charge = stated?.trim() ? stated : null;
  if (charge !== null && charge.length > CHARGE_MAX) return refuse("charge_malformed");
  if (heldOwn(state, `https://${site}/`)) return refuse("own_host");
  if (page !== null) {
    const read = readPublicAddress(page);
    if (!read.ok) return read;
    if (isUnprotected(read.value)) return refuse("address_not_https");
    if (heldOwn(state, read.value)) return refuse("own_host");
  }
  const owner = ownerOf(state, ctx.caller);
  // A secret is made with the browser's name, so one made before a name was drawn is of another browser.
  if (owner === null) return refuse("secret_other");
  const undone = await forgetFirst(state, ctx.caller, site, whose);
  if (undone !== null) return toMember(undone);
  const presenting = { identification: ctx.browser, hints: ctx.browserHints };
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
  keepBrowser(state.fetching, ctx);
  return accept({ ticket, until: instantOf(state, got.until) });
}

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export async function joinSourceSignIn(
  signIns: MemberSignIns,
  ctx: CallContext,
  request: Request,
  ticket: unknown,
): Promise<
  | Accepted<{ readonly response: Response; readonly ended: Promise<void> }>
  | Refused<NotASession | SignInOver>
  | BrowserRefusal
> {
  const state = MemberSignInsState.of(signIns);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  if (typeof ticket !== "string" || ownerOf(state, ctx.caller) === null) return refuse("sign_in_over");
  const row = state.row(
    sql`SELECT site, whose FROM ${SIGN_IN} WHERE ticket = ${sha256(ticket)} AND member = ${ctx.caller} AND session = ${String(ctx.session)} AND until_ms > ${state.now()}`,
  );
  if (row === null) return refuse("sign_in_over");
  const got = await state.browser.joinSignIn(request, ticket as SignInTicket, signInOversight(state.fetching));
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
  signIns: MemberSignIns,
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
  const state = MemberSignInsState.of(signIns);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const named = { site: hostName(place.site) ?? place.site, whose: place.whose };
  const directed = loginDirected(state.fetching, ctx, run, named);
  if (!directed.ok && directed.code !== "login_not_directed") return directed;
  if (place.whose === "team" && !state.contribute(ctx)) return refuse("login_absent");
  const found = placeFor(state, ctx.caller, place);
  if (!found.ok) return found;
  const { site, whose, charge } = found.value;
  if (charge !== null) return refuse("charge_members_act");
  if (!directed.ok) return directed;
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
export async function closeSourceSignIn(signIns: MemberSignIns, member: Actor, opening: Opening | null): Promise<void> {
  const state = MemberSignInsState.of(signIns);
  state.write(null, (tx) => {
    if (opening !== null)
      return void runIn(
        tx,
        sql`DELETE FROM ${OPENING} WHERE opening = ${sha256(String(opening))} AND member = ${member}`,
      );
    for (const table of [OPENING, SIGN_IN]) runIn(tx, sql`DELETE FROM ${table} WHERE member = ${member}`);
  });
  for (const owner of browsersOf(state, member)) await state.browser.close({ owner, opening });
}

// ---- what a member sees and forgets ----

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function listLogins(
  state: MemberSignInsState,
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
  state: MemberSignInsState,
  ctx: CallContext,
  { site, whose }: SourcePlace,
): Promise<SignInForgotten> {
  keepBrowser(state.fetching, ctx);
  const owner = ownerOf(state, ctx.caller);
  state.write(ctx.caller, (tx) => {
    // One left from before they were deactivated still has the place, until the whole of it is destroyed.
    if (owner === null) forgetMemberIn(state, tx, ctx.caller);
    else forgetPlaceIn(state, tx, { owner, member: ctx.caller }, { site, whose });
  });
  const destroyed = (await forgetFirst(state, ctx.caller, site, whose)) === null;
  if (!destroyed) await arm(state.scheduler);
  return { destroyed };
}

// canon:drdgpk — Supply your own source login so a refused capture can succeed
export async function giveUp(state: MemberSignInsState, ctx: CallContext, site: string): Promise<void> {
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
  keepBrowser(state.fetching, ctx);
  await arm(state.scheduler);
}

export async function forgetSaved(
  state: MemberSignInsState,
  ctx: CallContext,
  { site, whose }: { readonly site: SiteName; readonly whose: Whose },
): Promise<Outcome<SignInForgotten, BrowserDown | BrowserFull>> {
  if (ownerOf(state, ctx.caller) === null) state.write(ctx.caller, (tx) => forgetMemberIn(state, tx, ctx.caller));
  const undone = await forgetFirst(state, ctx.caller, site, whose);
  if (undone !== null) {
    await arm(state.scheduler);
    return toMember(undone);
  }
  const owner = ownerOf(state, ctx.caller);
  if (owner !== null) {
    const got = await state.browser.forgetSaved({ owner, site, whose });
    if (!got.ok) return toMember(browserRefusal(state, got));
  }
  keepBrowser(state.fetching, ctx);
  return accept({ destroyed: true });
}

export async function mend(
  state: MemberSignInsState,
  ctx: CallContext,
  { from, to }: { readonly from: MemberSecret; readonly to: MemberSecret },
): Promise<Outcome<{ readonly mended: true }, SecretOther | BrowserDown | BrowserFull>> {
  const owner = ownerOf(state, ctx.caller);
  if (owner !== null) {
    const got = await state.browser.changeSecret({ owner, from, to });
    if (!got.ok) return got.code === "secret-other" ? refuse("secret_other") : secretToMember(state, got);
  }
  keepBrowser(state.fetching, ctx);
  return accept({ mended: true });
}

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function forgetMemberSignIns(signIns: MemberSignIns, member: Actor): Promise<void> {
  const state = MemberSignInsState.of(signIns);
  state.write(null, (tx) => forgetMemberIn(state, tx, member));
  await arm(state.scheduler);
}

// ---- the consumer ----

export const armMemberSignIns = (signIns: MemberSignIns): Promise<Instant | null> =>
  arm(MemberSignInsState.of(signIns).scheduler);

/** How many things one run destroys, and how long after each try that failed the next is made, at most. */
const BATCH = 10;
const REST_MOST = 24 * 60 * MINUTE;

/** What another package's reader answers, or `null` where it cannot tell. */
function asked<T>(reader: () => T): T | null {
  try {
    return reader();
  } catch {
    return null;
  }
}

/** The members a browser is kept for who are active no more, or were deactivated since it was drawn. One of whom
 *  neither can be told is left. */
const departed = (state: MemberSignInsState): readonly Actor[] =>
  state
    .rows(sql`SELECT member, drawn_at FROM ${OWNER} ORDER BY member`)
    .map((row) => ({ member: String(row.member) as Actor, drawnAt: String(row.drawn_at) as Instant }))
    .filter(
      ({ member, drawnAt }) =>
        asked(() => state.activeMember(member)) === false || asked(() => leftSince(state, member, drawnAt)) === true,
    )
    .map(({ member }) => member);

// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
function nextDue(state: MemberSignInsState, now: Instant): Instant | null {
  if (departed(state).length > 0) return now;
  const due = state.row(sql`SELECT MIN(due) AS due FROM ${FORGETTING}`)?.due ?? null;
  return due === null ? null : instantAt(Number(due), "millisecond");
}

/** Destroys what one row says is to be, or puts it off. */
async function destroy(state: MemberSignInsState, row: Row): Promise<boolean> {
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
export const forgetConsumer = (state: MemberSignInsState): ConsumerSpec => ({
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
