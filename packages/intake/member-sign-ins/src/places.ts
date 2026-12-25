// The browser kept for each member, by the name drawn for it, and the places in it: which a member may use now, what
// opens one for a single call or a run, and what of it is to be destroyed. What is remembered is the browser's own to
// keep and to open; nothing here opens it alone.
import type { Opening, OwnerName, SiteName } from "@civicsmith/fleet-browser";
import type {
  BrowserRefusal,
  LoginOtherHost,
  MemberPlaces,
  NotRemembered,
  OpeningOver,
  PlaceOpened,
  SecretOther,
  SignIn,
  SourcePlace,
} from "@civicsmith/intake-fetch";
import { compareInstants, type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { LoginKind, MemberSignIns, SignedInThrough } from "../contract.ts";
import { hostName } from "./address.ts";
import { accept, refuse } from "./outcome.ts";
import { browserRefusal, secretRefusal } from "./outlet.ts";
import { MemberSignInsState, runIn } from "./state.ts";
import { FORGETTING, HELD_PLACE, LOGIN, OPENING, OWNER, SIGN_IN } from "./tables.ts";

export type Whose = SourcePlace["whose"];

/** Whether a member was deactivated since their browser was drawn, or in that very instant: it is used for nothing from
 *  then on, though they came back before anybody destroyed it. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export function leftSince(state: MemberSignInsState, member: Actor, drawnAt: Instant): boolean {
  const left = state.lastDeparture(member);
  return left !== null && compareInstants(drawnAt, left) <= 0;
}

/** The name of the browser kept for a member, or `null` where none was drawn since they last joined the team. */
export function ownerOf(state: MemberSignInsState, member: Actor): OwnerName | null {
  const row = state.row(sql`SELECT owner, drawn_at FROM ${OWNER} WHERE member = ${member}`);
  return row === null || leftSince(state, member, String(row.drawn_at) as Instant)
    ? null
    : (String(row.owner) as OwnerName);
}

/** Every browser that is or was a member's and may still stand: the one kept for them, though they were deactivated
 *  since it was drawn, and each of which something is still to be destroyed. */
export const browsersOf = (state: MemberSignInsState, member: Actor): readonly OwnerName[] =>
  state
    .rows(
      sql`SELECT owner FROM ${OWNER} WHERE member = ${member} UNION SELECT owner FROM ${FORGETTING} WHERE member = ${member}`,
    )
    .map((row) => String(row.owner) as OwnerName);

/** The name of the browser kept for a member, drawn now where there is none. One left from before is owed its destruction in the same commit. */
export function ownerDrawn(state: MemberSignInsState, member: Actor): OwnerName {
  const held = ownerOf(state, member);
  if (held !== null) return held;
  const owner = state.drawn(24) as OwnerName;
  state.write(member, (tx) => {
    forgetMemberIn(state, tx, member);
    runIn(tx, sql`INSERT INTO ${OWNER} (member, owner, drawn_at) VALUES (${member}, ${owner}, ${state.instant()})`);
  });
  return owner;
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

const placed = (owner: OwnerName, row: Row): Placed => ({
  owner,
  member: String(row.member) as Actor,
  site: String(row.site) as SiteName,
  whose: String(row.whose) as Whose,
  charge: row.charge === null ? null : String(row.charge),
  way: row.way === null ? null : (String(row.way) as LoginKind),
});

/** Every place a member began to sign in at. One to be forgotten is none from the commit that says so. */
export function placesOf(state: MemberSignInsState, member: Actor): readonly Placed[] {
  const owner = ownerOf(state, member);
  return owner === null
    ? []
    : state.rows(sql`SELECT * FROM ${LOGIN} WHERE member = ${member}`).map((row) => placed(owner, row));
}

/** The place a member may use now, by what is kept here alone, so that it can be asked inside a transaction. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export function placeFor(
  state: MemberSignInsState,
  member: Actor,
  { site: given, whose }: SourcePlace,
): Outcome<Placed, NotRemembered> {
  const site = hostName(given);
  const found = placesOf(state, member).find((place) => place.site === site && place.whose === whose);
  return found === undefined ? refuse("not_remembered") : accept(found);
}

/** Whether what is remembered at a place could go to a host: what a page set goes where the source's cookies say, and
 *  the answer to a box, or a key, to the place's one host. */
const goesTo = ({ site, way }: Pick<Placed, "site" | "way">, host: string): boolean =>
  way === null || way === "page" || host === site;

// ---- openings ----

/** Whether an opening is of this run, this member and this place, and has not ended. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
function standsFor(
  state: MemberSignInsState,
  opening: Opening,
  member: Actor,
  { site, whose }: SourcePlace,
  run: string,
): boolean {
  if (ownerOf(state, member) === null) return false;
  const row = state.row(
    sql`SELECT 1 AS stands FROM ${OPENING} WHERE opening = ${sha256(String(opening))} AND member = ${member} AND site = ${hostName(site)} AND whose = ${whose} AND run = ${run} AND until_ms > ${state.now()}`,
  );
  return row !== null;
}

/** Keeps how a member is known at a place. */
export const learnWay = (state: MemberSignInsState, { member, site, whose }: Placed, way: LoginKind): void =>
  state.put(sql`UPDATE ${LOGIN} SET way = ${way} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);

/** Opens a place for the call: with the member's secret, or by the opening their page made for the run. */
async function opened(
  state: MemberSignInsState,
  place: Placed,
  signIn: SignIn,
  host: string,
): Promise<Outcome<PlaceOpened, NotRemembered | SecretOther | LoginOtherHost | OpeningOver> | BrowserRefusal> {
  if (place.way === null) {
    const told = await state.browser.remembered(place.owner);
    if (!told.ok) return browserRefusal(state, told);
    const held = told.places.find(({ site, whose }) => site === place.site && whose === place.whose);
    if (held === undefined) return refuse("not_remembered");
    learnWay(state, place, held.way);
    if (!goesTo(held, host)) return refuse("login_other_host");
  }
  const { owner } = place;
  if ("opening" in signIn) return accept({ opening: signIn.opening, end: async () => {} });
  const got = await openWith(state, place, signIn.secret);
  if (!got.ok) return got;
  const { opening } = got.value;
  let ended: Promise<void> | null = null;
  return accept({
    opening,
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
  state: MemberSignInsState,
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

/** What `intake/fetch` asks of members' places, at each fetch made signed in. */
export const memberPlaces = (state: MemberSignInsState): MemberPlaces => ({
  placeFor(member, given, host) {
    const found = placeFor(state, member, given);
    if (!found.ok) return found;
    const { site, whose, charge } = found.value;
    return goesTo(found.value, host) ? accept({ place: { site, whose }, charge }) : refuse("login_other_host");
  },
  standsFor: (opening, member, place, run) => standsFor(state, opening, member, place, run),
  async open(member, signIn, host) {
    const found = placeFor(state, member, signIn.place);
    return found.ok ? opened(state, found.value, signIn, host) : found;
  },
});

// ---- what is to be destroyed ----

/** Has a place forgotten: it is used no more from the commit on, and is owed its destruction. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:rmtktn — The consequences of a change are written before the record of the change
export function forgetPlaceIn(
  state: MemberSignInsState,
  tx: Transaction,
  { owner, member }: Pick<Placed, "owner" | "member">,
  { site, whose }: { readonly site: string; readonly whose: string },
): void {
  runIn(tx, sql`DELETE FROM ${LOGIN} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);
  runIn(tx, sql`DELETE FROM ${OPENING} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);
  runIn(tx, sql`DELETE FROM ${SIGN_IN} WHERE member = ${member} AND site = ${site} AND whose = ${whose}`);
  oweForgetting(state, tx, { owner, member }, site, whose);
}

const oweForgetting = (
  state: MemberSignInsState,
  tx: Transaction,
  { owner, member }: { readonly owner: string; readonly member: Actor },
  site: string,
  whose: string,
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${FORGETTING} (owner, site, whose, member, due, tries) VALUES (${owner}, ${site}, ${whose}, ${member}, ${state.now()}, 0) ON CONFLICT (owner, site, whose) DO UPDATE SET due = excluded.due`,
  );

/** Has a member's whole browser forgotten, its name with it, so that one who comes back is given another. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export function forgetMemberIn(state: MemberSignInsState, tx: Transaction, member: Actor): void {
  const [row] = runIn(tx, sql`DELETE FROM ${OWNER} WHERE member = ${member} RETURNING owner`);
  for (const table of [LOGIN, OPENING, SIGN_IN, HELD_PLACE])
    runIn(tx, sql`DELETE FROM ${table} WHERE member = ${member}`);
  if (row !== undefined) oweForgetting(state, tx, { owner: String(row.owner), member }, "", "");
}

/** Destroys what one row says is to be, and drops the row once that is confirmed; or says why it could not be asked. The
 *  row is read again first: one that another call has done with meanwhile says nothing of what was signed in to since. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function forgetNow(state: MemberSignInsState, row: Row): Promise<BrowserRefusal | null> {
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

// ---- the places a document came through ----

const holdPlace = (tx: Transaction, document: string, member: string, site: string, whose: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${HELD_PLACE} (document, member, site, whose) VALUES (${document}, ${member}, ${site}, ${whose}) ON CONFLICT DO NOTHING`,
  );

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function keepDocumentPlace(
  signIns: MemberSignIns,
  tx: Transaction,
  document: Id<string>,
  through: SignedInThrough,
): void {
  const own = joinTransaction(tx, MemberSignInsState.of(signIns).store);
  if ("document" in through) {
    for (const row of runIn(
      own,
      sql`SELECT member, site, whose FROM ${HELD_PLACE} WHERE document = ${through.document}`,
    ))
      holdPlace(own, document, String(row.member), String(row.site), String(row.whose));
    return;
  }
  const site = hostName(through.place.site);
  if (site === null) throw new TypeError("member-sign-ins: a place a document came through names no site");
  holdPlace(own, document, through.member, site, through.place.whose);
}

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function forgetPlacesOf(signIns: MemberSignIns, tx: Transaction, document: Id<string>): void {
  const state = MemberSignInsState.of(signIns);
  const own = joinTransaction(tx, state.store);
  for (const row of runIn(own, sql`SELECT member, site, whose FROM ${HELD_PLACE} WHERE document = ${document}`)) {
    const member = String(row.member) as Actor;
    const owner = ownerOf(state, member);
    if (owner !== null)
      forgetPlaceIn(state, own, { owner, member }, { site: String(row.site), whose: String(row.whose) });
  }
  runIn(own, sql`DELETE FROM ${HELD_PLACE} WHERE document = ${document}`);
}
