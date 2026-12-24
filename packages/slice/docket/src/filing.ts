// A filing: how it is read, who sees it, how it stands, what the docket owes of it and what keeps it from being placed;
// what a member may state of one; and the one place where an act on it is written. Nothing else writes these
// tables but `removing.ts`, which takes words out of them.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import {
  documentFacts,
  type HeldDocument,
  heldDocuments,
  type InformationId,
  transportOf,
} from "@civicsmith/intake-capture";
import { attestationsOf } from "@civicsmith/intake-fetch";
import { useOf } from "@civicsmith/intake-file-safety";
import {
  arrivalOfItem,
  type InboxId,
  type Removed,
  restsOf,
  withdrawalsWaiting,
  withdrawnOf,
} from "@civicsmith/intake-sources";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, SessionId } from "@civicsmith/kernel-ops";
import { bundleHistory, purgedBundle } from "@civicsmith/kernel-record";
import {
  type Actor,
  allocateId,
  type ExpungeGround,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { EntryDay, EntryFrom } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { FILING_ID } from "./ids.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import {
  type Came,
  type Copies,
  cameBy,
  caseOf,
  copyToCarry,
  dayOf,
  entryAt,
  givenArrivals,
  givenFrom,
  leavesUncovered,
  namedIn,
  standingGiven,
} from "./record.ts";
import { addTo, maybe, orderAfter, positionAt, type State } from "./state.ts";
import { ACT, FILING, MOVED, NOTE, REASON, SESSION, STATED, UNDER_WAY } from "./tables.ts";
import { accept, digestOf, limitOf, must, plain, refuse } from "./values.ts";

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
type Did = {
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
  /** The arrival its document came by, of a response no item brought. */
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
  /** Its newest placing that is under way or stopped. */
  readonly going: { readonly placing: C.PlacingId; readonly stopped: boolean } | null;
  /** The last act that ended it or put it in public, and the public entry that has taken that one back since. */
  readonly ended: DidAs<"placed" | "received" | "declined" | "taken_back"> | null;
  readonly takenBackBy: number | null;
};

const newest = <K extends Did["did"]>(acts: readonly Did[], ...dids: readonly K[]): DidAs<K> | null =>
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
  const [going] = state.rows(
    sql`SELECT placing, stopped FROM ${UNDER_WAY} WHERE filing = ${filing} ORDER BY n DESC LIMIT 1`,
  );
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
      going === undefined ? null : { placing: String(going.placing) as C.PlacingId, stopped: going.stopped !== null },
    ended,
    takenBackBy: entry === null ? null : (entryAt(state, of, entry)?.takenBack?.by ?? null),
  };
}
const wordsAt = (state: State, table: TableDeclaration, filing: string, place: number): string | null =>
  maybe(state.rows(sql`SELECT words FROM ${table} WHERE filing = ${filing} AND place = ${place}`)[0]?.words);

/** A filing with no sight applied: for a consumer, and never for what a member is told. */
export function filingHeld(state: State, filing: string): Held | null {
  const [row] = state.rows(sql`SELECT * FROM ${FILING} WHERE filing = ${filing}`);
  return row === undefined ? null : heldOf(state, row);
}
/** The filings an inbox item became, newest first, with no sight applied. */
export const filingsOfItem = (state: State, item: string): readonly Held[] =>
  state
    .rows(sql`SELECT * FROM ${FILING} WHERE item = ${item} ORDER BY write_order DESC`)
    .map((row) => heldOf(state, row));

// ---- who sees it ----

/** A filing as a call may see it, with its document, `null` where that is no longer held or there is none. */
export type Seen = Held & { readonly held: HeldDocument | null };

/** Whether a document is no longer held, and the call could see it as it last was. */
export function sawGone(state: State, ctx: CallContext, document: Id<string>): boolean {
  const { record } = state.given;
  if (purgedBundle(record, document)) return false;
  const history = bundleHistory(record, ctx, document, 0, 1);
  return history.ok && (history.value.deletion !== null || history.value.expunged.length > 0);
}
/** Whether the call may see a document, or could as it last was. */
export const sawOf = (state: State, ctx: CallContext, document: InformationId): boolean =>
  heldDocuments(state.given.capturing, ctx, [document])[0] !== null || sawGone(state, ctx, document);
const isPurged = (state: State, document: Id<string> | null): boolean =>
  document !== null && purgedBundle(state.given.record, document);
/** Of the filings given, those the call may see. One on a document it may not see is not there for it; one whose document
 *  was expunged is seen as that document last was. Of a redacted copy that was purged nothing is known, and sight goes
 *  by the document the filing was first on; where that one was purged, nothing is left of the filing. */
export function seenOf(state: State, ctx: CallContext, filings: readonly Held[]): readonly Seen[] {
  const documents = [...new Set(filings.flatMap(({ document }) => document ?? []))];
  const held = new Map(
    heldDocuments(state.given.capturing, ctx, documents).map((one, i) => [documents[i] as string, one]),
  );
  return filings.flatMap((one) => {
    const document = one.document === null ? null : (held.get(one.document) ?? null);
    const isCopyPurged = one.document !== one.filedOn && isPurged(state, one.document);
    const isSeen =
      one.document === null ||
      document !== null ||
      sawGone(state, ctx, one.document) ||
      (isCopyPurged && one.filedOn !== null && sawOf(state, ctx, one.filedOn));
    return isSeen ? [{ ...one, held: document }] : [];
  });
}
/** The only way to a filing for a call: `null` is `filing_unknown`. */
export function filingSeen(state: State, ctx: CallContext, filing: string): Seen | null {
  const one = filingHeld(state, filing);
  return one === null ? null : (seenOf(state, ctx, [one])[0] ?? null);
}
/** The filings of a case, or of every one, that the call may see, newest first, from below the place given. */
export function* filingsSeen(
  state: State,
  ctx: CallContext,
  of: string | null,
  below: number = Number.MAX_SAFE_INTEGER,
): Generator<Seen> {
  const BATCH = 50;
  for (let from = below; ; ) {
    const rows = state.rows(
      of === null
        ? sql`SELECT * FROM ${FILING} WHERE write_order < ${from} ORDER BY write_order DESC LIMIT ${BATCH}`
        : sql`SELECT * FROM ${FILING} WHERE case_id = ${of} AND write_order < ${from} ORDER BY write_order DESC LIMIT ${BATCH}`,
    );
    const batch = rows.map((row) => heldOf(state, row));
    yield* seenOf(state, ctx, batch);
    if (batch.length < BATCH) return;
    from = batch.at(-1)?.n ?? 0;
  }
}
/** A page of them, those of one standing alone where one is named. It is filled past what the call may not see. */
export function filingsPaged(
  state: State,
  ctx: CallContext,
  {
    case: of,
    stands,
    after,
    limit,
  }: {
    readonly case: string | null;
    readonly stands: C.FilingStands["is"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Outcome<{ readonly items: readonly Seen[]; readonly next: string | null }, C.PositionMalformed> {
  const list = `filings\n${of ?? ""}\n${stands ?? ""}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const most = limitOf(limit, DOCKET_PAGE_MAX);
  const items: Seen[] = [];
  for (const one of filingsSeen(state, ctx, of, from.value)) {
    if (stands !== null && standsOf(state, one).is !== stands) continue;
    if (items.length === most) return accept({ items, next: positionAt(state, list, (items.at(-1) as Seen).n) });
    items.push(one);
  }
  return accept({ items, next: null });
}

// ---- how it stands ----

/** How a filing stands. No other code works it out. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function standsOf(state: State, one: Held): C.FilingStands {
  const { ended, going, takenBackBy, kept } = one;
  if (going !== null && !going.stopped) return { is: "placing", placing: going.placing };
  if (ended?.did === "declined" || ended?.did === "taken_back") {
    const { by, at, place } = ended;
    const told = { reason: wordsAt(state, REASON, one.filing, place), by, at };
    return ended.did === "declined"
      ? { is: "declined", because: ended.what.because, ...told }
      : { is: "taken_back", ...told };
  }
  // One taken back in public since, and then restated for the record alone, is to be placed no more.
  if (ended !== null && !(takenBackBy !== null && kept.on === "record_only"))
    return { is: ended.did, entry: ended.what.entry, takenBackBy };
  return { is: kept.on === "record_only" ? "record_only" : "to_place" };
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
export function owes(state: State, one: Held): boolean {
  if (!isOwedKind(one.kind, one.kept.who)) return false;
  const stands = standsOf(state, one);
  return stands.is === "placing" || !isSettled(stands);
}
/** How it stood when read: another with every act on it, every placing of it, and once its entry is taken back. */
export const seenAs = ({ filing, acts, going, takenBackBy }: Held): C.FilingSeen =>
  digestOf([filing, acts.length, going, takenBackBy]) as string as C.FilingSeen;

// ---- what keeps it from being placed ----

/** What of its statement bars it. A receipt lists one all the same, where all that bars it is whom or what it tells of. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function statedBars({ states, document }: Held): readonly C.PlacingBar[] {
  if (states === null) return ["expunged"];
  const bars: C.PlacingBar[] = [];
  if ("namesPrivatePerson" in states && states.namesPrivatePerson) bars.push("names_private_person");
  if ("homeDetails" in states) {
    if (states.homeDetails === "not_to_show") bars.push("tells_home_details");
    if (states.homeDetails === "own_unasked") bars.push("sender_not_asked");
  }
  if ("printed" in states && document !== null) {
    if (states.printed === null) bars.push("home_not_looked_for");
    if (states.printed?.is === "to_cover") bars.push("home_to_cover");
  }
  if (states.kind === "reaction" && states.summary === null) bars.push("summary_missing");
  return bars;
}
/** What of a document bars whatever carries it whole. Nothing here is told: it applies no sight. `sent` marks a response,
 *  which its author sent to be shown: nobody is asked for that, but a withdrawal that waits holds it too. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function documentBars(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  sent: boolean,
): readonly C.PlacingBar[] {
  const { capturing, safety, sources } = state.given;
  const [facts] = documentFacts(capturing, [document]);
  if (facts === null || facts === undefined) return ["document_gone"];
  const bars: C.PlacingBar[] = [];
  const use = useOf(safety, ctx, document, null);
  if (!use.ok || use.value.use !== "released") bars.push("document_not_in_use");
  if (facts.limitedTo !== null) bars.push("document_limited");
  if (!sent) {
    const rests = restsOf(sources, ctx, document, "public");
    if (!rests.ok || (rests.value !== "no_source" && rests.value !== "named")) bars.push("source_protected");
  }
  if (!bars.includes("source_protected") && withdrawalsWaiting(sources, [document]).length > 0)
    bars.push("source_protected");
  return bars;
}
/** A response as its sender's withdrawal is asked of: by the arrival it came by. */
type Sent = Pick<Held, "kind" | "filedOn" | "item" | "came"> & { readonly received: EntryDay | null };
/** Whether whoever sent a response has withdrawn it, by a withdrawal that a member recorded and that stands. It is asked
 *  of the arrival this one came by alone, so that nobody else's withdrawal, and no other sending of the same bytes,
 *  changes it. Nobody else sent the team what it lists: whoever gave a statement or a paper of the team's own is asked
 *  of by `restsOf`. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
function isTakenBack(state: State, ctx: CallContext, { kind, filedOn, item, came, received }: Sent): boolean {
  if (kind !== "response" || filedOn === null) return false;
  const arrival =
    item !== null ? { item } : came === null ? null : { ...came, given: givenFrom(state, came.at, received) };
  if (arrival === null) return false;
  const found = withdrawnOf(state.given.sources, ctx, { document: filedOn, arrival }, "public");
  return found.ok && found.value === "stands";
}
export const isWithdrawn = (state: State, ctx: CallContext, one: Held): boolean =>
  isTakenBack(state, ctx, { ...one, received: one.kept.received });
/** What bars a placing under way, asked with the scheduler's own context: what may have changed since it was signed. */
export const barsWhilePlacing = (state: State, ctx: CallContext, one: Held): readonly C.PlacingBar[] => [
  ...(one.document === null ? [] : documentBars(state, ctx, one.document, one.kind === "response")),
  ...(isWithdrawn(state, ctx, one) ? (["sender_withdrew"] as const) : []),
  ...statedBars(one),
];
/** The document of which `copyToCarry` chooses the file: one the team adds itself, never what others sent. */
export const ownDocument = ({ states, document }: Held): Id<string> | null =>
  states !== null && "printed" in states ? document : null;
/** What `barsOf` has to know of the filings it is asked of. */
export const copiesOf = (state: State, ctx: CallContext, filings: readonly Held[]): Promise<Copies> =>
  copyToCarry(
    state,
    ctx,
    filings.flatMap((one) => ownDocument(one) ?? []),
  );
/** All that keeps a filing the call sees from being placed whole. */
export function barsOf(state: State, ctx: CallContext, one: Seen, copies: Copies): readonly C.PlacingBar[] {
  const { states, held, document } = one;
  const bars = [...barsWhilePlacing(state, ctx, one)];
  const own = held === null ? null : ownDocument(one);
  if (own !== null) {
    const its = copies.get(own);
    const bar = its === undefined ? "copy_impossible" : its.is === "none" ? its.bar : null;
    if (bar !== null && !bars.includes(bar)) bars.push(bar);
  }
  // `covered` is true of a redacted copy, and of a photo that goes as a copy in which areas are covered.
  if (
    states !== null &&
    "printed" in states &&
    states.printed?.is === "covered" &&
    held?.redacted === null &&
    leavesUncovered(own === null ? undefined : copies.get(own))
  )
    bars.push("home_to_cover");
  if (one.kind === "reaction" && archivedAt(state, ctx, held) === null) bars.push("archive_copy_missing");
  if (states !== null && document !== null && states.origin === null && (held?.address ?? null) === null)
    bars.push("origin_missing");
  return bars;
}
/** Where a public archive holds a copy of a document's file: the latest one made, or else the one it was captured from. */
export function archivedAt(state: State, ctx: CallContext, held: HeldDocument | null): string | null {
  if (held === null || held.capture === null) return null;
  const found = attestationsOf(state.given.fetching, ctx, held.capture);
  const made = found.ok ? found.value.attempts : [];
  const copies = made.flatMap((one) => (one.kind === "archive_save" && one.outcome === "held" ? [one.copy] : []));
  // What is left of an address that was cut back is another page's.
  if (copies.length > 0 || held.addressCut) return copies.at(-1) ?? null;
  const fetches = transportOf(state.given.capturing, ctx, held.document);
  if (!fetches.ok) return null;
  return fetches.value.findLast(({ through }) => through.route === "archive")?.servedFrom ?? null;
}

// ---- as members see it ----

/** The words of an act as the call may be told them: only where it may see the document the act stood on. What was
 *  written while a project alone saw a filing isn't opened by the redacted copy that took its document's place. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function toldTo(state: State, ctx: CallContext, one: Seen, act: Did, table: TableDeclaration): string | null {
  const { document, place } = act;
  const isSeen = document === null || (document === one.document && one.held !== null) || sawOf(state, ctx, document);
  return isSeen ? wordsAt(state, table, one.filing, place) : null;
}
export function pressureOf(state: State, ctx: CallContext, one: Seen): C.Pressure | null {
  const mark = newest(one.acts, "marked_pressure", "unmarked_pressure");
  if (mark?.did !== "marked_pressure") return null;
  const { by, at, what } = mark;
  return { kind: what.kind, note: toldTo(state, ctx, one, mark, NOTE), by, at };
}
export function shownOf(state: State, ctx: CallContext, one: Seen, copies: Copies): C.FilingShown {
  const gone =
    one.states !== null ? null : one.acts.findLast((act) => act.did === "expunged" && act.what.of === "filing");
  const removed =
    gone?.did === "expunged" ? ({ ground: gone.what.ground, by: gone.by, at: gone.at } satisfies Removed) : null;
  return {
    filing: one.filing,
    kind: one.kind,
    states: statesShown(state, ctx, one.states) as C.FilingShown["states"],
    removed: removed as C.FilingShown["removed"],
    // What was purged is named to nobody; the bars tell that it is gone.
    document: isPurged(state, one.document) ? null : one.document,
    item: one.item,
    grade: one.held?.grade.letter ?? null,
    archived: archivedAt(state, ctx, one.held),
    found: one.found,
    by: one.by,
    at: one.at,
    stands: standsOf(state, one),
    bars: barsOf(state, ctx, one, copies),
    owed: owes(state, one),
    pressure: pressureOf(state, ctx, one),
    project: one.project,
    seen: seenAs(one),
  };
}
/** What a filing states, without the id of one that the call may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function statesShown(state: State, ctx: CallContext, states: States | null): States | null {
  if (states?.kind !== "response" || states.inPlaceOf === null) return states;
  return filingSeen(state, ctx, states.inPlaceOf) === null ? { ...states, inPlaceOf: null } : states;
}
export const historyOf = (state: State, ctx: CallContext, one: Seen): readonly C.FilingAct[] =>
  one.acts.map((act) => {
    const { did, by, at } = act;
    const words = (table: TableDeclaration) => toldTo(state, ctx, one, act, table);
    const filed = did === "filed" ? words(STATED) : null;
    const reason = filed === null ? (words(REASON) ?? words(NOTE)) : (JSON.parse(filed) as States).reason;
    return { did, by, at, reason };
  });

// ---- what may be stated ----

/** What a statement rests on, and the filing it is made on where that is held already. `isComing` marks one judged before
 *  its document is made of what somebody sent. */
type StatedOn = { readonly document: Id<string> | null; readonly own: Held | null; readonly isComing?: true };

const NEEDS_DOCUMENT: readonly C.FilingKind[] = ["response", "statement", "reaction", "court_order"];

/** Whom something is from, judged against what the case and its docket say, by the day it came. Of a suggestion that is
 *  `null`: whether the standing had ended by then is judged as a member takes it up. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function partyRefused(
  state: State,
  ref: { readonly case: Id<"CASE">; readonly edition: number },
  from: EntryFrom,
  day: string | null,
): C.NotNamedInCase | C.NoStanding | null {
  if (from.who === "subject") return namedIn(state, ref, from.name) ? null : "not_named_in_case";
  if (from.who === "other") return null;
  const grant = standingGiven(state, ref.case).find((one) => one.grant === from.grant);
  if (grant === undefined || plain(grant.holder) !== plain(from.name)) return "no_standing";
  return grant.ended !== null && day !== null && grant.ended.day < day ? "no_standing" : null;
}

/** Whether a redacted copy may be what a filing of that kind rests on: for a document the team adds; and for a statement
 *  fetched signed in, where nothing was taken out that is about a person, so that it may be a key to that session. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:yz1ber — There are no confidential docket entries
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
function mayStandFor(state: State, ctx: CallContext, kind: C.FilingKind, copy: HeldDocument): boolean {
  if (kind === "outcome" || kind === "disclosure" || kind === "court_order") return true;
  if (kind !== "statement") return false;
  if (copy.redacted === null) return cameBy(state, copy.document).signedIn;
  const mayBeKey = copy.redacted.withheld.every((one) => one.class === "security" || one.class === "other");
  const from = copy.redactedFrom;
  const [original = null] = from === null ? [] : heldDocuments(state.given.capturing, ctx, [from]);
  return mayBeKey && original !== null && mayStandFor(state, ctx, kind, original);
}

/** Judges what a filing would state, its form alone, and answers it as it is kept, with the case's project. It asks at
 *  once, so it is asked in the transaction that writes. */
export function statedJudged(
  state: State,
  ctx: CallContext,
  states: States,
  { document, own, isComing }: StatedOn,
): Outcome<{ readonly states: States; readonly project: Id<string> }, C.StatedRefused> {
  const of = caseOf(state, states.case);
  if (of === null) return refuse("case_unknown");
  const edition = of.editions.find((one) => one.edition === states.edition);
  if (edition === undefined) return refuse("edition_unknown");
  if (document === null) {
    if (!isComing && NEEDS_DOCUMENT.includes(states.kind)) return refuse("document_missing");
  } else if (document !== own?.document) {
    const [held = null] = heldDocuments(state.given.capturing, ctx, [document]);
    if (held === null) return refuse("document_unknown");
    if (held.redacted !== null && !mayStandFor(state, ctx, states.kind, held)) return refuse("copy_not_fitting");
  }

  const today = state.given.today();
  const isDay = (day: string, first = ""): boolean => isCalendarDate(day) && day <= today && day >= first;
  if ("from" in states) {
    const refused = partyRefused(state, states, states.from, states.received);
    if (refused !== null) return refuse(refused);
    if (isOwedKind(states.kind, states.from.who) && states.where.on === "record_only") return refuse("must_be_listed");
    if (states.kind === "response" && states.inPlaceOf !== null && !isLinked(own, states)) {
      const before = filingSeen(state, ctx, states.inPlaceOf);
      const isTheirs = before?.case === states.case && before.filing !== own?.filing && isFrom(before, states);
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
/** Whether a filing is of the same kind and from the same. Of one whose words were expunged, only what they were is left
 *  to compare. */
function isFrom(one: Held, states: States): boolean {
  const from = "from" in states ? states.from : null;
  if (one.kind !== states.kind || one.kept.who !== (from?.who ?? null)) return false;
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

/** The arrival by which a response that a member files from its document came, where nothing says which: of those in which
 *  a person gave the document, through the inbox too, one that no other filing on that edition came by, that was brought
 *  in on the day the response came or since, and by this member, before any other; and of these the first. */
export function cameWith(
  state: State,
  ctx: CallContext,
  { document, states }: { readonly document: Id<string> | null; readonly states: SentStates },
): Came | null {
  if (states.kind !== "response" || document === null) return null;
  const taken = new Set(
    filingsOn(state, states.case, document)
      .filter(({ kept, ended }) => kept.edition === states.edition && ended?.did !== "taken_back")
      .map(({ item, came }) => (item === null ? came : arrivalOfItem(state.given.sources, item)))
      .flatMap((came) => (came === null ? [] : [digestOf(came)])),
  );
  const { received = null } = states;
  const isBefore = [
    (one: Came) => taken.has(digestOf(one)),
    (one: Came) => received !== null && dayOf(state, one.at) < received,
    (one: Came) => one.by !== ctx.caller,
  ];
  const all = [...givenArrivals(state, document)].sort((a, b) => (a.at < b.at ? -1 : 1));
  let left = all;
  for (const isWorse of isBefore) {
    const better = left.filter((one) => !isWorse(one));
    if (better.length > 0) left = better;
  }
  return left[0] ?? null;
}
/** What is asked of a statement, or of a suggestion, which has no day. */
type SentStates = Pick<States, "kind" | "edition"> & { readonly case: string; readonly received?: EntryDay };
const filingsOn = (state: State, of: string, document: string): readonly Held[] =>
  state
    .rows(
      sql`SELECT * FROM ${FILING} WHERE case_id = ${of} AND filing IN (SELECT filing FROM ${ACT} WHERE document = ${document}) ORDER BY write_order`,
    )
    .map((row) => heldOf(state, row));

/** The filing that has the same document on that edition already, or had it before a redacted copy took its place, as the
 *  same kind and from the same, and that nobody took back; `null` for none. One its sender withdrew stands in the way of
 *  none that they sent again since, by `item` or `came`, nor of any once it is closed so. Whoever may see the document may
 *  be told of it. */
export function filedAlready(
  state: State,
  ctx: CallContext,
  states: States,
  { document, own }: StatedOn,
  { item, came }: Pick<Held, "item" | "came">,
): C.FilingId | null {
  if (document === null) return null;
  const received = "received" in states ? states.received : null;
  const filedOn = document as InformationId;
  const isAnew = !isTakenBack(state, ctx, { kind: states.kind, filedOn, item, came, received });
  const same = filingsOn(state, states.case, document).find(
    (one) =>
      one.filing !== own?.filing &&
      one.kept.edition === states.edition &&
      one.ended?.did !== "taken_back" &&
      !(one.ended?.did === "declined" && one.ended.what.because === "withdrawn") &&
      isFrom(one, states) &&
      !(isAnew && !isSettled(standsOf(state, one)) && isWithdrawn(state, ctx, one)),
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
export function filedAs(state: State, filing: string): C.Filed {
  const one = filingHeld(state, filing);
  if (one === null) throw new TypeError(`docket: ${filing} is not held`);
  return { filing: one.filing, stands: standsOf(state, one) };
}
