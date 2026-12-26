// Asking the sources: a reading from its beginning until each address was asked, by a turn or by a member's own act; and
// a copy that a member gives in its place.
import { arrivalsOf, documentFacts, documentsAt } from "@civicsmith/intake-capture";
import { judgeOrder, keepBrowser, readPublicAddress } from "@civicsmith/intake-fetch";
import type { StandingOrder } from "@civicsmith/intake-gathering";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type AddressCame, askAddress } from "@civicsmith/slice-operations";
import { addressClosed, addressKey } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { type BodyNext, bodyNext } from "./bodies.ts";
import { directedBy, judgeWaiting } from "./judging.ts";
import {
  beginLook,
  lookKept,
  looksBefore,
  mayAskArchives,
  moveReading,
  noteCame,
  placeOf,
  servedBefore,
} from "./looks.ts";
import { documentSight, followedSeen, isSeenOutside, pauseNow, runIn, type State, standingOf } from "./state.ts";
import { LOST } from "./states.ts";
import { addressesOf } from "./subjects.ts";
import { ADDRESS, LOOK, READING } from "./tables.ts";
import { readingHeld, readingTold } from "./told.ts";
import {
  addressRow,
  claim,
  holds,
  letGo,
  mayAskFrom,
  noTurnOf,
  runningAs,
  tellPassed,
  turnRead,
  turnTaken,
  turnUnsent,
} from "./turns.ts";
import { accept, atOf, msOf, refuse } from "./values.ts";

/** The code by which fetch refuses now to ask an address for something followed, or `null` where it would ask. */
export function refusedNow(state: State, ctx: CallContext, followed: C.FollowedId, address: string) {
  const read = readPublicAddress(address);
  if (!read.ok) return read.code;
  const order = { address: read.value, directedBy: directedBy(followed), signIn: null };
  const judged = judgeOrder(state.given.fetching, ctx, order);
  return judged.ok ? null : judged.code;
}

// ---- a reading ----

/** A reading under way, in hand by a mark. */
type InHand = { readonly followed: C.FollowedId; readonly reading: string; readonly mark: string };

/** The reading of something followed that is under way, or `null`. */
const underWay = (state: State, followed: string): string | null => {
  const [row] = state.rows(
    sql`SELECT reading FROM ${READING} WHERE followed = ${followed} AND settled IS NULL AND state = 'under_way' ORDER BY taken, n LIMIT 1`,
  );
  return row === undefined ? null : String(row.reading);
};

/** Takes something followed in hand and begins its reading, or goes on with the one under way; `null` while another
 *  call has it. The turns that passed are told, and the next one is counted, in the same transaction. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
function takeInHand(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  because: C.FollowReading["because"],
  by: Actor,
): InHand | null {
  const taken = state.transact(ctx.caller, (tx) => {
    const { followed } = one;
    const mark = claim(state, tx, followed);
    if (mark === null) return refuse("in_hand");
    let reading = underWay(state, followed);
    if (reading === null) {
      tellPassed(state, tx, one);
      reading = state.drawn(12);
      const now = state.now();
      runIn(
        tx,
        sql`INSERT INTO ${READING} (reading, followed, began, taken, by_actor, because, state) VALUES (${reading}, ${followed}, ${now}, ${now}, ${by}, ${because}, 'under_way')`,
      );
    }
    turnTaken(state, tx, one, by);
    return accept({ followed, reading, mark });
  });
  return taken.ok ? taken.value : null;
}

/** The addresses that a reading has still to ask, as what is followed names them now: those with no look yet, or whose
 *  look began in a call that was cut off before it knew what became of it, or waited for a capture that was lost. */
function toAsk(state: State, one: C.Followed, reading: string): readonly string[] {
  const named = addressesOf(state, one.reads);
  if (typeof named === "string") return [];
  const asked = new Set(
    state
      .rows(
        sql`SELECT a.address FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.reading = ${reading} AND (l.state <> 'asked' OR l.request IS NOT NULL) AND l.request IS NOT ${LOST}`,
      )
      .map((row) => addressKey(String(row.address))),
  );
  return named.filter((address) => !asked.has(addressKey(address)));
}

/** What a reading does next: a body's by what its lists have given so far. */
function nextOf(state: State, one: C.Followed, reading: string): BodyNext {
  if (one.reads.of === "body") return bodyNext(state, one, reading);
  const [address] = toAsk(state, one, reading);
  return address === undefined ? { does: "ends" } : { does: "asks", address, role: "named" };
}

const orderFor = (one: C.Followed, address: string, archives: StandingOrder["archives"]): StandingOrder => ({
  address,
  directedBy: directedBy(one.followed),
  look: { kind: "follow", act: one.followed },
  page: one.settings.page,
  weighing: null,
  purpose: { question: null, project: one.project },
  archiveSave: one.settings.archiveSave,
  formats: null,
  archives,
});

/** Asks the next address of a reading in hand, as whoever stands behind it now or as the member who asks, and answers
 *  whether there is more to do. What comes back is written only where the reading still stands and is in hand. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
async function askNext(state: State, ctx: CallContext, hand: InHand): Promise<boolean> {
  const { followed, reading, mark } = hand;
  const isDue = ctx.class === "scheduler";
  const begun = state.transact(ctx.caller, (tx) => {
    const one = standingOf(state, [followed])[0] ?? null;
    if (one === null || !holds(tx, followed, mark) || underWay(state, followed) !== reading) return refuse("over");
    // In the scheduler's call it goes on only while it is read; what is left waits for that.
    if (isDue && runningAs(state, [followed], [one])[0]?.runs !== true) return refuse("over");
    const next = nextOf(state, one, reading);
    if (next.does === "waits") return refuse("waits");
    if (next.does === "ends") {
      moveReading(tx, reading, "waiting", state.now(), false);
      return accept(null);
    }
    const { address, role } = next;
    const n = beginLook(tx, {
      reading,
      followed,
      address: addressRow(tx, one, address, role),
      at: state.now(),
      by: isDue ? one.behind.member : ctx.caller,
      because: isDue ? "due" : "member_asked",
    });
    return accept({ one, address, n });
  });
  if (!begun.ok || begun.value === null) return false;
  const { one, address, n } = begun.value;
  const look = lookKept(state, n);
  if (look === null) return false;
  const came = await ask(state, ctx, one, address, mayAskArchives(state, placeOf(look)));
  state.transact(ctx.caller, (tx) => {
    const now = standingOf(state, [followed])[0] ?? one;
    const before = servedBefore(state, ctx, now, placeOf(look))?.document ?? null;
    return accept(noteCame(tx, look, came, before));
  });
  return true;
}
type Closed = {
  readonly came: "found";
  readonly found: { readonly found: "not_sent"; readonly why: "address_closed" };
};
async function ask(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  address: string,
  mayArchives: boolean,
): Promise<AddressCame> {
  if (addressClosed(state.given.acts, address)) {
    const closed: Closed = { came: "found", found: { found: "not_sent", why: "address_closed" } };
    return { ...closed, movedTo: null, route: null };
  }
  return askAddress(state.given.operating, ctx, orderFor(one, address, mayArchives ? "may" : "not_yet"));
}

/** How many addresses of a body one call asks, and for how long: a member's own call answers with the first records, and
 *  the rest of a reading goes on at each firing. */
const BODY_ASKS = { member: 10, scheduler: 50 } as const;
const BODY_ASKS_FOR = 45_000;

/** Asks whatever a reading in hand has still to ask, lets go of it, and judges what may be judged at once. What a body's
 *  lists give is known once they are judged, so its reading then goes on, as far as one call takes it. */
async function goOn(state: State, ctx: CallContext, hand: InHand, one: C.Followed): Promise<void> {
  const isBody = one.reads.of === "body";
  const isDue = ctx.class === "scheduler";
  const until = state.given.clock.now() + BODY_ASKS_FOR;
  let left = isDue ? BODY_ASKS.scheduler : BODY_ASKS.member;
  const mayAsk = (): boolean => !isBody || (left > 0 && state.given.clock.now() < until);
  const { followed, reading } = hand;
  for (let mark: string | null = hand.mark; mark !== null; ) {
    const held: string = mark;
    const before = left;
    while (mayAsk() && (await askNext(state, ctx, { ...hand, mark: held }))) left -= 1;
    state.transact(ctx.caller, (tx) => {
      letGo(tx, followed, held);
      return accept(true);
    });
    await judgeWaiting(state, ctx, followed, isDue);
    mark = null;
    if (!isBody || left === before || !mayAsk() || underWay(state, followed) !== reading) return;
    if (bodyNext(state, one, reading).does === "waits") return;
    state.transact(ctx.caller, (tx) => {
      mark = claim(state, tx, followed);
      return accept(true);
    });
  }
}

/** What keeps a turn from being taken though it runs, which `runningOf` tells once it is noted here or by itself. */
const UNSENT = new Set(["browser_unread", "unattended_paused", "member_gone"]);

/** Reads something whose turn has come, in the scheduler's call, or goes on with its reading, and answers whether it
 *  did. Nothing is begun where nothing could be sent. */
export async function readDue(state: State, ctx: CallContext, one: C.Followed): Promise<boolean> {
  const addresses = addressesOf(state, one.reads);
  const open = typeof addresses === "string" ? [] : addresses.filter((each) => !addressClosed(state.given.acts, each));
  const refused = open[0] === undefined ? null : refusedNow(state, ctx, one.followed, open[0]);
  if (refused !== null && UNSENT.has(refused)) {
    if (refused === "browser_unread")
      state.transact(ctx.caller, (tx) => {
        turnUnsent(state, tx, one);
        return accept(true);
      });
    return refused === "browser_unread";
  }
  let hand: InHand | null;
  try {
    hand = takeInHand(state, ctx, one, "due", one.behind.member);
  } catch {
    // To begin only writes here and tells the slot of the turns that passed. Where that throws nothing was written: the
    // thing counts as not held, the others go on, and it is asked again at the next firing.
    return false;
  }
  if (hand === null) return false;
  await goOn(state, ctx, hand, one);
  return true;
}

/** The readings under way that nobody has in hand, each with what is followed. */
export function leftUnderWay(state: State): readonly { readonly followed: C.FollowedId; readonly reading: string }[] {
  return state
    .rows(sql`SELECT followed, reading FROM ${READING} WHERE settled IS NULL AND state = 'under_way' ORDER BY taken, n`)
    .map((row) => ({ followed: String(row.followed) as C.FollowedId, reading: String(row.reading) }));
}

/** Ends the asking of a reading that a call left under way and that nobody would go on with, since what is followed is
 *  read no longer: each address not asked was not, for the reason by which fetch refuses it now. Where a browser never
 *  read alone kept it, and was read since, the reading is left to go on. Nothing is fetched. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function endUnsent(state: State, ctx: CallContext, one: C.Followed, reading: string): void {
  state.transact(ctx.caller, (tx) => {
    const mark = claim(state, tx, one.followed);
    if (mark === null) return refuse("in_hand");
    const asks = toAsk(state, one, reading).map(
      (address) => [address, refusedNow(state, ctx, one.followed, address)] as const,
    );
    if (mayAskFrom(state, one) !== null && asks.some(([, code]) => code === null)) {
      turnRead(tx, one.followed);
      letGo(tx, one.followed, mark);
      return accept(true);
    }
    for (const [address, refused] of asks) {
      // What isn't read here is asked for by nothing, though fetch would.
      const code = refused ?? "act_not_in_force";
      const at = state.now();
      const { followed, behind } = one;
      const row = addressRow(tx, one, address, "named");
      const n = beginLook(tx, { reading, followed, address: row, at, by: behind.member, because: "due" });
      const look = lookKept(state, n);
      if (look !== null)
        noteCame(tx, look, { came: "refused", code }, servedBefore(state, ctx, one, placeOf(look))?.document ?? null);
    }
    moveReading(tx, reading, "waiting", state.now(), false);
    letGo(tx, one.followed, mark);
    return accept(true);
  });
}

// ---- a member's own acts ----

/** What refuses a member's act on something followed before anything else is asked: who calls, what the call may see,
 *  and whether it is over. */
function actOn(
  state: State,
  ctx: CallContext,
  followed: string,
): Outcome<C.Followed, "not_a_session" | "capability_missing" | "follow_unknown" | "act_ended" | "policy_over"> {
  if (ctx.session === null || ctx.away) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const one = followedSeen(state, ctx, followed);
  if (one === null) return refuse("follow_unknown");
  const over = noTurnOf(state, one);
  if (over === "ended") return refuse("act_ended");
  return over === "policy_over" ? refuse("policy_over") : accept(one);
}

function toldTo(state: State, ctx: CallContext, reading: string): C.FollowReading {
  const [row] = state.rows(sql`SELECT * FROM ${READING} WHERE reading = ${reading}`);
  const held = row === undefined ? null : readingHeld(state, documentSight(state, ctx), row);
  if (held === null) throw new TypeError("follow-readings: a member's own reading is not theirs to see");
  return readingTold(held);
}

// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export async function readNowRun(state: State, ctx: CallContext, { followed }: { readonly followed: string }) {
  const may = actOn(state, ctx, followed);
  if (!may.ok) return may;
  const one = may.value;
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  if (one.settings.access !== "open") return refuse("act_required");
  const addresses = addressesOf(state, one.reads);
  if (typeof addresses === "string") return refuse(addresses);
  if (addresses.every((address) => addressClosed(state.given.acts, address))) return refuse("address_closed");
  keepBrowser(state.given.fetching, ctx);
  const hand = takeInHand(state, ctx, one, "member_asked", ctx.caller);
  if (hand !== null) await goOn(state, ctx, hand, one);
  await arm(state.given.scheduler);
  const reading = hand?.reading ?? newest(state, one.followed);
  return accept({ reading: toldTo(state, ctx, reading), paused: pauseNow(state) });
}
/** The reading that another call has in hand, or, once that ended, the last one begun. */
function newest(state: State, followed: string): string {
  const [row] = state.rows(
    sql`SELECT reading FROM ${READING} WHERE followed = ${followed} ORDER BY settled IS NULL AND state = 'under_way' DESC, began DESC, n DESC LIMIT 1`,
  );
  return String(row?.reading);
}

/** The arrivals of a document that a member brought in themselves: signed in, by their own browser, or as a file. A
 *  fetch that merely presented as them was made for them, and is none. */
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
const broughtBy = (state: State, document: Id<string>, member: Actor): readonly Instant[] =>
  arrivalsOf(state.given.capturing, document)
    .filter(
      ({ by, came, signedIn }) =>
        by === member &&
        (came === "own_browser" ||
          came === "given" ||
          came === "in_person" ||
          (came === "fetched" && signedIn === true)),
    )
    .map(({ at }) => at);

/** Whether a document says it is of another address than the one followed. One whose address was cut back, or that
 *  states none, is taken on the member's word. */
function isOfAnother(state: State, document: Id<string>, address: string): boolean {
  const { capturing } = state.given;
  const facts = documentFacts(capturing, [document])[0];
  if (facts == null || facts.address === null || facts.addressCut) return false;
  return addressKey(facts.address) !== addressKey(address) && !documentsAt(capturing, address).includes(facts.document);
}

/** Whether somebody who sees what is followed doesn't see a document that is limited to projects. */
function isSeenByOthers(state: State, one: C.Followed, document: Id<string>): boolean {
  const limitedTo = documentFacts(state.given.capturing, [document])[0]?.limitedTo ?? null;
  return limitedTo !== null && isSeenOutside(one, limitedTo);
}

export async function giveRun(
  state: State,
  ctx: CallContext,
  given: { readonly followed: string; readonly document: string; readonly taken: string | null },
) {
  /** Judged as the act is asked, and again as it is written, all in one transaction. */
  const made = state.transact(ctx.caller, (tx) => {
    const may = actOn(state, ctx, given.followed);
    if (!may.ok) return may;
    const one = may.value;
    const { reads, followed } = one;
    if (reads.of === "body" || reads.of === "policy_portal") return refuse("not_one_document");
    const document = given.document as Id<string>;
    if (!heldAndVisible(state.given.record, ctx, document).ok) return refuse("document_unknown");
    if (state.source?.joined(ctx, followed) !== true) return refuse("not_joined");
    const last = broughtBy(state, document, ctx.caller).at(-1);
    if (last === undefined || isOfAnother(state, document, reads.address)) return refuse("not_a_reading");
    const stated = given.taken === null ? null : parseInstant(given.taken);
    if (stated !== null && (!stated.ok || msOf(stated.value) > msOf(last))) return refuse("arguments_malformed");
    const taken = atOf(msOf(stated === null ? last : stated.value));
    if (isSeenByOthers(state, one, document)) return refuse("document_limited");
    const address = addressRow(tx, one, reads.address, "named");
    // The last copy judged there, by when it was served or taken. One not judged yet counts for nothing in this, but
    // that the very copy given already is given no second time.
    const after = { followed, address, at: state.now(), n: Number.MAX_SAFE_INTEGER };
    for (const { state: stands, look } of looksBefore(state, after)) {
      if (look.document === null) continue;
      const isGiven = look.because === "member_gave" && look.document === document && look.at === taken;
      if (stands !== "judged" && !isGiven) continue;
      if (msOf(look.at) >= msOf(taken)) return refuse("not_later");
      break;
    }
    tellPassed(state, tx, one);
    const reading = state.drawn(12);
    runIn(
      tx,
      sql`INSERT INTO ${READING} (reading, followed, began, taken, by_actor, because, state) VALUES (${reading}, ${followed}, ${state.now()}, ${taken}, ${ctx.caller}, 'member_gave', 'under_way')`,
    );
    beginLook(tx, { reading, followed, address, at: taken, by: ctx.caller, because: "member_gave", document });
    moveReading(tx, reading, "waiting", state.now(), false);
    turnTaken(state, tx, one, null);
    return accept({ followed, reading });
  });
  if (!made.ok) return made;
  await judgeWaiting(state, ctx, made.value.followed, false);
  await arm(state.given.scheduler);
  return accept(toldTo(state, ctx, made.value.reading));
}
