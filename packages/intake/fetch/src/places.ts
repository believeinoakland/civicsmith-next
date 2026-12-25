// The browser kept for each member, by the name drawn for it, and the places in it: which a member may use now, what
// opens one for a single call or a run, and what of it is to be destroyed. What is remembered is the browser's own to
// keep and to open; nothing here opens it alone.
import type { Opening, OwnerName, SiteName } from "@civicsmith/fleet-browser";
import { type Id, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  BrowserRefusal,
  Fetching,
  LoginAbsent,
  LoginKind,
  LoginOtherHost,
  NotRemembered,
  OpeningOver,
  SecretOther,
  SignedInThrough,
  SignIn,
  SourcePlace,
} from "../contract.ts";
import { hostName } from "./address.ts";
import { accept, refuse } from "./outcome.ts";
import { browserRefusal, secretRefusal } from "./outlet.ts";
import { FetchState, runIn } from "./state.ts";
import { FORGETTING, HELD_PLACE, LOGIN, OPENING, OWNER, SIGN_IN } from "./tables.ts";

export type Whose = SourcePlace["whose"];

/** The name of the browser kept for a member, or `null` where none was drawn. */
export function ownerOf(state: FetchState, member: Actor): OwnerName | null {
  const row = state.row(sql`SELECT owner FROM ${OWNER} WHERE member = ${member}`);
  return row === null ? null : (String(row.owner) as OwnerName);
}

/** The same, drawn now where there is none. */
export function ownerDrawn(state: FetchState, member: Actor): OwnerName {
  const held = ownerOf(state, member);
  if (held !== null) return held;
  state.put(
    sql`INSERT INTO ${OWNER} (member, owner, drawn_at) VALUES (${member}, ${state.drawn(24)}, ${state.instant()}) ON CONFLICT (member) DO NOTHING`,
    member,
  );
  return ownerOf(state, member) as OwnerName;
}

/** A place of a member's, as this package keeps it. */
export type Placed = {
  readonly owner: OwnerName;
  readonly member: Actor;
  readonly site: SiteName;
  readonly whose: Whose;
  readonly charge: string | null;
  /** How they are known there, `null` until that was learned. */
  readonly way: LoginKind | null;
};

const placed = (row: Row): Placed => ({
  owner: String(row.owner) as OwnerName,
  member: String(row.member) as Actor,
  site: String(row.site) as SiteName,
  whose: String(row.whose) as Whose,
  charge: row.charge === null ? null : String(row.charge),
  way: row.way === null ? null : (String(row.way) as LoginKind),
});

/** Every place a member began to sign in at. One to be forgotten is none from the commit that says so. */
export const placesOf = (state: FetchState, member: Actor): readonly Placed[] =>
  state
    .rows(sql`SELECT l.*, o.owner FROM ${LOGIN} l JOIN ${OWNER} o ON o.member = l.member WHERE l.member = ${member}`)
    .map(placed);

/** The place a member may use now, by what is kept here alone, so that it can be asked inside a transaction. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export function placeFor(
  state: FetchState,
  member: Actor,
  { site: given, whose }: SourcePlace,
  contributes: boolean,
): Outcome<Placed, LoginAbsent | NotRemembered> {
  if (whose === "team" && !contributes) return refuse("login_absent");
  const site = hostName(given);
  const found = placesOf(state, member).find((place) => place.site === site && place.whose === whose);
  return found === undefined ? refuse("not_remembered") : accept(found);
}

/** Whether what is remembered at a place could go to a host: what a page set goes where the source's cookies say, and
 *  the answer to a box, or a key, to the place's one host. */
export const goesTo = ({ site, way }: Pick<Placed, "site" | "way">, host: string): boolean =>
  way === null || way === "page" || host === site;

// ---- openings ----

/** A place opened for the work of one call. `end` closes it, once, and never fails. */
export type Session = {
  readonly opening: Opening;
  readonly whose: Whose;
  readonly end: () => Promise<void>;
};

/** Whether an opening is of this run, this member and this place, and has not ended. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const standsFor = (state: FetchState, opening: Opening, { member, site, whose }: Placed, run: string): boolean =>
  state.row(
    sql`SELECT 1 AS stands FROM ${OPENING} WHERE opening = ${sha256(String(opening))} AND member = ${member} AND site = ${site} AND whose = ${whose} AND run = ${run} AND until_ms > ${state.now()}`,
  ) !== null;

/** Keeps how a member is known at a place. */
export const learnWay = (state: FetchState, { member, site, whose }: Placed, way: LoginKind): void =>
  state.put(sql`UPDATE ${LOGIN} SET way = ${way} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);

/** Opens a place for the call: with the member's secret, or by the opening their page made for the run. */
export async function opened(
  state: FetchState,
  place: Placed,
  signIn: SignIn,
  host: string,
): Promise<Outcome<Session, NotRemembered | SecretOther | LoginOtherHost | OpeningOver> | BrowserRefusal> {
  if (place.way === null) {
    const told = await state.browser.remembered(place.owner);
    if (!told.ok) return browserRefusal(state, told);
    const held = told.places.find(({ site, whose }) => site === place.site && whose === place.whose);
    if (held === undefined) return refuse("not_remembered");
    learnWay(state, place, held.way);
    if (!goesTo(held, host)) return refuse("login_other_host");
  }
  const { owner, whose } = place;
  if ("opening" in signIn) return accept({ opening: signIn.opening, whose, end: async () => {} });
  const got = await openWith(state, place, signIn.secret);
  if (!got.ok) return got;
  const { opening } = got.value;
  let ended: Promise<void> | null = null;
  return accept({
    opening,
    whose,
    end: () => {
      ended ??= state.browser.close({ owner, opening }).then(
        () => {},
        () => {},
      );
      return ended;
    },
  });
}

/** Has the browser open a place with the member's secret. */
export async function openWith(
  state: FetchState,
  { owner, site, whose }: Placed,
  secret: Extract<SignIn, { readonly secret: unknown }>["secret"],
): Promise<
  Outcome<{ readonly opening: Opening; readonly until: string }, NotRemembered | SecretOther> | BrowserRefusal
> {
  const got = await state.browser.open({ owner, secret, site, whose });
  if (got.ok) return accept({ opening: got.opening, until: got.until });
  switch (got.code) {
    case "secret-other":
      return refuse("secret_other");
    case "not-remembered":
      return refuse("not_remembered");
    default:
      return secretRefusal(state, got);
  }
}

// ---- what is to be destroyed ----

/** Has a place forgotten: it is used no more from the commit on, and is owed its destruction. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:rmtktn — The consequences of a change are written before the record of the change
export function forgetPlaceIn(
  state: FetchState,
  tx: Transaction,
  { owner, member }: Pick<Placed, "owner" | "member">,
  { site, whose }: { readonly site: string; readonly whose: string },
): void {
  runIn(tx, sql`DELETE FROM ${LOGIN} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);
  runIn(tx, sql`DELETE FROM ${OPENING} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);
  runIn(tx, sql`DELETE FROM ${SIGN_IN} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);
  oweForgetting(state, tx, owner, site, whose);
}

const oweForgetting = (state: FetchState, tx: Transaction, owner: string, site: string, whose: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${FORGETTING} (owner, site, whose, due, tries) VALUES (${owner}, ${site}, ${whose}, ${state.now()}, 0) ON CONFLICT (owner, site, whose) DO UPDATE SET due = excluded.due`,
  );

/** Has a member's whole browser forgotten, its name with it, so that one who comes back is given another. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export function forgetMemberIn(state: FetchState, tx: Transaction, member: Actor): void {
  const [row] = runIn(tx, sql`DELETE FROM ${OWNER} WHERE member = ${member} RETURNING owner`);
  for (const table of [LOGIN, OPENING, SIGN_IN, HELD_PLACE])
    runIn(tx, sql`DELETE FROM ${table} WHERE member = ${member}`);
  if (row !== undefined) oweForgetting(state, tx, String(row.owner), "", "");
}

/** Destroys what one row says is to be, and drops the row once that is confirmed; or says why it could not be asked. The
 *  row is read again first: one that another call has done with meanwhile says nothing of what was signed in to since. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function forgetNow(state: FetchState, row: Row): Promise<BrowserRefusal | null> {
  const [owner, site, whose] = [String(row.owner) as OwnerName, String(row.site), String(row.whose)];
  const still = state.row(
    sql`SELECT due FROM ${FORGETTING} WHERE owner = ${owner} AND site = ${site} AND whose = ${whose}`,
  );
  if (still === null) return null;
  const got = await (site === ""
    ? state.browser.forgetMember(owner)
    : state.browser.forgetPlace({ owner, site: site as SiteName, whose: whose as Whose }));
  if (!got.ok) return browserRefusal(state, got);
  // What was owed anew while the browser worked is still to be destroyed.
  state.put(
    sql`DELETE FROM ${FORGETTING} WHERE owner = ${owner} AND site = ${site} AND whose = ${whose} AND due = ${still.due ?? null}`,
  );
  return null;
}

/** Whether the call may use what is the team's: a member's session while they hold contribute, and an assistant's run
 *  while its member does. */
export function mayUseTeams(state: FetchState, ctx: CallContext, member: Actor): boolean {
  if (ctx.class !== "assistant") return state.contribute(ctx);
  try {
    return state.memberContributes(member) === true;
  } catch {
    return false;
  }
}

// ---- the places a document came through ----

const holdPlace = (tx: Transaction, document: string, member: string, site: string, whose: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${HELD_PLACE} (document, member, site, whose) VALUES (${document}, ${member}, ${site}, ${whose}) ON CONFLICT DO NOTHING`,
  );

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function keepDocumentPlace(
  fetching: Fetching,
  tx: Transaction,
  document: Id<string>,
  through: SignedInThrough,
): void {
  const own = joinTransaction(tx, FetchState.of(fetching).store);
  if ("document" in through) {
    for (const row of runIn(
      own,
      sql`SELECT member, site, whose FROM ${HELD_PLACE} WHERE document = ${through.document}`,
    ))
      holdPlace(own, document, String(row.member), String(row.site), String(row.whose));
    return;
  }
  const site = hostName(through.place.site);
  if (site === null) throw new TypeError("fetch: a place a document came through names no site");
  holdPlace(own, document, through.member, site, through.place.whose);
}

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function forgetPlacesOf(fetching: Fetching, tx: Transaction, document: Id<string>): void {
  const state = FetchState.of(fetching);
  const own = joinTransaction(tx, state.store);
  for (const row of runIn(own, sql`SELECT member, site, whose FROM ${HELD_PLACE} WHERE document = ${document}`)) {
    const member = String(row.member) as Actor;
    const owner = ownerOf(state, member);
    if (owner !== null)
      forgetPlaceIn(state, own, { owner, member }, { site: String(row.site), whose: String(row.whose) });
  }
  runIn(own, sql`DELETE FROM ${HELD_PLACE} WHERE document = ${document}`);
}
