// The text of every entry, made for the owner to read and again as it comes back signed.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { docketStatement, sha256Hex } from "@civicsmith/found-signatures";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-capture";
import { type Id, type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { orderedWords } from "@civicsmith/slice-case-document";
import { originalSeal } from "@civicsmith/slice-content";
import { personsNamedIn } from "@civicsmith/slice-inquiry";
import {
  type CapturedAsSent,
  type CourtOrder,
  DOCKET_ENTRY_MAX,
  DOCKET_FORMAT,
  type DocketEntry,
  type EntryBody,
  type EntryCapture,
  type EntryDay,
  type EntryRefusal,
  editionAsSigned,
  foreseeEntry,
  nextDocketEntry,
  type OrderRef,
  writeDocketEntry,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { deletionBody } from "./deleting.ts";
import { archivedAt, barsOf, documentBars, filingSeen, isSettled, ownDocument, type Seen, standsOf } from "./filing.ts";
import { documentsNamed, isUnderOrder, otherForms } from "./forms.ts";
import { answerable } from "./owed.ts";
import {
  type CaseHeld,
  type Copies,
  cameBy,
  caseOf,
  copyToCarry,
  editionOwed,
  entriesOf,
  entryAt,
  fileCarried,
  isWithholding,
  leavesUncovered,
  referred,
  shownFacts,
} from "./record.ts";
import { isSession, ownerRefused, type Run, type State } from "./state.ts";
import { UNDER_WAY } from "./tables.ts";
import { accept, isObject, must, refuse } from "./values.ts";

declare const TextEncoder: new () => { encode(text: string): Uint8Array };

type Refused = "not_a_session" | "not_an_owner" | C.PrepareRefused;
type Place = C.EntryAsked["place"];

/** An entry as it would be published, and what the docket's own rows keep of it (`PLACED`). */
export type Prepared = {
  readonly entry: DocketEntry;
  readonly text: string;
  readonly sha256: Sha256Hex;
  readonly statement: string;
  readonly told: Omit<C.EntryTold, "persons" | "truncated" | "otherForms">;
  /** The words the owner wrote themselves. */
  readonly wrote: readonly string[];
  readonly project: Id<string>;
  readonly filing: C.FilingId | null;
  /** The document whose copy the entry states, by which fingerprint, and the digest of the one it carries. */
  readonly document: Id<string> | null;
  readonly named: Sha256Hex | null;
  readonly carried: Sha256Hex | null;
  /** What the owner says of a document of their own; what a filing says of its is kept with it. */
  readonly printed: C.PlacingShown["printed"];
  /** Since when that file must still be the one to carry. */
  readonly asOf: Instant;
  readonly drafted: DraftMark | null;
  readonly answers: Readonly<Record<string, unknown>> | null;
  readonly refers: Readonly<Record<string, unknown>> | null;
  readonly cause: readonly string[] | null;
};

/** What never waits: not for another placing, a counsel matter or a file. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const isAtOnce = (place: Place): boolean =>
  place === "withdrawal" || place === "court_order" || place === "deletion";
/** What of a counsel matter still goes on: whatever says or shows less, or is required. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const isOfCounsel = (state: State, place: Place, project: Id<string>): boolean =>
  !isAtOnce(place) && place !== "take_back" && state.given.counselMatter(project);

/** What the published record refuses an entry with, as the docket's own code. */
export function refusedAs(
  place: Place,
  { code, at }: { readonly code: EntryRefusal | "entry_malformed"; readonly at?: string | null },
): Exclude<EntryRefusal, "signer_not_owner"> | "not_an_owner" | C.PrepareRefused {
  if (code === "signer_not_owner") return "not_an_owner";
  if (code === "order_unmatched" && place === "deletion") return "order_not_fitting";
  if (code !== "entry_malformed") return code;
  const path = at ?? "";
  if (/\b(date|received|on)$/.test(path)) return "day_malformed";
  if (/\border\b/.test(path)) return "order_unmatched";
  if (/\b(name|origin|reason|says|summary|holder|whatChanged)\b/.test(path)) return "text_malformed";
  throw new TypeError(`docket: the entry made is malformed at ${path}`);
}

// ---- what each entry says ----

/** What an entry says, before it is numbered and dated, and what is kept or told of it. */
type Says = {
  readonly edition: C.EditionsNamed;
  readonly body: EntryBody;
  readonly wrote?: readonly string[];
  readonly filing?: C.FilingId;
  readonly document?: HeldDocument;
  readonly printed?: C.PrintedDetails | null;
  readonly drafted?: DraftMark | null;
  readonly answers?: Readonly<Record<string, unknown>>;
  readonly refers?: Readonly<Record<string, unknown>>;
  readonly cause?: readonly string[] | null;
};
type Said = Outcome<Says, C.PrepareRefused>;

/** What an entry states of a document that no outsider sent: which file it would carry; and its fingerprint, sealed
 *  where that file is another than the capture or can't be told, and where an order goes without its copy, since the
 *  plain one would then tell what is left out. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
type Own = {
  readonly document: Id<string>;
  readonly copies: Copies;
  readonly fingerprint: Pick<EntryCapture, "sha256" | "sealed"> | null;
};
async function ownOf(state: State, ctx: CallContext, document: Id<string>, isKeptBack: boolean): Promise<Own> {
  const copies = await copyToCarry(state, ctx, [document]);
  const its = copies.get(document);
  const [held = null] = heldDocuments(state.given.capturing, ctx, [document]);
  if (its === undefined || held === null || held.capture === null) return { document, copies, fingerprint: null };
  if (!isKeptBack && (its.is === "capture" || (its.is === "copy" && its.copy.copy === held.capture)))
    return { document, copies, fingerprint: { sha256: held.capture, sealed: false } };
  const seal = originalSeal(state.given.contents, ctx, document);
  return { document, copies, fingerprint: seal.ok ? { sha256: seal.value.fingerprint, sealed: true } : null };
}
/** The document of such an entry, `null` where it has none or brings what others sent. */
function ownAsked(asked: C.EntryAsked, filing: Seen | null): string | null {
  if (asked.place === "disclosure") return asked.document?.document ?? null;
  if (asked.place === "court_order") return asked.document;
  if (asked.place !== "filing" || filing === null) return null;
  return filing.kind === "reaction" ? filing.document : ownDocument(filing);
}

const cameFrom = (state: State, ctx: CallContext, held: HeldDocument, origin: string) => ({
  origin,
  grade: held.grade.letter,
  archived: archivedAt(state, ctx, held),
});
function capturedOf(
  state: State,
  ctx: CallContext,
  held: HeldDocument | null,
  origin: string | null,
  { own, carried }: { readonly own: Own | null; readonly carried: boolean },
): EntryCapture | null {
  if (held === null || origin === null || own?.document !== held.document || own.fingerprint === null) return null;
  const its = own.copies.get(own.document);
  if (its === undefined || (carried && its.is === "none")) return null;
  const copy = carried && its.is === "copy" ? its.copy : null;
  return { ...own.fingerprint, copy, carried, ...cameFrom(state, ctx, held, origin) };
}

/** What keeps back a receipt too, which shows nothing of its document: that nobody may be told that it came. */
const KEEPS_RECEIPT_BACK: readonly C.PlacingBar[] = [
  "document_limited",
  "document_gone",
  "source_protected",
  "sender_withdrew",
  "expunged",
];
/** The bars that hold an entry on a filing back. */
export const barsPlace = (place: Place, bars: readonly C.PlacingBar[]): boolean =>
  place === "receipt" ? bars.some((bar) => KEEPS_RECEIPT_BACK.includes(bar)) : bars.length > 0;

function filingSays(state: State, ctx: CallContext, one: Seen, own: Own | null, receipt: string | null): Said {
  const stands = standsOf(state, one);
  if (stands.is === "record_only" || isSettled(stands)) return refuse("filing_settled");
  const { states, held, filing, kept } = one;
  const bars = barsOf(state, ctx, one, own?.copies ?? new Map());
  const { edition } = kept;
  if (receipt !== null) {
    // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
    // canon:yq4kcs — Only the submitter redacts its own material
    if (barsPlace("receipt", bars) || states === null) return refuse("filing_barred");
    const isFitting = bars.includes("names_private_person") || bars.includes("tells_home_details");
    if (!isFitting || !("from" in states)) return refuse("receipt_not_fitting");
    const reason = state.words(receipt, "reason");
    if (reason === null) return refuse("text_malformed");
    const { from, received } = states;
    return accept({
      edition,
      filing,
      wrote: [reason],
      body: { kind: "receipt", shelf: "listed", from, received, reason },
    });
  }
  // An order says what it requires, which no filing states: it is entered by `enterCourtOrder`.
  if (bars.length > 0 || states === null || states.kind === "court_order") return refuse("filing_barred");
  const origin = states.origin ?? held?.address ?? null;
  const its = { edition, filing, ...(held === null ? {} : { document: held }) };
  switch (states.kind) {
    case "outcome":
    case "disclosure": {
      const captured = capturedOf(state, ctx, held, origin, { own, carried: true });
      if (one.document !== null && captured === null) return refuse("filing_barred");
      const { says, printed } = states;
      const body: EntryBody =
        states.kind === "disclosure"
          ? { kind: "disclosure", shelf: "listed", says, captured }
          : { kind: "outcome", shelf: "listed", outcome: states.outcome, on: states.on, says, captured };
      return accept({ ...its, printed, body });
    }
    case "reaction": {
      const captured = capturedOf(state, ctx, held, origin, { own, carried: false });
      const { from, received, summary } = states;
      if (captured === null || captured.archived === null || summary === null) return refuse("filing_barred");
      const shown = { ...captured, copy: null, archived: captured.archived, carried: false } as const;
      const said = { from, received, captured: shown, summary: summary.words };
      return accept({ ...its, body: { kind: "reaction", shelf: "reactions", ...said } });
    }
    default: {
      if (held === null || held.capture === null || origin === null) return refuse("filing_barred");
      const asSent = { sha256: held.capture, sealed: false, copy: null, carried: true } as const;
      const captured: CapturedAsSent = { ...asSent, ...cameFrom(state, ctx, held, origin) };
      const { received } = states;
      const body: EntryBody =
        states.kind === "statement"
          ? { kind: "statement", shelf: "listed", from: states.from, received, captured }
          : { kind: "response", shelf: "listed", from: states.from, received, captured };
      return accept({ ...its, body });
    }
  }
}

/** A document that an owner names in the entry itself, carried whole or stated by its fingerprint alone. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function ownSays(
  state: State,
  ctx: CallContext,
  asked: { readonly document: string; readonly origin: string | null; readonly printed: C.PrintedDetails | null },
  own: Own | null,
  carried: boolean,
): Outcome<
  { readonly document: HeldDocument; readonly captured: EntryCapture; readonly printed: C.PrintedDetails | null },
  C.DocumentUnknown | C.DocumentBarred | C.TextMalformed
> {
  const id = asked.document as Id<string>;
  const [held] = heldDocuments(state.given.capturing, ctx, [id]);
  if (held === undefined || held === null) return refuse("document_unknown");
  const isBarred = documentBars(state, ctx, id, false).length > 0;
  let { printed } = asked;
  if (carried) {
    const its = own?.copies.get(id);
    const isOpen =
      printed === null ||
      printed.is === "to_cover" ||
      (printed.is === "covered" && held.redacted === null && leavesUncovered(its));
    if (isBarred || isOpen || its?.is === "none") return refuse("document_barred");
    if (printed?.is === "left_visible") {
      const reason = state.words(printed.reason, "reason");
      if (reason === null) return refuse("text_malformed");
      printed = { is: "left_visible", reason };
    }
  }
  if (own === null || own.fingerprint === null) return refuse("document_barred");
  // The address of one that is not for the public isn't either: whoever enters it says where it came from.
  const from = asked.origin === null ? (isBarred ? null : held.address) : state.words(asked.origin, "origin");
  const captured = capturedOf(state, ctx, held, from, { own, carried });
  if (captured === null) return refuse("text_malformed");
  // An archive's copy would show the file that is not carried.
  return accept({ document: held, captured: carried ? captured : { ...captured, archived: null }, printed });
}

/** A newer edition's statement of what changed, sentence for sentence, the format's own words standing for each that an
 *  order withholds. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function whatChanged(state: State, of: CaseHeld, edition: number): readonly string[] {
  const ref = { case: of.case, edition };
  const { document } = must(editionAsSigned(state.given.publication, ref), "an edition that is held");
  const facts = shownFacts(state, ref);
  return document.statements.what_changed.map((_, place) => {
    let at = facts;
    for (const step of ["statements", "what_changed", place, "text"]) {
      if (isWithholding(at)) break;
      at = (at as Readonly<Record<string | number, unknown>>)[step];
    }
    if (isWithholding(at)) return orderedWords((at as { readonly by: OrderRef }).by, document.format);
    if (typeof at !== "string") throw new TypeError("docket: a sentence of what changed is no text");
    return at;
  });
}

/** The one edition an earlier entry concerns; where an order withholds that entry, by the docket's own row. */
export function editionOfEntry(state: State, of: CaseHeld, entry: number): number | null {
  const held = entryAt(state, of.case, entry);
  if (held === null) return null;
  const its = ("entry" in held.says ? held.says.entry : referred(state, of.case, entry)).edition;
  if (typeof its === "number") return its;
  return isObject(its) && typeof its.through === "number" ? its.through : null;
}
function isEnded(state: State, of: CaseHeld, grant: number): boolean {
  for (const { kind, says, entry } of entriesOf(state, of.case)) {
    if (kind !== "standing_withdrawn") continue;
    const body = "entry" in says ? says.entry.body : referred(state, of.case, entry);
    if ("grant" in body && body.grant === grant) return true;
  }
  return false;
}

function orderSays(state: State, ctx: CallContext, of: CaseHeld, asked: C.OrderAsked, given: Own | null): Said {
  const says = state.words(asked.says, "says");
  if (says === null) return refuse("text_malformed");
  const { editions: edition, order, drafted, carries } = asked;
  const own = ownSays(state, ctx, carries ? asked : { ...asked, printed: null }, given, carries);
  if (!own.ok) return own;
  const { document, captured, printed } = own.value;
  const its = given?.copies.get(document.document);
  if (carries && ((its?.is === "copy" ? its.bytes : document.bytes) ?? 0) > WHOLE_MAX) return refuse("copy_would_wait");
  if (asked.filing !== null) {
    const filing = filingSeen(state, ctx, asked.filing);
    // One that did not bring this order here is no filing of it.
    const isIts = filing?.kind === "court_order" && filing.case === of.case && filing.document === asked.document;
    if (filing === null || !isIts) return refuse("filing_unknown");
    if (isSettled(standsOf(state, filing))) return refuse("filing_settled");
  }
  return accept({
    edition,
    body: { kind: "court_order", shelf: "listed", captured, order: order as CourtOrder, says },
    wrote: [says],
    ...(asked.filing === null ? {} : { filing: asked.filing as C.FilingId }),
    document,
    printed,
    drafted,
    refers: { order },
  });
}
/** The most bytes of a copy that is carried within the call that signs it. */
export const WHOLE_MAX = 8_388_608;

type Listed = Exclude<C.EntryAsked, { place: "filing" | "receipt" }>;
function saysOf(state: State, ctx: CallContext, of: CaseHeld, asked: Listed, given: Own | null): Said {
  const isPublished = (edition: number) => of.editions.some((one) => one.edition === edition);
  if (asked.place === "deletion") return deletionBody(state, ctx, asked);
  if (asked.place === "court_order") return orderSays(state, ctx, of, asked, given);
  if (asked.place === "new_edition") {
    const { newer } = asked;
    const place = of.editions.findIndex((one) => one.edition === newer);
    if (place === -1) return refuse("edition_unknown");
    const before = of.editions[place - 1];
    if (before === undefined || !editionOwed(state, of, newer)) return refuse("nothing_owed");
    const body = { kind: "new_edition", shelf: "listed", newer, whatChanged: whatChanged(state, of, newer) } as const;
    return accept({ edition: before.edition, body, answers: { newer }, refers: { newer } });
  }
  if (asked.place === "disclosure") {
    const { edition, drafted, answers } = asked;
    if (!isPublished(edition)) return refuse("edition_unknown");
    const says = state.words(asked.says, "says");
    if (says === null) return refuse("text_malformed");
    const own = asked.document === null ? null : ownSays(state, ctx, asked.document, given, true);
    if (own !== null && !own.ok) return own;
    const { document, printed = null, captured = null } = own?.value ?? {};
    return accept({
      edition,
      body: { kind: "disclosure", shelf: "listed", says, captured },
      wrote: [says],
      drafted,
      printed,
      ...(document === undefined ? {} : { document }),
      ...(answers === null ? {} : { answers: { edition, ...answers } }),
    });
  }
  const reason = state.words(asked.reason, "reason");
  if (reason === null) return refuse("text_malformed");
  const said = { shelf: "listed", reason } as const;
  switch (asked.place) {
    case "withdrawal": {
      const { editions: edition } = asked;
      if (typeof edition === "number" && !isPublished(edition)) return refuse("edition_unknown");
      return accept({ edition, body: { kind: "withdrawal", ...said }, wrote: [reason] });
    }
    case "standing_granted": {
      const holder = state.words(asked.holder, "name");
      if (!isPublished(asked.edition)) return refuse("edition_unknown");
      if (holder === null) return refuse("text_malformed");
      const body = { kind: "standing_granted", holder, ...said } as const;
      return accept({ edition: asked.edition, body, wrote: [holder, reason] });
    }
    case "standing_withdrawn": {
      const { grant } = asked;
      const edition = editionOfEntry(state, of, grant);
      // Ended a second time, a grant would hold for what came between.
      if (edition === null || isEnded(state, of, grant)) return refuse("entry_unknown");
      return accept({
        edition,
        body: { kind: "standing_withdrawn", grant, ...said },
        wrote: [reason],
        refers: { grant },
      });
    }
    case "take_back": {
      const { entry } = asked;
      const edition = editionOfEntry(state, of, entry);
      if (edition === null) return refuse("entry_unknown");
      return accept({ edition, body: { kind: "take_back", entry, ...said }, wrote: [reason], refers: { entry } });
    }
  }
}

// ---- the copy, as an owner is told of it ----

// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function copyTold(
  state: State,
  document: HeldDocument,
  { copy }: EntryCapture,
  printed: C.PrintedDetails | null,
): C.CopyTold {
  const { signedIn, supplied } = cameBy(state, document.document);
  const isAsBrought = copy === null && (supplied || document.redacted?.made === "by_member");
  return { signedIn, supplied: isAsBrought, cleaned: copy?.as ?? null, printed };
}

/** Where the words of an entry read as a number or a street. What it quotes of an edition is public already. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function contactsTold(state: State, body: EntryBody): C.EntryTold["contacts"] {
  const finder = contactFinder(state.given.jurisdiction().view);
  const texts: Partial<Record<C.ContactTold["in"], string>> = {};
  if ("says" in body) texts.says = body.says;
  if ("reason" in body) texts.reason = body.reason;
  if ("summary" in body) texts.summary = body.summary;
  if ("holder" in body) texts.holder = body.holder;
  if ("from" in body) texts.name = body.from.name;
  if ("captured" in body && body.captured !== null) texts.origin = body.captured.origin;
  const found = Object.entries(texts).flatMap(([field, text]) =>
    finder.in(text).map(({ is, from, to }) => ({ is, in: field as C.ContactTold["in"], words: text.slice(from, to) })),
  );
  return { found, readsStreets: finder.readsStreets };
}

/** Whether the entry points to where the original may be read, though it carries another file, or an order's not at all. A
 *  reaction links to its original always. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function pointsToOriginal(body: EntryBody, document: HeldDocument | undefined): boolean {
  if (!("captured" in body) || body.captured === null || body.kind === "reaction") return false;
  const { carried, sealed, origin, archived } = body.captured;
  const isOther = !carried || sealed || document?.redacted != null;
  return isOther && (archived !== null || /\bhttps?:\/\/|\bwww\./i.test(origin));
}

// ---- the whole entry ----

const FINAL: readonly EntryBody["kind"][] = [
  "withdrawal",
  "court_order",
  "deletion",
  "copy_deletion",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
];
type Judged = { readonly of: CaseHeld; readonly filing: Seen | null };
/** The case an owner's act is on, or why it is not theirs to make. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
function judged(state: State, ctx: CallContext, asked: C.EntryAsked): Outcome<Judged, Refused> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const ofFiling = asked.place === "filing" || asked.place === "receipt";
  const filing = ofFiling ? filingSeen(state, ctx, asked.filing) : null;
  if (ofFiling && filing === null) return refuse("filing_unknown");
  const of = caseOf(state, ofFiling ? (filing as Seen).case : asked.case);
  if (of === null) return refuse("case_unknown");
  const refused = ownerRefused(state, ctx, of.project);
  return refused === null ? accept({ of, filing }) : refuse(refused);
}
type Answered = { readonly otherLimited: boolean; readonly own: Own | null; readonly asOf: Instant };
async function answeredBy(state: State, ctx: CallContext, asked: C.EntryAsked): Promise<Outcome<Answered, Refused>> {
  const on = judged(state, ctx, asked);
  if (!on.ok) return on;
  const { of, filing } = on.value;
  const asOf = state.instant();
  const document = ownAsked(asked, filing);
  const isKeptBack = asked.place === "court_order" && !asked.carries;
  const own = document === null ? null : await ownOf(state, ctx, document as Id<string>, isKeptBack);
  if (asked.place !== "disclosure" || asked.answers === null) return accept({ otherLimited: false, own, asOf });
  if (!of.editions.some(({ edition }) => edition === asked.edition)) return refuse("edition_unknown");
  const its = { case: of.case, project: of.project, edition: asked.edition };
  const answered = await answerable(state, ctx, its, asked.answers);
  return answered.ok ? accept({ ...answered.value, own, asOf }) : answered;
}

/** Judges what is asked as things stand this instant, and makes the entry. */
function made(
  state: State,
  ctx: CallContext,
  asked: C.EntryAsked,
  dayFor: (of: Id<"CASE">) => EntryDay,
  answered: Answered,
): Outcome<Prepared, Refused> {
  const on = judged(state, ctx, asked);
  if (!on.ok) return on;
  const { of, filing } = on.value;
  const { publication } = state.given;
  const { place } = asked;
  const team = state.given.team();
  if (team === null) return refuse("team_differs");
  if (isOfCounsel(state, place, of.project)) return refuse("counsel_matter");
  const says =
    asked.place === "filing" || asked.place === "receipt"
      ? filingSays(state, ctx, filing as Seen, answered.own, asked.place === "receipt" ? asked.reason : null)
      : saysOf(state, ctx, of, asked, answered.own);
  if (!says.ok) return says;
  const [going] = state.rows(sql`SELECT n FROM ${UNDER_WAY} WHERE case_id = ${of.case} AND stopped IS NULL LIMIT 1`);
  if (going !== undefined && !isAtOnce(place)) return refuse("placing_goes_on");

  const { edition, body, document, printed = null } = says.value;
  const { entry: number, previous } = must(nextDocketEntry(publication, of.case), "the next entry of a published case");
  const numbered = { format: DOCKET_FORMAT, team, case: of.case, entry: number, previous, date: dayFor(of.case) };
  const entry = { ...numbered, edition, body } as DocketEntry;
  const text = writeDocketEntry(entry);
  if (new TextEncoder().encode(text).length > DOCKET_ENTRY_MAX) return refuse("entry_too_long");
  const foreseen = foreseeEntry(publication, entry, ctx.caller);
  if (!foreseen.ok) {
    const { code } = foreseen;
    return refuse(code === "team_differs" || code === "case_unknown" ? code : refusedAs(place, { ...foreseen, code }));
  }
  const captured = "captured" in body ? body.captured : null;
  // The published record knows a document by the fingerprint stated alone.
  const isShown = captured !== null && (captured.carried || !isAtOnce(place));
  if (isShown && document !== undefined && isUnderOrder(state, document.document))
    return refuse("material_under_order");
  const digest = sha256(text);
  const statement = docketStatement(of.case, number, must(asSigned(digest), "a digest"));
  if (!statement.ok) throw new TypeError(`docket: no statement of an entry's ${statement.field}`);
  return accept({
    entry,
    text,
    sha256: digest,
    statement: String.fromCharCode(...statement.bytes),
    told: {
      stamps: foreseen.value.stamps,
      reaches: foreseen.value.reaches,
      final: FINAL.includes(body.kind),
      otherLimited: answered.otherLimited,
      contacts: contactsTold(state, body),
      pointsToOriginal: pointsToOriginal(body, document),
      copy: captured?.carried === true && document !== undefined ? copyTold(state, document, captured, printed) : null,
    },
    wrote: says.value.wrote ?? [],
    project: of.project,
    filing: says.value.filing ?? null,
    document: document?.document ?? null,
    named: captured?.sha256 ?? null,
    carried: fileCarried(captured),
    printed: asked.place === "filing" || printed?.is === "to_cover" ? null : printed,
    asOf: answered.asOf,
    drafted: says.value.drafted ?? null,
    answers: says.value.answers ?? null,
    refers: {
      edition,
      ...says.value.refers,
      ...(body.kind === "court_order" ? { names: documentsNamed(state, of.case, body.order) } : {}),
    },
    cause: says.value.cause ?? null,
  });
}
const asSigned = (digest: Sha256Hex) => {
  const its = sha256Hex(digest);
  return its === null ? refuse("malformed") : accept(its);
};

/** The entry asked for, on the day `dayFor` gives for its docket; the same bytes for the same state; with the same again,
 *  at once, for the transaction that takes it up. It judges the session and the ownership first. */
export async function prepare(
  state: State,
  ctx: CallContext,
  asked: C.EntryAsked,
  dayFor: (of: Id<"CASE">) => EntryDay,
): Promise<Outcome<Prepared & { readonly again: () => Outcome<Prepared, Refused> }, Refused, OffendingItems>> {
  const answered = await answeredBy(state, ctx, asked);
  if (!answered.ok) return answered;
  const again = () => made(state, ctx, asked, dayFor, answered.value);
  const first = again();
  return first.ok ? accept({ ...first.value, again }) : first;
}
/** The days an entry may bear: from the day of the docket's last entry to today, or to that one where the team's day has
 *  gone back since. */
function daysOf(state: State, of: Id<"CASE">): { readonly first: EntryDay | null; readonly last: EntryDay } {
  const today = state.given.today();
  const next = must(nextDocketEntry(state.given.publication, of), "the next entry of a published case");
  const first = entryAt(state, of, next.entry - 1)?.date ?? null;
  return { first, last: first !== null && first > today ? first : today };
}
/** The day an entry is prepared on. */
export const newestDay = (state: State) => (of: Id<"CASE">) => daysOf(state, of).last;
/** The day a signed text bears, or the one it would be prepared on where it bears none that an entry may. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function dayIn(state: State, of: Id<"CASE">, text: string): EntryDay {
  const { first, last } = daysOf(state, of);
  try {
    const { date } = JSON.parse(text);
    if (typeof date === "string" && isCalendarDate(date) && date <= last && (first === null || date >= first))
      return date;
  } catch {
    // It is no entry, and is refused as differing from what is prepared.
  }
  return last;
}

export const prepareEntryRun: Run<typeof C.prepareEntry> = async (state, ctx, asked) => {
  const prepared = await prepare(state, ctx, asked, newestDay(state));
  if (!prepared.ok) return prepared;
  const { text, sha256: digest, statement, told, wrote } = prepared.value;
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  const persons = new Map<string, C.EntryTold["persons"][number]>();
  let truncated = false;
  // Each text apart, so that no name is read across two.
  for (const one of wrote) {
    const found = await personsNamedIn(state.given.inquiries, ctx, one, []);
    for (const person of found.persons) persons.set(person.person, person);
    truncated ||= found.truncated;
  }
  const forms = asked.place === "court_order" ? otherForms(state, asked.case as Id<"CASE">, asked) : [];
  const named = { persons: [...persons.values()], truncated };
  return accept({ text, sha256: digest, statement, told: { ...told, ...named, otherForms: forms } });
};
