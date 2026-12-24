// A filing: how it is read, who sees it and how it stands; what a member may state of one; and the one place where an
// act on it is written. Nothing else writes these tables but what expunges, which takes words out of them.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import {
  arrivalsOf,
  type HeldDocument,
  heldDocuments,
  type InformationId,
  redactionsOf,
} from "@civicsmith/intake-capture";
import type { InboxId } from "@civicsmith/intake-sources";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type SessionId } from "@civicsmith/kernel-ops";
import { bundleHistory, purgedBundle } from "@civicsmith/kernel-record";
import {
  type Actor,
  allocateId,
  type ExpungeGround,
  type Row,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { EntryDay, EntryFrom } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Came, withdrawnBySender } from "./arrival.ts";
import { FILING_ID } from "./ids.ts";
import { cameBy, caseOf, dayOf, entryAt, grantsOf, namedIn } from "./record.ts";
import { addTo, maybe, type State } from "./state.ts";
import { ACT, FILING, MOVED, NOTE, REASON, SESSION, STATED, UNDER_WAY } from "./tables.ts";
import { accept, digestOf, must, plain, refuse } from "./values.ts";

type States = C.FilingStated;

// ---- as it is held ----

/** What stays known of a statement once its words were expunged: by it alone a filing's standing is told. */
type Kept = {
  readonly edition: number;
  readonly who: EntryFrom["who"] | null;
  readonly on: C.FiledWhere["on"] | null;
  readonly contests: boolean;
  /** The day it came, which only what is from outside states. */
  readonly received: EntryDay | null;
};
/** What an act did, as its row keeps it, and the document in force then. */
export type Did = {
  readonly place: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly document: InformationId | null;
} & (
  | { readonly did: "filed" | "restated"; readonly what: Kept }
  | { readonly did: "declined"; readonly what: { readonly because: C.DeclinedFor } }
  | { readonly did: "taken_back"; readonly what: null }
  | { readonly did: "marked_pressure"; readonly what: { readonly kind: C.PressureKind } }
  | { readonly did: "unmarked_pressure"; readonly what: null }
  | { readonly did: "placed" | "received"; readonly what: { readonly entry: number } }
  | {
      readonly did: "expunged";
      readonly what: { readonly of: "filing" | "pressure"; readonly ground: ExpungeGround };
    }
);
type DidAs<K extends Did["did"]> = Extract<Did, { did: K }>;

export type Held = {
  /** Its place among all filings. It is never shown. */
  readonly n: number;
  readonly filing: C.FilingId;
  readonly case: Id<"CASE">;
  readonly project: Id<string>;
  readonly kind: C.FilingKind;
  readonly item: InboxId | null;
  /** The arrival its document came by, where it is a response or an item brought it; `null` of a response
   *  that no person can have given. */
  readonly came: Came | null;
  readonly suggestion: string | null;
  readonly found: C.FoundBy;
  readonly by: Actor;
  readonly at: Instant;
  /** The document it was filed on, and the one in force, which a redacted copy may have taken the place of. */
  readonly filedOn: InformationId | null;
  readonly document: InformationId | null;
  readonly acts: readonly Did[];
  readonly kept: Kept;
  /** What it states now, `null` once that was expunged. */
  readonly states: States | null;
  /** The newest placing of its entry, until it is placed; and how often any went on or stopped since the last was. */
  readonly going: { readonly placing: Id<"DPLC">; readonly stopped: boolean; readonly moves: number } | null;
  /** The last act that ended it or put it in public, and the public entry that has taken that one back since. */
  readonly ended: DidAs<"placed" | "received" | "declined" | "taken_back"> | null;
  readonly takenBackBy: number | null;
};

/** The last act that did one of these. */
export const newest = <K extends Did["did"]>(acts: readonly Did[], ...dids: readonly K[]): DidAs<K> | null =>
  (acts.findLast(({ did }) => (dids as readonly string[]).includes(did)) as DidAs<K> | undefined) ?? null;

function heldOf(state: State, row: Row): Held {
  const filing = String(row.filing) as C.FilingId;
  const of = String(row.case_id) as Id<"CASE">;
  const rows = state.rows(sql`SELECT * FROM ${ACT} WHERE filing = ${filing} ORDER BY place`);
  const acts = rows.map(
    ({ place, did, by_actor: by, at, document, what }) =>
      ({ place: Number(place), did, by, at, document: maybe(document), what: JSON.parse(String(what)) }) as Did,
  );
  const stated = newest(acts, "filed", "restated");
  if (stated === null) throw new TypeError(`docket: ${filing} was never stated`);
  const body = wordsAt(state, STATED, filing, stated.place);
  const [going] = state.rows(sql`SELECT placing, stands, moves FROM ${UNDER_WAY} WHERE filing = ${filing}`);
  const ended = newest(acts, "placed", "received", "declined", "taken_back");
  const entry = ended?.did === "placed" || ended?.did === "received" ? ended.what.entry : null;
  return {
    n: Number(row.write_order),
    filing,
    case: of,
    project: String(row.project) as Id<string>,
    kind: row.kind as C.FilingKind,
    item: maybe(row.item) as InboxId | null,
    came: row.came === null ? null : (JSON.parse(String(row.came)) as Came),
    suggestion: maybe(row.suggestion),
    found: row.found as C.FoundBy,
    by: row.by_actor as Actor,
    at: row.at as Instant,
    filedOn: maybe(row.document) as InformationId | null,
    document: acts.at(-1)?.document ?? null,
    acts,
    kept: stated.what,
    states: body === null ? null : (JSON.parse(body) as States),
    going:
      going === undefined
        ? null
        : {
            placing: String(going.placing) as Id<"DPLC">,
            stopped: going.stands === "stopped",
            moves: Number(going.moves),
          },
    ended,
    takenBackBy: entry === null ? null : (entryAt(state, of, entry)?.takenBack?.by ?? null),
  };
}
export const wordsAt = (state: State, table: TableDeclaration, filing: string, place: number): string | null =>
  maybe(state.rows(sql`SELECT words FROM ${table} WHERE filing = ${filing} AND place = ${place}`)[0]?.words);

/** A filing with no sight applied: for a consumer, and never for what a member is told. */
export function filingHeld(state: State, filing: string): Held | null {
  const [row] = state.rows(sql`SELECT * FROM ${FILING} WHERE filing = ${filing}`);
  return row === undefined ? null : heldOf(state, row);
}
/** The filings of the rows of `FILING` that a statement reads, with no sight applied. */
export const filingsBy = (state: State, statement: Statement): readonly Held[] =>
  state.rows(statement).map((row) => heldOf(state, row));
/** The filings an inbox item became, newest first, with no sight applied. */
export const filingsOfItem = (state: State, item: string): readonly Held[] =>
  filingsBy(state, sql`SELECT * FROM ${FILING} WHERE item = ${item} ORDER BY write_order DESC`);

// ---- who sees it ----

/** A filing as a call may see it, with its document, `null` where that is no longer held or there is none. `isTold` is
 *  whether the call is told what it states: `states` is here all the same, for what an act on it is judged by. */
export type Seen = Held & { readonly held: HeldDocument | null; readonly isTold: boolean };

/** Whether a document is no longer held, and the call could see it as it last was. */
function sawGone(state: State, ctx: CallContext, document: Id<string>): boolean {
  const { record } = state.given;
  if (purgedBundle(record, document)) return false;
  const history = bundleHistory(record, ctx, document, 0, 1);
  return history.ok && (history.value.deletion !== null || history.value.expunged.length > 0);
}
/** Whether the call may see a document, or could as it last was. */
export const sawOf = (state: State, ctx: CallContext, document: InformationId): boolean =>
  heldDocuments(state.given.capturing, ctx, [document])[0] !== null || sawGone(state, ctx, document);
export const isPurged = (state: State, document: Id<string> | null): boolean =>
  document !== null && purgedBundle(state.given.record, document);
/** Of the filings given, those the call may see. One on a document it may not see is not there for it; one whose document
 *  was expunged is seen as that document last was. Of a redacted copy that was purged nothing is known, and sight goes
 *  by the document the filing was first on, which may have been opened to others since: so what was stated on the copy is
 *  told to nobody. Where the first one was purged, nothing is left of the filing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function seenOf(state: State, ctx: CallContext, filings: readonly Held[]): readonly Seen[] {
  const documents = [...new Set(filings.flatMap(({ document }) => document ?? []))];
  const held = new Map(
    heldDocuments(state.given.capturing, ctx, documents).map((one, i) => [documents[i] as string, one]),
  );
  return filings.flatMap((one) => {
    const document = one.document === null ? null : (held.get(one.document) ?? null);
    const isCopyPurged = one.document !== one.filedOn && isPurged(state, one.document);
    const isTold = one.document === null || document !== null || sawGone(state, ctx, one.document);
    const isSeen = isTold || (isCopyPurged && one.filedOn !== null && sawOf(state, ctx, one.filedOn));
    return isSeen ? [{ ...one, held: document, isTold }] : [];
  });
}
/** The only way to a filing for a call: `null` is `filing_unknown`. */
export function filingSeen(state: State, ctx: CallContext, filing: string): Seen | null {
  const one = filingHeld(state, filing);
  return one === null ? null : (seenOf(state, ctx, [one])[0] ?? null);
}
/** The words of an act as the call may be told them: only where it may see the document the act stood on. What was
 *  written while a project alone saw a filing isn't opened by the redacted copy that took its document's place. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function toldTo(state: State, ctx: CallContext, one: Seen, act: Did, table: TableDeclaration): string | null {
  const { document, place } = act;
  const isSeen = document === null || (document === one.document && one.held !== null) || sawOf(state, ctx, document);
  return isSeen ? wordsAt(state, table, one.filing, place) : null;
}

// ---- how it stands ----

/** How a filing stands, but for why it was ended, which `standsTold` alone tells. No other code works it out. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function standsOf({ ended, going, takenBackBy, kept }: Held): C.FilingStands {
  if (going !== null && !going.stopped) return { is: "placing", placing: going.placing };
  if (ended?.did === "declined" || ended?.did === "taken_back") {
    const { by, at } = ended;
    const told = { reason: null, by, at };
    return ended.did === "declined"
      ? { is: "declined", because: ended.what.because, ...told }
      : { is: "taken_back", ...told };
  }
  // One taken back in public since, and then restated for the record alone, is to be placed no more.
  if (ended !== null && !(takenBackBy !== null && kept.on === "record_only"))
    return { is: ended.did, entry: ended.what.entry, takenBackBy };
  return { is: kept.on === "record_only" ? "record_only" : "to_place" };
}
/** How a filing stands, as a call is told it. */
export function standsTold(state: State, ctx: CallContext, one: Seen): C.FilingStands {
  const stands = standsOf(one);
  if (one.ended === null || (stands.is !== "declined" && stands.is !== "taken_back")) return stands;
  return { ...stands, reason: toldTo(state, ctx, one, one.ended, REASON) };
}
/** Whether it is ended or in public, or on its way there, so that no act changes it now. One kept to the record is not:
 *  it can be restated, and neither placed nor declined. */
export const isSettled = (stands: C.FilingStands): boolean =>
  stands.is === "placed" || stands.is === "received"
    ? stands.takenBackBy === null
    : stands.is !== "to_place" && stands.is !== "record_only";

/** Whether a filing of that kind, from them, is one the docket has to list. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const isOwedKind = (kind: C.FilingKind, who: EntryFrom["who"] | null): boolean =>
  kind === "disclosure" || kind === "court_order" || ((kind === "response" || kind === "statement") && who !== "other");
/** Whether the docket owes a filing now. */
export function owes(one: Held): boolean {
  if (!isOwedKind(one.kind, one.kept.who)) return false;
  const stands = standsOf(one);
  return stands.is === "placing" || !isSettled(stands);
}
/** How it stood when read: another with every act on it, each time a placing of it goes on or stops, and once its entry is taken back. */
export const seenAs = ({ filing, acts, going, takenBackBy }: Held): C.FilingSeen =>
  digestOf([filing, acts.length, going, takenBackBy]) as string as C.FilingSeen;

/** Whether a response's sender withdrew it, by a withdrawal that a member recorded and that stands. */
export const isWithdrawn = (state: State, ctx: CallContext, one: Held): boolean =>
  withdrawnBySender(state, ctx, { ...one, received: one.kept.received }) === "stands";

// ---- what may be stated ----

/** What a statement rests on, and the filing it is made on where that is held already. `isComing` marks one judged before
 *  its document is made of what somebody sent. */
type StatedOn = { readonly document: Id<string> | null; readonly own: Held | null; readonly isComing?: true };
/** The same as it is judged: `keyless` is what `keylessOf` answered of that document. */
type JudgedOn = StatedOn & { readonly keyless: Keyless };

const NEEDS_DOCUMENT: readonly C.FilingKind[] = ["response", "statement", "reaction", "court_order"];

type PartyOf = { readonly edition: number; readonly from: EntryFrom };
/** Whom something is from, judged against what the case and its docket say, by the day it came. Of a suggestion that is
 *  `null`: whether the standing had ended by then is judged as a member takes it up. `stated` is what the filing states
 *  already: a name that the edition had then isn't asked for again, since an order may withhold it by now. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function partyRefused(
  state: State,
  ref: { readonly case: Id<"CASE">; readonly edition: number },
  from: EntryFrom,
  day: string | null,
  stated: PartyOf | null = null,
): C.NotNamedInCase | C.NoStanding | null {
  if (from.who === "other") return null;
  if (from.who === "subject") {
    const isStated = stated !== null && digestOf(stated.from) === digestOf({ ...from, name: from.name.trim() });
    if (isStated && stated.edition === ref.edition) return null;
    // Where that can't be told, whoever sent it may be the subject all the same.
    return namedIn(state, ref, from.name) === false ? "not_named_in_case" : null;
  }
  const grant = grantsOf(state, ref.case).find((one) => one.grant === from.grant);
  if (grant === undefined) return "no_standing";
  // To whom one was given that an order withholds can't be told: whoever sent it may be them all the same.
  if (grant.said !== null && plain(grant.said.holder) !== plain(from.name)) return "no_standing";
  return grant.ended !== null && day !== null && grant.ended.day < day ? "no_standing" : null;
}

/** Every document that a redacted copy was made from: the same bytes may be a copy of several. How it came still tells of
 *  one that is no longer held. */
export const originalsOf = (state: State, copy: HeldDocument): readonly InformationId[] => [
  ...new Set(
    [
      copy.redactedFrom,
      ...arrivalsOf(state.given.capturing, copy.document).map(({ came, from }) => (came === "redacted" ? from : null)),
    ].filter((one) => one !== null),
  ),
];
/** Of a redacted copy, and of those it was made from, each original from which only what may be a key to a session was
 *  taken out to make it (`madeOf`). */
export type Keyless = ReadonlySet<string>;
export const NOT_KEYLESS: Keyless = new Set();
const madeOf = (original: string, copy: string): string => `${original}\n${copy}`;
/** What of a document a statement would rest on is `Keyless`, asked before the transaction that judges it, since each
 *  original has to be waited for. `HeldDocument.redacted` tells what was taken out of one original, and the same bytes may
 *  be a copy of another too, from which something else was. An original the call may not see is not among them. */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
export async function keylessOf(
  state: State,
  ctx: CallContext,
  kind: C.FilingKind,
  document: Id<string> | null,
): Promise<Keyless> {
  const { capturing, ops } = state.given;
  const found = new Set<string>();
  if (kind !== "statement" || document === null) return found;
  const looked = new Set<Id<string>>([document]);
  // What is added to it on the way is gone through too.
  for (const one of looked) {
    const [copy = null] = heldDocuments(capturing, ctx, [one]);
    if (copy === null || copy.redacted === null) continue;
    for (const original of originalsOf(state, copy)) {
      looked.add(original);
      const told = await call(ops, ctx, redactionsOf, { document: original });
      if (!told.ok) continue;
      const making = told.value.redactions.filter(({ approved }) => approved?.document === copy.document);
      const removed = making.flatMap(({ removals }) => removals);
      const mayBeKey = removed.every((its) => its.class === "security" || its.class === "other");
      if (making.length > 0 && mayBeKey) found.add(madeOf(original, copy.document));
    }
  }
  return found;
}
/** Whether a redacted copy may be what a filing of that kind rests on: for a document the team adds; and for a statement
 *  fetched signed in, where nothing was taken out that is about a person, so that it may be a key to that session. A copy
 *  put in the place of a filing's document (`own`) counts as made from that filing's documents alone, and has to fit as a
 *  copy of each; one that something is filed on from the start, as a copy of any. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:yz1ber — There are no confidential docket entries
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
function mayStandFor(
  state: State,
  ctx: CallContext,
  kind: C.FilingKind,
  copy: HeldDocument,
  { own, keyless }: Pick<JudgedOn, "own" | "keyless">,
): boolean {
  if (kind === "outcome" || kind === "disclosure" || kind === "court_order") return true;
  if (kind !== "statement") return false;
  if (copy.redacted === null) return cameBy(state, copy.document).signedIn;
  const all = originalsOf(state, copy);
  const its = all.filter((one) => own !== null && (one === own.document || one === own.filedOn));
  const held = heldDocuments(state.given.capturing, ctx, its.length > 0 ? its : all).filter((one) => one !== null);
  const isFit = (original: HeldDocument): boolean =>
    keyless.has(madeOf(original.document, copy.document)) && mayStandFor(state, ctx, kind, original, { own, keyless });
  return its.length > 0 ? held.length > 0 && held.every(isFit) : held.some(isFit);
}

/** Whether a document came by an arrival, itself or as part of what it was cut from, and not as a copy the team made. */
const cameWith = (state: State, document: Id<string>, arrival: Id<string>): boolean =>
  arrivalsOf(state.given.capturing, document).some(
    (one) =>
      one.came !== "redacted" && (one.arrival === arrival || (one.from !== null && cameWith(state, one.from, arrival))),
  );
/** Whether a filing would rest on a redacted copy that the team made, which its kind doesn't admit. Bytes that somebody
 *  sent are what they sent, though the team made a copy with the same: so it goes by the arrival the filing came by, and
 *  while that isn't chosen yet, by whether the bytes came in any other way than as a copy. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export function isUnfitCopy(
  state: State,
  ctx: CallContext,
  kind: C.FilingKind,
  { document, own, keyless }: JudgedOn,
  came: Came | null | "not_chosen",
): boolean {
  const { capturing } = state.given;
  const [held = null] = document === null ? [] : heldDocuments(capturing, ctx, [document]);
  if (held === null || held.redacted === null) return false;
  if (mayStandFor(state, ctx, kind, held, { own, keyless })) return false;
  if (came === "not_chosen") return arrivalsOf(capturing, held.document).every((one) => one.came === "redacted");
  return came === null || came === "not_told" || !cameWith(state, held.document, came.arrival);
}

/** Judges what a filing would state, its form alone, and answers it as it is kept, with the case's project. It asks at
 *  once, so it is asked in the transaction that writes. Whoever makes a filing asks `isUnfitCopy` again, once its arrival
 *  is chosen. */
export function statedJudged(
  state: State,
  ctx: CallContext,
  states: States,
  on: JudgedOn,
): Outcome<{ readonly states: States; readonly project: Id<string> }, C.StatedRefused> {
  const { document, own, isComing } = on;
  const of = caseOf(state, states.case);
  if (of === null) return refuse("case_unknown");
  const edition = of.editions.find((one) => one.edition === states.edition);
  if (edition === undefined) return refuse("edition_unknown");
  if (document === null) {
    if (!isComing && NEEDS_DOCUMENT.includes(states.kind)) return refuse("document_missing");
  } else if (document !== own?.document) {
    if (heldDocuments(state.given.capturing, ctx, [document])[0] === null) return refuse("document_unknown");
    const came = own === null ? "not_chosen" : own.came;
    if (isUnfitCopy(state, ctx, states.kind, on, came)) return refuse("copy_not_fitting");
  }

  const today = state.given.today();
  const isDay = (day: string, first = ""): boolean => isCalendarDate(day) && day <= today && day >= first;
  if ("from" in states) {
    const stated = own !== null && own.states !== null && "from" in own.states ? own.states : null;
    const refused = partyRefused(state, states, states.from, states.received, stated);
    if (refused !== null) return refuse(refused);
    if (isOwedKind(states.kind, states.from.who) && states.where.on === "record_only") return refuse("must_be_listed");
    if (states.kind === "response" && states.inPlaceOf !== null && !isLinked(own, states)) {
      const before = filingSeen(state, ctx, states.inPlaceOf);
      const isTheirs = before?.case === states.case && before.filing !== own?.filing && isOfParty(before, states);
      if (!isTheirs || before.ended?.did !== "received") return refuse("nothing_replaced");
    }
    // What was said in public may have been said before the edition was; a response to it can't have been.
    const first = states.kind === "response" ? dayOf(state, edition.publishedAt) : "";
    if (!isDay(states.received, first)) return refuse("day_malformed");
  } else if ("received" in states) {
    if (!isDay(states.received)) return refuse("day_malformed");
  } else if ("on" in states && !isDay(states.on)) return refuse("day_malformed");

  const kept = worded(state, states, document !== null || isComing === true);
  return kept === null ? refuse("text_malformed") : accept({ states: kept, project: of.project });
}
/** Whether a filing states already that it stands in place of that one, and from the same: it was judged then. */
const isLinked = (own: Held | null, states: Extract<States, { kind: "response" }>): boolean =>
  own?.states?.kind === "response" && own.states.inPlaceOf === states.inPlaceOf && isFrom(own, states);
/** Whether a filing is of the same kind and from the same. */
export const isFrom = (one: Held, states: States): boolean => one.kind === states.kind && isOfParty(one, states);
/** Whether a filing, of whichever kind, is from the same. Of one whose words were expunged, only what they were is left
 *  to compare. */
function isOfParty(one: Held, states: States): boolean {
  const from = "from" in states ? states.from : null;
  if (one.kept.who !== (from?.who ?? null)) return false;
  const its = one.states !== null && "from" in one.states ? one.states.from : null;
  return its === null || from === null || plain(its.name) === plain(from.name);
}

/** The statement with each text as it is kept, or `null` where one is malformed. Of no document nothing is printed. */
function worded(state: State, states: States, hasDocument: boolean): States | null {
  let isWhole = true;
  const words = (value: string, bound: Parameters<State["words"]>[1]): string => {
    const line = state.words(value, bound);
    isWhole &&= line !== null;
    return line ?? "";
  };
  const made: Record<string, unknown> = { ...states, reason: words(states.reason, "reason") };
  if (states.origin !== null) made.origin = words(states.origin, "origin");
  if ("from" in states) {
    made.from = { ...states.from, name: words(states.from.name, "name") };
    if (states.where.on === "both") made.where = { on: "both", note: words(states.where.note, "note") };
  }
  if (states.kind === "reaction" && states.summary !== null)
    made.summary = { ...states.summary, words: words(states.summary.words, "summary") };
  if ("says" in states) made.says = words(states.says, "says");
  if ("printed" in states) {
    if (!hasDocument) made.printed = null;
    else if (states.printed?.is === "left_visible")
      made.printed = { is: "left_visible", reason: words(states.printed.reason, "reason") };
  }
  return isWhole ? (made as unknown as States) : null;
}

/** Every filing on a case that rests on a document, or did before a redacted copy took its place. */
const filingsOn = (state: State, of: string, document: string): readonly Held[] =>
  filingsBy(
    state,
    sql`SELECT * FROM ${FILING} WHERE case_id = ${of} AND filing IN (SELECT filing FROM ${ACT} WHERE document = ${document}) ORDER BY write_order`,
  );

/** The arrivals by which other filings of a document on an edition came, but for those taken back. One by which another
 *  document came, cut from the same archive, may have brought this one too. */
export const arrivalsTaken = (
  state: State,
  { case: of, edition }: Pick<States, "case" | "edition">,
  document: string,
): readonly (Came | null)[] =>
  filingsOn(state, of, document)
    .filter(({ kept, ended }) => kept.edition === edition && ended?.did !== "taken_back")
    .map(({ came }) => came);

/** The filing that has the same document on that edition already, or had it before a redacted copy took its place, as the
 *  same kind and from the same, and that nobody took back; `null` for none. For a filing that is held already (`own`),
 *  that is each document it rested on. One its sender withdrew stands in the way of
 *  none that came by another arrival, of which that can't be said, nor of any once it is closed so; nor does one that no
 *  longer says who it was from, its words being expunged. `came` is `not_asked` of a suggestion. One the call may not see
 *  isn't there for it, though the call may see the document: the filing may rest on a copy of it since. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function filedAlready(
  state: State,
  ctx: CallContext,
  states: States,
  { document, own }: StatedOn,
  came: Came | null | "not_asked",
): C.FilingId | null {
  if (document === null) return null;
  const received = "received" in states ? states.received : null;
  const isAnew =
    came === "not_asked" ||
    (came !== "not_told" &&
      withdrawnBySender(state, ctx, { kind: states.kind, filedOn: document, came, received }) !== "stands");
  const rested = new Set([document, ...(own?.acts ?? []).flatMap((act) => act.document ?? [])]);
  const same = [...rested]
    .flatMap((one) => filingsOn(state, states.case, one))
    .find(
      (one) =>
        one.filing !== own?.filing &&
        one.kept.edition === states.edition &&
        one.ended?.did !== "taken_back" &&
        !(one.ended?.did === "declined" && one.ended.what.because === "withdrawn") &&
        isFrom(one, states) &&
        !(one.states === null && one.kept.who !== null) &&
        !(isAnew && !isSettled(standsOf(one)) && isWithdrawn(state, ctx, one)) &&
        seenOf(state, ctx, [one]).length > 0,
    );
  return same?.filing ?? null;
}

// ---- what is written ----

/** Whose act it is, and the session that delivered it, `null` where a consumer finishes it. */
type ActedBy = { readonly by: Actor; readonly session: SessionId | null };
export const callerOf = (ctx: CallContext): ActedBy => ({ by: ctx.caller, session: ctx.session });

type Act =
  | { readonly did: "filed"; readonly states: States; readonly document: Id<string> | null }
  | {
      readonly did: "restated";
      readonly states: States;
      readonly document: Id<string> | null;
      readonly reason: string;
    }
  | { readonly did: "declined"; readonly because: C.DeclinedFor; readonly reason: string }
  | { readonly did: "taken_back"; readonly reason: string }
  | { readonly did: "marked_pressure"; readonly kind: C.PressureKind; readonly note: string }
  | { readonly did: "unmarked_pressure"; readonly note: string }
  | { readonly did: "placed" | "received"; readonly entry: number }
  | {
      readonly did: "expunged";
      readonly of: "filing" | "pressure";
      readonly ground: ExpungeGround;
      readonly reason: string;
    };

function whatOf(act: Act): unknown {
  switch (act.did) {
    case "filed":
    case "restated": {
      const { states } = act;
      const from = "from" in states ? states : null;
      const kept: Kept = {
        edition: states.edition,
        who: from?.from.who ?? null,
        on: from?.where.on ?? null,
        contests: from?.contests ?? false,
        received: from?.received ?? null,
      };
      return kept;
    }
    case "declined":
      return { because: act.because };
    case "marked_pressure":
      return { kind: act.kind };
    case "placed":
    case "received":
      return { entry: act.entry };
    case "expunged":
      return { of: act.of, ground: act.ground };
    default:
      return null;
  }
}

/** Writes an act on a filing: its row, its words, its session, and what it moves for the packages above. It judges
 *  nothing, and its texts are as `statedJudged` or `State.words` answered them. One that expunges is written after the
 *  words it is about are gone. */
export function actOn(
  state: State,
  tx: Transaction,
  one: Pick<Held, "filing" | "case" | "project">,
  { by, session }: ActedBy,
  act: Act,
): void {
  const { filing } = one;
  const at = state.instant();
  const [last] = state.rows(
    sql`SELECT place, document FROM ${ACT} WHERE filing = ${filing} ORDER BY place DESC LIMIT 1`,
  );
  const [said] = state.rows(
    sql`SELECT what FROM ${ACT} WHERE filing = ${filing} AND did IN ('filed', 'restated') ORDER BY place DESC LIMIT 1`,
  );
  const before = said === undefined ? null : (JSON.parse(String(said.what)) as Kept);
  const [first] = state.rows(sql`SELECT document FROM ${FILING} WHERE filing = ${filing}`);
  const filedOn = maybe(first?.document);
  const place = Number(last?.place ?? 0) + 1;
  const document = "states" in act ? act.document : maybe(last?.document);
  const what = whatOf(act);
  const row = { filing, place, did: act.did, filed_on: filedOn, document, what: JSON.stringify(what) };
  addTo(tx, ACT, { ...row, by_actor: by, at });
  const write = (table: TableDeclaration, words: string) =>
    addTo(tx, table, { filing, place, document: filedOn, words });
  if ("states" in act) write(STATED, JSON.stringify(act.states));
  if ("reason" in act) write(REASON, act.reason);
  if ("note" in act) write(NOTE, act.note);
  if (session !== null) addTo(tx, SESSION, { act: `${filing}#${place}`, session, document: filedOn });

  const move = (edition: number, happened: C.DocketMoved["happened"], value: JsonValue) =>
    addTo(tx, MOVED, {
      filing,
      place,
      document: filedOn,
      case_id: one.case,
      edition,
      project: one.project,
      happened,
      value: JSON.stringify(value),
      at,
    });
  const contested = before?.contests === true ? before.edition : null;
  const contests = "states" in act && (what as Kept).contests ? (what as Kept).edition : null;
  if (("states" in act || act.did === "taken_back") && contested !== contests) {
    if (contested !== null) move(contested, "contests", false);
    if (contests !== null) move(contests, "contests", true);
  }
  if (before !== null && (act.did === "marked_pressure" || act.did === "unmarked_pressure"))
    move(before.edition, "pressure", act.did === "marked_pressure" ? act.kind : null);
}

/** Files what `statedJudged` answered, in the open transaction. */
export function fileIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: {
    readonly states: States;
    readonly project: Id<string>;
    readonly document: Id<string> | null;
    readonly item: string | null;
    readonly came: Came | null;
    readonly suggestion: string | null;
    readonly found: C.FoundBy;
  },
): C.FilingId {
  const { states, project, document, item, came, suggestion, found } = given;
  const filing: C.FilingId = must(allocateId(tx, FILING_ID, state.year(), null), "a filing's id");
  addTo(tx, FILING, {
    filing,
    case_id: states.case,
    project,
    kind: states.kind,
    document,
    item,
    came: came === null ? null : JSON.stringify(came),
    suggestion,
    found,
    by_actor: ctx.caller,
    at: state.instant(),
  });
  actOn(state, tx, { filing, case: states.case, project }, callerOf(ctx), { did: "filed", states, document });
  return filing;
}
/** What an act on a filing answers, asked once it is written. */
export function filedAs(state: State, ctx: CallContext, filing: string): C.Filed {
  const one = filingSeen(state, ctx, filing);
  if (one === null) throw new TypeError(`docket: ${filing} is not there for whoever acted on it`);
  return { filing: one.filing, stands: standsTold(state, ctx, one) };
}
