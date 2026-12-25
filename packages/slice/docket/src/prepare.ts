// An entry prepared: the one text an owner's request gives on a day, made from what is held now and from nothing the
// owner sends beside it, so that what they sign is what was asked.
import { docketStatement } from "@civicsmith/found-signatures";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { orderedWords } from "@civicsmith/slice-case-document";
import { personsNamedIn } from "@civicsmith/slice-inquiry";
import {
  type CapturedAsSent,
  type DeletionGround,
  DOCKET_ENTRY_MAX,
  DOCKET_FORMAT,
  type DocketEntry,
  type EntryBody,
  type EntryCapture,
  type EntryFacts,
  type EntryForeseen,
  type EntryFrom,
  foreseeEntry,
  nextDocketEntry,
  type Withholding,
  writeDocketEntry,
} from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { type Case, caseOf, editionOf, entryAt, isNamed, lastEdition, signedFacts } from "./cases.ts";
import { copyCarried } from "./deleting.ts";
import { archivedCopy, documentBars, gradeOf, heldNow } from "./documents.ts";
import { barsOf, type Filing, filingSeen, isPlaceable, type Stated, standsOf } from "./filing.ts";
import { CARRIED_AT_ONCE } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { type Answers, answeredOn, owedNow } from "./owed.ts";
import type { RunOf } from "./runs.ts";
import { standingGiven } from "./standing.ts";
import { type DocketState, isSession, ownerRefused } from "./state.ts";
import { UNDER_WAY } from "./tables.ts";
import { fromUtf8, isDay, utf8 } from "./values.ts";

type Refused = "arguments_malformed" | "not_a_session" | "not_an_owner" | C.PrepareRefused;

/** What an entry is made of, before it is given its number and its day. */
type Draft = {
  readonly edition: DocketEntry["edition"];
  readonly body: EntryBody;
  readonly filing: C.FilingId | null;
  readonly document: string | null;
  readonly answers: Answers | null;
  readonly drafted: DraftMark | null;
  /** The words the owner or a member wrote, in which persons are looked for. */
  readonly words: readonly string[];
  readonly otherLimited: boolean;
  /** What another entry that places the same thing shares with it. */
  readonly same: readonly unknown[];
};
const DRAFT = { filing: null, document: null, answers: null, drafted: null, words: [], otherLimited: false } as const;

export type Prepared = Draft & {
  readonly one: Case;
  readonly entry: DocketEntry;
  readonly text: string;
  readonly sha256: Sha256Hex;
  readonly foreseen: EntryForeseen;
};

/** What each kind of entry can never be taken back from: every kind but a listing. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
const FINAL: ReadonlySet<C.EntryAsked["place"]> = new Set([
  ...(["withdrawal", "court_order", "deletion"] as const),
  ...(["standing_granted", "standing_withdrawn", "take_back"] as const),
]);
/** What goes on whatever its project has become, since each says or shows less, or is required. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
const GOES_ON: ReadonlySet<C.EntryAsked["place"]> = new Set(["withdrawal", "court_order", "deletion", "take_back"]);
/** What never waits for another entry whose file is still being carried. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const isAtOnce = (place: C.EntryAsked["place"]): place is "withdrawal" | "court_order" | "deletion" =>
  place === "withdrawal" || place === "court_order" || place === "deletion";

const listed = { shelf: "listed" } as const;

/** What an entry states of a document's copy, `null` for one the call may not see or that holds no bytes. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
function captureOf<Carried extends boolean>(
  state: DocketState,
  ctx: CallContext,
  document: string,
  origin: string | null,
  carried: Carried,
): (Omit<CapturedAsSent, "carried"> & { readonly carried: Carried }) | null {
  const held = heldNow(state, ctx, document);
  const from = origin ?? held?.address ?? null;
  if (held === null || held.capture === null || from === null) return null;
  return {
    sha256: held.capture,
    sealed: false,
    copy: null,
    origin: from,
    grade: gradeOf(held),
    archived: archivedCopy(state, ctx, held),
    carried,
  };
}

// ---- a filing ----

/** A filing an owner may place now, or why not. */
function placeable(
  state: DocketState,
  ctx: CallContext,
  id: string,
): Judged<Filing, C.FilingUnknown | C.FilingSettled> {
  const one = filingSeen(state, ctx, id);
  if (one === null) return refuse("filing_unknown");
  return isPlaceable(one, standsOf(state, one)) ? accept(one) : refuse("filing_settled");
}

function bodyOf(state: DocketState, ctx: CallContext, one: Filing, states: Stated): EntryBody | null {
  const { document } = one;
  if (states.kind === "court_order") return null;
  if (states.kind === "outcome" || states.kind === "disclosure") {
    const captured = document === null ? null : captureOf(state, ctx, document, states.origin, true);
    if (document !== null && captured === null) return null;
    const { says } = states;
    return states.kind === "disclosure"
      ? { kind: "disclosure", ...listed, says, captured }
      : { kind: "outcome", ...listed, outcome: states.outcome, on: states.on, says, captured };
  }
  if (document === null) return null;
  const { received } = states;
  if (states.kind === "reaction") {
    const captured = captureOf(state, ctx, document, states.origin, false);
    if (captured === null || captured.archived === null || states.summary === null) return null;
    const { from, summary } = states;
    const copy = { ...captured, archived: captured.archived };
    return {
      kind: "reaction",
      shelf: "reactions",
      from: from as EntryFrom,
      received,
      captured: copy,
      summary: summary.words,
    };
  }
  const captured = captureOf(state, ctx, document, states.origin, true);
  if (captured === null) return null;
  return states.kind === "statement"
    ? { kind: "statement", ...listed, from: states.from as never, received, captured }
    : { kind: "response", ...listed, from: states.from as EntryFrom, received, captured };
}
const wordsIn = (states: Stated): readonly string[] =>
  states.kind === "outcome" || states.kind === "disclosure"
    ? [states.says]
    : states.kind === "reaction" && states.summary !== null
      ? [states.summary.words]
      : [];

// canon:yz1ber — There are no confidential docket entries
// canon:3r4djs — How responses are found and placed after publication
function ofFiling(state: DocketState, ctx: CallContext, one: Filing): Judged<Draft, C.FilingBarred> {
  const { states } = one;
  const body = states === null || barsOf(state, ctx, one).length > 0 ? null : bodyOf(state, ctx, one, states);
  if (states === null || body === null) return refuse("filing_barred");
  const { edition, id: filing, document } = one;
  return accept({ ...DRAFT, edition, body, filing, document, words: wordsIn(states), same: ["filing", filing] });
}

// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
function ofReceipt(
  state: DocketState,
  one: Filing,
  given: string,
): Judged<Draft, C.FilingBarred | C.ReceiptNotFitting | C.TextMalformed> {
  const { states, edition, id: filing } = one;
  if (states === null) return refuse("filing_barred");
  if (!("namesPrivatePerson" in states)) return refuse("receipt_not_fitting");
  const isUnshown = "homeDetails" in states && states.homeDetails === "not_to_show";
  if (!states.namesPrivatePerson && !isUnshown) return refuse("receipt_not_fitting");
  const reason = state.words(given, "reason");
  if (reason === null) return refuse("text_malformed");
  const { from, received } = states;
  const body: EntryBody = { kind: "receipt", ...listed, from: from as EntryFrom, received, reason };
  return accept({ ...DRAFT, edition, body, filing, words: [reason], same: ["filing", filing] });
}

// ---- what an owner asks of a case ----

/** What a newer edition says changed, as an entry quotes it now: in place of each sentence an order withholds, the
 *  format's own words for that order. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function whatChanged(state: DocketState, one: Case, newer: number): readonly string[] {
  const document = signedFacts(state, { case: one.id, edition: newer });
  const withheld = editionOf(state, one.id, newer)?.standing.withheld ?? [];
  if (document === null) return [];
  const covers = ({ at, part }: Withholding, path: string): boolean =>
    at === null
      ? part.part === "edition" || (part.part === "file" && !part.path.includes("/"))
      : at === path || path.startsWith(`${at}.`) || path.startsWith(`${at}[`);
  return document.statements.what_changed.map(({ text }, i) => {
    const by = withheld.find((each) => covers(each, `statements.what_changed[${i}].text`))?.by;
    return by === undefined ? text : orderedWords(by, document.format);
  });
}

type Of<Place extends C.EntryAsked["place"]> = Extract<C.EntryAsked, { readonly place: Place }>;

function ofNewEdition(state: DocketState, one: Case, newer: number): Judged<Draft, "edition_unknown" | C.NothingOwed> {
  if (!Number.isSafeInteger(newer) || newer < 2 || newer > one.newest) return refuse("edition_unknown");
  const isQuoted = answeredOn(state, one.id).some((each) => "newer" in each && each.newer === newer);
  const said = whatChanged(state, one, newer);
  if (isQuoted || said.length === 0) return refuse("nothing_owed");
  const body: EntryBody = { kind: "new_edition", ...listed, newer, whatChanged: said };
  return accept({ ...DRAFT, edition: newer - 1, body, answers: { newer }, same: ["new_edition", one.id, newer] });
}

async function ofDisclosure(
  state: DocketState,
  ctx: CallContext,
  one: Case,
  asked: Of<"disclosure">,
): Answer<Draft, C.TextMalformed | C.NothingOwed | C.DocumentUnknown | C.DocumentBarred | "edition_unknown"> {
  const { edition, document, answers: given } = asked;
  if (editionOf(state, one.id, edition) === null) return refuse("edition_unknown");
  const says = state.words(asked.says, "says");
  const origin = document === null || document.origin === null ? null : state.words(document.origin, "origin");
  if (says === null || (document !== null && document.origin !== null && origin === null))
    return refuse("text_malformed");
  let captured: EntryCapture | null = null;
  if (document !== null) {
    if ((heldNow(state, ctx, document.document)?.capture ?? null) === null) return refuse("document_unknown");
    if (documentBars(state, ctx, document.document, false).length > 0) return refuse("document_barred");
    captured = captureOf(state, ctx, document.document, origin, true);
    if (captured === null) return refuse("text_malformed");
  }
  const answers = given === null ? null : { edition, ...given };
  const owed = answers === null ? null : await owedNow(state, ctx, one, answers);
  if (answers !== null && owed === null) return refuse("nothing_owed");
  return accept({
    ...DRAFT,
    edition,
    body: { kind: "disclosure", ...listed, says, captured },
    document: document?.document ?? null,
    answers,
    drafted: asked.drafted,
    words: [says],
    // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
    otherLimited: owed?.owes === "contradiction" && (owed.otherLimited || owed.candidate === null),
    same: ["disclosure", one.id, answers === null ? says : answers],
  });
}

/** The edition an earlier entry of the docket concerns. */
const editionOfEntry = (state: DocketState, one: Case, entry: number): number | null => {
  const says = entryAt(state, one.id, entry)?.says;
  if (says === undefined) return null;
  // What an entry an order withholds concerns is not told, and the newest edition stands in for it.
  if (!("entry" in says)) return one.newest;
  const { edition } = says.entry;
  return typeof edition === "number" ? edition : edition.through;
};

type OrderRefused =
  C.TextMalformed | C.DocumentUnknown | C.DocumentBarred | C.CopyWouldWait | C.FilingUnknown | C.FilingSettled;
/** A court order's entry. Nothing of its document holds it back: a copy that can't be public at once is left out. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
function ofOrder(
  state: DocketState,
  ctx: CallContext,
  one: Case,
  edition: DocketEntry["edition"],
  asked: C.OrderAsked,
): Judged<Draft, OrderRefused> {
  const held = heldNow(state, ctx, asked.document);
  if (held === null || held.capture === null) return refuse("document_unknown");
  const says = state.words(asked.says, "says");
  const origin = asked.origin === null ? null : state.words(asked.origin, "origin");
  if (says === null || (asked.origin !== null && origin === null)) return refuse("text_malformed");
  // The address a limited document was captured at is not for the public.
  if (origin === null && (held.address === null || held.limitedTo !== null)) return refuse("text_malformed");
  if (asked.carries) {
    if (documentBars(state, ctx, asked.document, false).length > 0) return refuse("document_barred");
    if ((held.bytes ?? 0) > CARRIED_AT_ONCE) return refuse("copy_would_wait");
  }
  let filing: C.FilingId | null = null;
  if (asked.filing !== null) {
    const found = placeable(state, ctx, asked.filing);
    if (!found.ok) return found;
    if (found.value.kind !== "court_order" || found.value.case !== one.id) return refuse("filing_unknown");
    filing = found.value.id;
  }
  const captured = captureOf(state, ctx, asked.document, origin, asked.carries);
  if (captured === null) return refuse("text_malformed");
  // What a sealed copy came to beyond its fingerprint is told no more than the owner says, and an order that goes without
  // its copy doesn't point to an archived one.
  const copy = held.limitedTo === null && asked.carries ? captured : { ...captured, archived: null };
  return accept({
    ...DRAFT,
    edition,
    body: { kind: "court_order", ...listed, captured: copy, order: asked.order as never, says },
    filing,
    document: asked.document,
    drafted: asked.drafted,
    words: [says],
    same: filing === null ? ["court_order", one.id, asked.document] : ["filing", filing],
  });
}

type DeletionRefused =
  C.TextMalformed | C.NothingCarried | C.AlreadyDeleted | "edition_unknown" | "entry_unknown" | "entry_stale";
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function ofDeletion(state: DocketState, one: Case, asked: C.DeletionAsked): Judged<Draft, DeletionRefused> {
  const { what } = asked;
  const ground = asked.ground as DeletionGround;
  const reason = state.words(asked.reason, "reason");
  const same = ["deletion", one.id, what];
  if ("material" in what) {
    // What the edition states and carries is the public docket's to judge, as the entry is foreseen.
    const { material, from: edition } = what;
    const refused = editionsRefused(state, one, edition);
    if (refused !== null) return refuse(refused);
    if (reason === null) return refuse("text_malformed");
    const body: EntryBody = {
      kind: "document_deletion",
      ...listed,
      material: material as string as Sha256Hex,
      ground,
      reason,
    };
    return accept({ ...DRAFT, edition, body, words: [reason], same });
  }
  let edition: number;
  if ("copyOf" in what) {
    const entry = entryAt(state, one.id, what.copyOf);
    if (entry === null) return refuse("entry_unknown");
    if (entry.copyDeleted !== null) return refuse("already_deleted");
    if (copyCarried(state, one.id, what.copyOf) === null) return refuse("nothing_carried");
    edition = editionOfEntry(state, one, what.copyOf) ?? one.newest;
  } else {
    const found = editionOf(state, one.id, what.edition);
    if (found === null) return refuse("edition_unknown");
    if (found.standing.deletedBy !== null) return refuse("already_deleted");
    edition = what.edition;
  }
  if (reason === null) return refuse("text_malformed");
  const body: EntryBody =
    "copyOf" in what
      ? { kind: "copy_deletion", ...listed, entry: what.copyOf, ground, reason }
      : { kind: "deletion", ...listed, ground: ground as Extract<DeletionGround, { is: "court_order" }>, reason };
  return accept({ ...DRAFT, edition, body, words: [reason], same });
}

/** Why an act may not name editions as it does, or `null`. */
function editionsRefused(
  state: DocketState,
  one: Case,
  editions: C.EditionsNamed,
): "edition_unknown" | "entry_stale" | null {
  const last = lastEdition(state, one);
  if (isNamed(last, editions)) return null;
  return typeof editions === "number" || editions.through > last ? "edition_unknown" : "entry_stale";
}

/** What an owner asks, as the entry's own part, or why it cannot be. */
async function drafted(state: DocketState, ctx: CallContext, one: Case, asked: C.EntryAsked): Answer<Draft, Refused> {
  switch (asked.place) {
    case "filing":
    case "receipt": {
      const found = placeable(state, ctx, asked.filing);
      if (!found.ok) return found;
      return asked.place === "filing" ? ofFiling(state, ctx, found.value) : ofReceipt(state, found.value, asked.reason);
    }
    case "new_edition":
      return ofNewEdition(state, one, asked.newer);
    case "disclosure":
      return ofDisclosure(state, ctx, one, asked);
    case "standing_granted": {
      if (editionOf(state, one.id, asked.edition) === null) return refuse("edition_unknown");
      const [holder, reason] = [state.words(asked.holder, "name"), state.words(asked.reason, "reason")];
      if (holder === null || reason === null) return refuse("text_malformed");
      const body: EntryBody = { kind: "standing_granted", ...listed, holder, reason };
      const same = ["standing_granted", one.id, holder];
      return accept({ ...DRAFT, edition: asked.edition, body, words: [reason], same });
    }
    case "standing_withdrawn": {
      const grant = standingGiven(state, one.id).find((each) => each.grant === asked.grant);
      if (grant === undefined) return refuse("entry_unknown");
      if (grant.ended !== null) return refuse("entry_final");
      const reason = state.words(asked.reason, "reason");
      if (reason === null) return refuse("text_malformed");
      const body: EntryBody = { kind: "standing_withdrawn", ...listed, grant: asked.grant, reason };
      const edition = editionOfEntry(state, one, asked.grant) ?? one.newest;
      return accept({ ...DRAFT, edition, body, words: [reason], same: ["standing_withdrawn", one.id, asked.grant] });
    }
    case "take_back": {
      const edition = editionOfEntry(state, one, asked.entry);
      if (edition === null) return refuse("entry_unknown");
      const reason = state.words(asked.reason, "reason");
      if (reason === null) return refuse("text_malformed");
      const body: EntryBody = { kind: "take_back", ...listed, entry: asked.entry, reason };
      return accept({ ...DRAFT, edition, body, words: [reason], same: ["take_back", one.id, asked.entry] });
    }
    case "deletion":
      return ofDeletion(state, one, asked);
    case "withdrawal":
    case "court_order": {
      const { editions } = asked;
      const refused = editionsRefused(state, one, editions);
      if (refused !== null) return refuse(refused);
      if (asked.place === "court_order") return ofOrder(state, ctx, one, editions, asked);
      const reason = state.words(asked.reason, "reason");
      if (reason === null) return refuse("text_malformed");
      const body: EntryBody = { kind: "withdrawal", ...listed, reason };
      return accept({ ...DRAFT, edition: editions, body, words: [reason], same: ["withdrawal", one.id] });
    }
  }
}

/** The case something is asked of, by the case named or the filing's own. */
function caseAsked(
  state: DocketState,
  ctx: CallContext,
  asked: C.EntryAsked,
): Judged<Case, "case_unknown" | "filing_unknown"> {
  if (!("filing" in asked) || asked.place === "court_order") {
    const one = caseOf(state, asked.case);
    return one === null ? refuse("case_unknown") : accept(one);
  }
  const filing = filingSeen(state, ctx, asked.filing);
  const one = filing === null ? null : caseOf(state, filing.case);
  return one === null ? refuse("filing_unknown") : accept(one);
}

/** What the public docket is told of an entry that its text doesn't say: the document whose copy it states. A receipt
 *  has a document, and states no copy of it. */
export const factsOf = ({ body }: DocketEntry, document: string | null): EntryFacts => ({
  brings: "captured" in body && body.captured !== null ? (document as Id<string> | null) : null,
});

/** Whether another placing on the case is still carrying its file. */
export const isCarrying = (state: DocketState, of: string): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${UNDER_WAY} WHERE case_id = ${of} AND stopped_at IS NULL LIMIT 1`) !== null;

/** The entry an owner's request gives on a day, or why there is none. It writes nothing, and the same asked again on the
 *  same day gives the same text while nothing else is placed. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export async function prepare(
  state: DocketState,
  ctx: CallContext,
  asked: C.EntryAsked,
  date: string,
): Answer<Prepared, Refused> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const found = caseAsked(state, ctx, asked);
  if (!found.ok) return found;
  const one = found.value;
  const refused = ownerRefused(state, ctx, one.project);
  if (refused !== null) return refuse(refused);
  const { place } = asked;
  if (!GOES_ON.has(place) && state.given.counselMatter(one.project)) return refuse("counsel_matter");
  if (!isAtOnce(place) && isCarrying(state, one.id)) return refuse("placing_goes_on");
  const draft = await drafted(state, ctx, one, asked);
  if (!draft.ok) return draft;
  const team = state.given.team();
  const next = nextDocketEntry(state.given.docket, one.id);
  if (team === null) return refuse("team_differs");
  if (!next.ok) return refuse(next.code);
  if (!isDay(date)) throw new TypeError("docket: the day it is where the team is was not given as one");
  const { entry: number, previous } = next.value;
  const { edition, body } = draft.value;
  const stated = { format: DOCKET_FORMAT, team, case: one.id, entry: number, previous, date, edition, body };
  const entry = stated as DocketEntry;
  const foreseen = foreseeEntry(state.given.docket, entry, ctx.caller, factsOf(entry, draft.value.document));
  if (!foreseen.ok) {
    const { code } = foreseen;
    if (code === "entry_malformed")
      return refuse(utf8(writeDocketEntry(entry)).length > DOCKET_ENTRY_MAX ? "entry_too_long" : "arguments_malformed");
    if (code === "signer_not_owner") return refuse("not_an_owner");
    return refuse(code === "order_unmatched" && place === "deletion" ? "order_not_fitting" : code);
  }
  const text = writeDocketEntry(entry);
  return accept({ ...draft.value, one, entry, text, sha256: sha256(text), foreseen: foreseen.value });
}

/** The statement an owner signs over an entry's text. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
function statementOf({ entry, sha256: digest }: Prepared): string {
  const made = docketStatement(entry.case, entry.entry, digest as string as Parameters<typeof docketStatement>[2]);
  if (!made.ok) throw new TypeError("docket: an entry prepared has no statement to sign");
  return fromUtf8(made.bytes);
}

export const prepareRun: RunOf<typeof C.prepareEntry> = async (state, ctx, asked) => {
  const prepared = await prepare(state, ctx, asked, state.given.today());
  if (!prepared.ok) return prepared;
  const { text, sha256: digest, words, foreseen, otherLimited } = prepared.value;
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  const named =
    words.length === 0
      ? { persons: [], truncated: false }
      : await personsNamedIn(state.given.inquiries, ctx, words.join("\n"), []);
  const told: C.EntryTold = {
    stamps: foreseen.stamps,
    reaches: foreseen.reaches,
    entries: foreseen.entries,
    otherForms: foreseen.otherForms,
    final: FINAL.has(asked.place),
    otherLimited,
    ...named,
  };
  return accept({ text, sha256: digest, statement: statementOf(prepared.value), told });
};
