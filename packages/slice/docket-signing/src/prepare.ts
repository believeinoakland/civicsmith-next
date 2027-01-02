// An entry prepared: what an owner asks to sign, as the text that would be public. It is made in three steps, by which
// `prepare_entry` and the acts that place an entry come to the same text. What has to be waited for is gathered first
// (`gather`); then the entry is composed (`compose`), which waits for nothing, asks everything afresh and can be asked
// again in the turn that places it; and last the owner is told what it does (`tell`).

import { contactFinder, contactsInName, detailFinder } from "@civicsmith/found-jurisdictions";
import { accusingUnlessGiven } from "@civicsmith/found-rule-questions";
import { docketStatement } from "@civicsmith/found-signatures";
import { type InboxId, messagesNaming } from "@civicsmith/intake-inbox";
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, parseId, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type RefusalFact } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Actor, sql } from "@civicsmith/kernel-store";
import {
  arrivalsToName,
  DOCKET_PACKAGE,
  DOCKET_TEXT_MAX,
  type FilingNow,
  filingFor,
  type MayPublish,
  mayPublish,
  type PlacingBar,
  receiptFits,
  type ToPublish,
  type WeighedToPublish,
  weigh,
} from "@civicsmith/slice-docket";
import type { HomeDetailsPrinted } from "@civicsmith/slice-docket-documents";
import { personsNamedIn } from "@civicsmith/slice-inquiry";
import {
  type CapturedAsSent,
  type CaseUnknown,
  DOCKET_ENTRY_MAX,
  DOCKET_FORMAT,
  type DocketEntry,
  docketEntryAt,
  type EntryBody,
  type EntryCapture,
  type EntryDay,
  type EntryFrom,
  type EntryRef,
  type EntryRefusal,
  entriesLacking,
  FILED_AS_CONTESTING,
  foreseeEntry,
  nextDocketEntry,
  type OriginalAt,
  type PublishedEntry,
  putBackAt,
  type RefusalDetail,
  readDocketEntry,
  type TeamDiffers,
  WITHDRAWN_RESPONSE,
  writeDocketEntry,
} from "@civicsmith/slice-public-docket";
import { CASE_KIND, editionAsSigned, editionsOf, publishedEdition } from "@civicsmith/slice-publication";
import { addressKept, isCalledOpenly, isWebAddress } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { entriesOf } from "./entries.ts";
import { pointsToOriginal } from "./originals.ts";
import { type Answered, answersOwed, editionsUnquoted } from "./owed.ts";
import { fromUtf8, utf8 } from "./platform.ts";
import { isSession, owns, type State } from "./state.ts";
import { PLACED, UNDER_WAY } from "./tables.ts";
import { CARRIES, type MayBe, NONE, namedByRows, Unsure } from "./unsure.ts";
import { accept, digestOf, fact, fieldFact, lengthOf, must, refuse, refuseWith, shows, type Told } from "./values.ts";

/** Why an entry isn't prepared, or, of one signed already, isn't placed. */
export type Refusal = Told<C.PlaceRefused | NotAnOwner>;
export type Result<T> = { readonly ok: true; readonly value: T } | Refusal;
type Published = Extract<MayPublish, { readonly may: true }>;
/** What an entry says, with the edition it concerns. */
type Said = DocketEntry extends infer One ? (One extends DocketEntry ? Pick<One, "edition" | "body"> : never) : never;

/** What concerns one edition alone. */
type OfOneEdition = Exclude<EntryBody, { kind: "withdrawal" | "document_deletion" }>;

/** What each thing an owner signs is held to:
 *  - `waits`: it is a listing, and so waits for whatever else is being placed on that docket, but for what never waits
 *    (rule: what never waits);
 *  - `isMore`: it shows more in public than there was, so that a counsel matter has none;
 *  - `final`: nothing takes it back. */
export const HELD_TO: Readonly<
  Record<C.EntryAsked["place"], { readonly waits: boolean; readonly isMore: boolean; readonly final: boolean }>
> = {
  filing: { waits: true, isMore: true, final: false },
  receipt: { waits: true, isMore: true, final: false },
  response_withdrawn: { waits: true, isMore: true, final: false },
  new_edition: { waits: true, isMore: true, final: false },
  disclosure: { waits: true, isMore: true, final: false },
  standing_granted: { waits: true, isMore: true, final: true },
  standing_withdrawn: { waits: true, isMore: true, final: true },
  take_back: { waits: true, isMore: false, final: true },
  withdrawal: { waits: false, isMore: false, final: true },
  deletion: { waits: false, isMore: false, final: true },
};

// ---- whose case it is ----

/** The case an act is on, with its project, and the filing where it places one. */
type Subject = {
  readonly case: Id<"CASE">;
  readonly project: Id<string>;
  readonly filing: FilingNow | null;
};
function subjectOf(state: State, ctx: CallContext, asked: C.EntryAsked): Result<Subject> {
  if (asked.place === "filing" || asked.place === "receipt" || asked.place === "response_withdrawn") {
    const filing = filingFor(state.given.docket, ctx, asked.filing);
    if (!filing.ok) return refuse(filing.code);
    return accept({ case: filing.value.case, project: filing.value.project, filing: filing.value });
  }
  const id = parseId(CASE_KIND, asked.case);
  const newest = id.ok ? editionsOf(state.given.publication, id.value).at(-1) : undefined;
  if (!id.ok || newest === undefined) return refuse("case_unknown");
  const edition = { case: id.value, edition: newest.edition };
  const { project } = must(publishedEdition(state.given.publication, edition), "an edition listed");
  return accept({ case: id.value, project, filing: null });
}
/** Whose case an act is on, where the signer is an owner of its project, or why they may not act on it. */
export function ownCase(state: State, ctx: CallContext, signer: Actor, asked: C.EntryAsked): Result<Subject> {
  const subject = subjectOf(state, ctx, asked);
  if (!subject.ok || owns(state, signer, subject.value.project)) return subject;
  return refuse("not_an_owner", { items: [subject.value.project] });
}

// ---- what has to be waited for ----

/** What an entry brings: what is to be published, weighed. */
type Weighed = { readonly what: ToPublish; readonly weighed: WeighedToPublish };
/** An entry asked for, with all that had to be waited for. It is good in the call that gathered it. */
export type Gathered = {
  readonly asked: C.EntryAsked;
  readonly brings: Weighed | null;
  readonly answers: Answered | null;
};

/** What of the docket's, or of the team's own record, an entry would show. */
function toPublish(asked: C.EntryAsked, signer: Actor): ToPublish | null {
  switch (asked.place) {
    case "filing":
      return { filing: asked.filing, as: "whole" };
    case "receipt":
      return { filing: asked.filing, as: "receipt" };
    case "response_withdrawn":
      return { filing: asked.filing, as: "withdrawn" };
    case "disclosure":
      return asked.document === null ? null : { ...asked.document, case: asked.case, by: signer };
    default:
      return null;
  }
}
/** Gathers what an entry needs that may be waited for, for the call of whoever is to sign it. What the call may not see,
 *  and whose case it is, is judged before anything is waited for. Of one signed already nothing is asked again of what
 *  it answers, which was kept as it was signed. */
export async function gather(
  state: State,
  ctx: CallContext,
  signer: Actor,
  asked: C.EntryAsked,
  signed = false,
): Promise<Result<Gathered>> {
  const subject = ownCase(state, ctx, signer, asked);
  if (!subject.ok) return subject;
  let answers: Answered | null = null;
  if (!signed && asked.place === "disclosure" && asked.answers !== null) {
    const edition = { case: subject.value.case, edition: asked.edition };
    answers = await answersOwed(state, ctx, edition, asked.answers);
    if (answers === null) return refuseWith("nothing_owed", [fact("edition", asked.edition)]);
  }
  const what = toPublish(asked, signer);
  if (what === null) return accept({ asked, brings: null, answers });
  // Last, so that nothing else is waited for between this and the entry's being composed.
  const weighed = await weigh(state.given.docket, ctx, what);
  if (!weighed.ok) return refuse(weighed.code);
  return accept({ asked, brings: { what, weighed: weighed.value }, answers });
}

/** Whether an entry of a docket was public and a copy put back lacks it. */
function isLacking(state: State, of: Id<"CASE">, entry: number): boolean {
  const { publicDocket } = state.given;
  if (docketEntryAt(publicDocket, of, entry).ok || putBackAt(publicDocket) === null) return false;
  return entriesLacking(publicDocket, of).runs.some(({ first, last }) => first <= entry && entry <= last);
}

// ---- the entry composed ----

/** An entry as it would be public now. `brings` is the document whose copy it states, as `EntryFacts` has it, and
 *  `carries` the file that goes with it; `printed` is what is said of anyone's home in that, for a document of the
 *  team's own; and `unread` what of it no machine could look through. */
export type Composed = {
  readonly asked: C.EntryAsked;
  readonly project: Id<string>;
  readonly filing: FilingNow | null;
  readonly entry: DocketEntry;
  readonly text: string;
  readonly sha256: Sha256Hex;
  readonly brings: Id<string> | null;
  readonly carries: Published["file"];
  readonly unread: Published["unread"];
  readonly printed: HomeDetailsPrinted | null;
  readonly answers: Answered | null;
  readonly told: Pick<
    C.EntryTold,
    "stamps" | "otherForms" | "final" | "otherLimited" | "senderUntold" | "withdrawnOnce"
  >;
};
/** What was weighed is no more as it was: it is gathered again. */
export type GatherAgain = { readonly ok: false; readonly code: "gather_again" };
export const isToGatherAgain = (one: { readonly ok: boolean; readonly code?: string }): one is GatherAgain =>
  !one.ok && one.code === "gather_again";

/** An entry a refusal names, with its case where that is another's than the act's. */
const entryFacts = (named: EntryRef, of: Id<"CASE">): readonly RefusalFact[] => [
  ...(named.case === of ? [] : [fact("case", named.case)]),
  fact("entry", named.entry),
];

/** A bar of the docket's, by its code. */
const barFact = (bar: PlacingBar): RefusalFact => ({ name: "bar", code: bar, owner: DOCKET_PACKAGE.name });
/** What an entry brings, as the docket lets it go now, or why it may not. */
function published(
  state: State,
  ctx: CallContext,
  of: Id<"CASE">,
  { what, weighed }: Weighed,
): Result<Published> | GatherAgain {
  const may = mayPublish(state.given.docket, ctx, weighed);
  if (may.may) return accept(may);
  const facts: RefusalFact[] = [];
  let code: "material_unlawful" | "filing_barred" | "document_barred" =
    "filing" in what ? "filing_barred" : "document_barred";
  for (const one of may.why) {
    if ("weighAgain" in one) return { ok: false, code: "gather_again" };
    if ("bar" in one) facts.push(barFact(one.bar));
    else {
      code = "material_unlawful";
      facts.push(...entryFacts(one.unlawful, of));
    }
  }
  facts.push(...(may.contacts ?? []).map((words) => fact("contact", words)));
  return refuseWith(code, facts, [("filing" in what ? what.filing : what.document) as Id<string>]);
}

/** A character that no text is kept with, but for a tab and the ends of a line. */
const CONTROL = /[^\P{Cc}\t\n\r]/u;
/** Text the owner gives: kept as it is, and refused where it is blank, too long or holds what can't be kept. */
export function given(field: string, value: string, most: number, isLine = false): Result<string> {
  const size = lengthOf(value);
  if (size > most) return refuseWith("text_malformed", [fieldFact(field), fact("size", size), fact("bound", most)]);
  if (!shows(value) || CONTROL.test(value) || (isLine && /[\n\r\u2028\u2029]/u.test(value)))
    return refuseWith("text_malformed", [fieldFact(field)]);
  return accept(value);
}
/** Where an owner says that anybody can get their document, as the docket takes it (`HomeDetailsPrinted`). */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
function placeGiven(printed: HomeDetailsPrinted | null): Result<true> {
  if (printed?.is !== "public") return accept(true);
  const { where } = printed;
  if ("address" in where)
    return isWebAddress(where.address) ? accept(true) : refuseWith("text_malformed", [fieldFact("public_at")]);
  const office = given("public_at", where.office, DOCKET_TEXT_MAX.origin, true);
  return office.ok ? accept(true) : office;
}
/** Why something is done, which is public for good. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const reasonGiven = (value: string): Result<string> =>
  beginsWithAddress(value)
    ? refuseWith("text_malformed", [fieldFact("reason")])
    : given("reason", value, DOCKET_TEXT_MAX.reason);

/** An entry of a case's docket that another names, or that there is none of that number. */
function entryNamed(state: State, of: Id<"CASE">, entry: number): Result<PublishedEntry> {
  const found = docketEntryAt(state.given.publicDocket, of, entry);
  return found.ok ? found : refuseWith(found.code, [fact("entry", entry)]);
}
/** The one edition an entry concerns, or the last of those it does. */
const editionOf = ({ says }: PublishedEntry): number =>
  typeof says.entry.edition === "number" ? says.entry.edition : says.entry.edition.through;

/** Whether a filing may be placed as it stands: it is for an owner to place, or its last entry was taken back, or it is
 *  the placing given that goes on. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const isToPlace = ({ stands }: FilingNow, own: C.PlacingId | null): boolean =>
  stands.is === "to_place" ||
  (stands.is === "placing" && stands.placing === own) ||
  ("takenBackBy" in stands && stands.takenBackBy !== null);

/** What an entry says where the filing contests its edition, in the format's own words; nothing where it doesn't. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
const contesting = ({ contests }: { readonly contests: boolean }) => (contests ? { filedAs: FILED_AS_CONTESTING } : {});
/** What a filing's entry says, whole, by its kind. The public shelf is its kind's. */
// canon:cn9keg — The docket has three shelves
// canon:3r4djs — How responses are found and placed after publication
function filingWhole(filing: FilingNow, captured: EntryCapture | null): OfOneEdition {
  const { states } = filing;
  if (states === null) throw new TypeError("docket-signing: a filing that states nothing may be published whole");
  const copy = (): EntryCapture => {
    if (captured === null) throw new TypeError(`docket-signing: a ${states.kind} may be published with no document`);
    return captured;
  };
  switch (states.kind) {
    case "response": {
      const { from, received } = states;
      const captured = copy() as CapturedAsSent;
      return { kind: "response", shelf: "listed", from, received, captured, ...contesting(states) };
    }
    case "statement": {
      const { from, received } = states;
      const carried = copy() as Extract<EntryBody, { kind: "statement" }>["captured"];
      return { kind: "statement", shelf: "listed", from, received, captured: carried, ...contesting(states) };
    }
    case "reaction": {
      const { from, received, summary } = states;
      if (summary === null) throw new TypeError("docket-signing: a reaction may be published with no summary");
      const linked = copy() as Extract<EntryBody, { kind: "reaction" }>["captured"];
      return { kind: "reaction", shelf: "reactions", from, received, captured: linked, summary: summary.words };
    }
    case "outcome": {
      const { outcome, on, says } = states;
      return { kind: "outcome", shelf: "listed", outcome, on, says, captured };
    }
    case "disclosure":
      return { kind: "disclosure", shelf: "listed", says: states.says, captured };
  }
}

/** What an entry states of a document that it brings, without what of its web address, or of that of its copy in a public
 *  archive, which holds the same, a street address, a telephone number or an e-mail address stands in: where neither the record nor a member
 *  has it that anybody can get it there. Where the document came from in words of somebody's own (`origin`) stays, and the
 *  owner is told (`contactsIn`). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function withAddresses(
  state: State,
  captured: EntryCapture | null,
  document: string | null,
  own: string | null,
): EntryCapture | null {
  if (captured === null || document === null) return captured;
  const { origin, archived, original } = captured;
  const { view } = state.given.jurisdiction();
  const look = detailFinder(view, "name");
  const holds = (text: string): boolean => contactsInName(view, text, look).length > 0;
  const said = original !== undefined && "address" in original ? original.address : null;
  const isOpen = origin === said || isCalledOpenly(state.given.renditions, document as Id<string>, origin);
  const kept = (address: string): string => (!isOpen && holds(address) ? addressKept(address, holds) : address);
  return { ...captured, origin: own === null ? kept(origin) : origin, archived: archived && kept(archived) };
}

/** What an entry signed says of its file, by the fields that earlier entries didn't have: one that lacks a field is judged
 *  without it, so that what was signed stays what it was. */
export type FileTold = { readonly kind: boolean; readonly bytes: boolean };
export function fileTold(text: string): FileTold {
  const read = readDocketEntry(text);
  const captured = read.ok && "captured" in read.value.body ? read.value.body.captured : null;
  const has = (field: keyof FileTold): boolean => captured !== null && field in captured;
  return { kind: has("kind"), bytes: has("bytes") };
}
/** What an entry says, with the size of the file that goes with it; of one signed before, `told` as it says it. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
function withSize(said: Said, file: Published["file"], told: FileTold | null): Said {
  const { body } = said;
  if (file === null || !("captured" in body) || body.captured === null || !body.captured.carried) return said;
  const { kind, ...rest } = body.captured;
  const captured = {
    ...rest,
    ...(kind === undefined || told?.kind === false ? {} : { kind }),
    ...(told?.bytes === false ? {} : { bytes: file.bytes }),
  };
  return { ...said, body: { ...body, captured } } as Said;
}

/** A filing as one of its three entries says it, or why there is none. */
function ofFiling(
  asked: Extract<C.EntryAsked, { readonly filing: string }>,
  filing: FilingNow,
  state: State,
  ctx: CallContext,
  brings: Weighed | null,
): Result<{ readonly said: Said; readonly shown: Published }> | GatherAgain {
  const { edition, states } = filing;
  const items = [filing.filing];
  if (brings === null) throw new TypeError("docket-signing: a filing was gathered and not weighed");
  let reason = "";
  if (asked.place === "receipt") {
    // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
    // canon:yq4kcs — Only the submitter redacts its own material
    // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
    const isFitting = states === null || receiptFits(state.given.docket, ctx, brings.weighed);
    if (isFitting === null) return refuseWith("receipt_not_fitting", [barFact("standard_not_looked_for")], items);
    if (!isFitting) return refuse("receipt_not_fitting", { items });
    const why = reasonGiven(asked.reason);
    if (!why.ok) return why;
    reason = why.value;
  }
  const shown = published(state, ctx, filing.case, brings);
  if (!shown.ok) return shown;
  if (asked.place === "filing") {
    const captured = withAddresses(state, shown.value.captured, shown.value.brings, states?.origin ?? null);
    return accept({ said: { edition, body: filingWhole(filing, captured) }, shown: shown.value });
  }
  if (asked.place === "receipt") {
    if (states === null || !("from" in states)) throw new TypeError("docket-signing: a receipt of what nobody sent");
    const { from, received } = states;
    const body = { kind: "receipt", shelf: "listed", from: from as EntryFrom, received, reason } as const;
    return accept({ said: { edition, body }, shown: shown.value });
  }
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  const { withdrawn } = shown.value;
  if (withdrawn === null) throw new TypeError("docket-signing: a response was withdrawn on no day");
  const body = { kind: "response_withdrawn", shelf: "listed", withdrawn, says: WITHDRAWN_RESPONSE } as const;
  return accept({ said: { edition, body }, shown: shown.value });
}

/** That a later edition is out, quoting its statement of what changed, where no standing entry quotes it. */
// canon:krb8v7 — A published case is revised only as a new edition
function ofNewEdition(state: State, of: Id<"CASE">, newer: number): Result<Said> {
  const signed = editionAsSigned(state.given.publication, { case: of, edition: newer });
  if (!signed.ok) return refuseWith(signed.code, [fact("edition", newer)]);
  let isQuoted = newer === 1;
  for (const { says, takenBack } of entriesOf(state, of)) {
    const { body } = says.entry;
    if (body.kind === "new_edition" && body.newer === newer && takenBack === null) isQuoted = true;
  }
  if (isQuoted) return refuseWith("nothing_owed", [fact("edition", newer)]);
  const whatChanged = signed.value.document.statements.what_changed.map(({ text }) => text);
  return accept({ edition: newer - 1, body: { kind: "new_edition", shelf: "listed", newer, whatChanged } });
}

/** What deletes one document of an edition, or the copy an entry carries, and never an edition. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function ofDeletion(state: State, of: Id<"CASE">, { what, ground, reason }: C.DeletionAsked): Result<Said> {
  if ("copyOf" in what) {
    const found = entryNamed(state, of, what.copyOf);
    if (!found.ok) return found;
    const { body } = found.value.says.entry;
    if (!("captured" in body) || body.captured?.carried !== true)
      return refuseWith("nothing_carried", [fact("entry", what.copyOf)]);
    return accept({
      edition: editionOf(found.value),
      body: { kind: "copy_deletion", shelf: "listed", entry: what.copyOf, ground, reason },
    });
  }
  const material = digestOf(what.material);
  if (material === null) return refuseWith("material_unknown", [fieldFact("material")]);
  const body = { kind: "document_deletion", shelf: "listed", material, ground, reason } as const;
  return accept({ edition: what.from, body });
}

/** The edition that the taking back of an entry which isn't held here is on, where this copy lacks it: the newest, since
 *  nothing here says which that one is on; or why it can't be taken back. */
function newestOf(state: State, of: Id<"CASE">, entry: number): number | Refusal {
  if (!isLacking(state, of, entry)) return refuseWith("entry_unknown", [fact("entry", entry)]);
  const place = namedByRows(state, of).get(entry)?.place ?? CARRIES;
  if (place !== CARRIES && HELD_TO[place].final) return refuseWith("entry_final", [fact("entry", entry)]);
  const next = nextDocketEntry(state.given.publicDocket, of);
  return next.ok ? next.value.newestEdition : refuse(next.code);
}

/** What an entry that places no filing says, and what of it is shown. */
function ofTheOwners(
  asked: Exclude<C.EntryAsked, { readonly filing: string }>,
  of: Id<"CASE">,
  state: State,
  ctx: CallContext,
  brings: Weighed | null,
): Result<{ readonly said: Said; readonly shown: Published | null }> | GatherAgain {
  const plain = (said: Result<Said>) => (said.ok ? accept({ said: said.value, shown: null }) : said);
  if (asked.place === "new_edition") return plain(ofNewEdition(state, of, asked.newer));
  if (asked.place === "disclosure") {
    const says = given("says", asked.says, DOCKET_TEXT_MAX.says);
    if (!says.ok) return says;
    const { origin } = asked.document ?? { origin: null };
    if (origin !== null) {
      const from = given("origin", origin, DOCKET_TEXT_MAX.origin);
      if (!from.ok) return from;
    }
    const placed = placeGiven(asked.document?.printed ?? null);
    if (!placed.ok) return placed;
    for (const { why } of asked.document?.looked ?? []) {
      const said = given("contact", why, DOCKET_TEXT_MAX.reason);
      if (!said.ok) return said;
    }
    const shown = brings === null ? null : published(state, ctx, of, brings);
    if (shown !== null && !shown.ok) return shown;
    const captured = withAddresses(state, shown?.value.captured ?? null, shown?.value.brings ?? null, origin);
    const body = { kind: "disclosure", shelf: "listed", says: says.value, captured } as const;
    return accept({ said: { edition: asked.edition, body }, shown: shown?.value ?? null });
  }
  const why = reasonGiven(asked.reason);
  if (!why.ok) return why;
  const reason = why.value;
  switch (asked.place) {
    // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
    case "standing_granted": {
      const holder = given("holder", asked.holder, DOCKET_TEXT_MAX.name, true);
      if (!holder.ok) return holder;
      const body = { kind: "standing_granted", shelf: "listed", holder: holder.value, reason } as const;
      return plain(accept({ edition: asked.edition, body }));
    }
    case "standing_withdrawn": {
      const { grant } = asked;
      const found = entryNamed(state, of, grant);
      if (!found.ok) return found;
      const body = { kind: "standing_withdrawn", shelf: "listed", grant, reason } as const;
      return plain(accept({ edition: editionOf(found.value), body }));
    }
    // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
    case "take_back": {
      const { entry } = asked;
      const found = docketEntryAt(state.given.publicDocket, of, entry);
      const edition = found.ok ? editionOf(found.value) : newestOf(state, of, entry);
      if (typeof edition !== "number") return edition;
      const body = { kind: "take_back", shelf: "listed", entry, reason } as const;
      return plain(accept({ edition, body }));
    }
    // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
    case "withdrawal":
      return plain(accept({ edition: asked.editions, body: { kind: "withdrawal", shelf: "listed", reason } }));
    case "deletion":
      return plain(ofDeletion(state, of, asked));
  }
}

/** The day of a docket's last entry, where one is held; an empty text, which is before every day, for none. `next` is the
 *  number the next one bears. In a copy put back the last may be one that isn't here, whose day nobody knows: the last
 *  that is counts. */
export function lastDay(state: State, of: Id<"CASE">, next: number): EntryDay {
  const last = docketEntryAt(state.given.publicDocket, of, next - 1);
  if (last.ok) return last.value.date;
  let day = "";
  for (const { date } of entriesOf(state, of)) day = date;
  return day;
}

/** What a refusal of the published record names, as facts: a case that is another's than the act's with its entry. */
function factsOf({ finding, file, by }: RefusalDetail, of: Id<"CASE">): readonly RefusalFact[] {
  return [
    ...(finding === undefined ? [] : [fact("finding", finding)]),
    ...(file === undefined ? [] : [fact("file", file)]),
    ...(by === undefined ? [] : entryFacts(by, of)),
  ];
}
/** What an entry itself names, by which it is told what a refusal that names nothing concerns. */
function namedIn({ edition, body }: DocketEntry): readonly RefusalFact[] {
  return [
    fact("edition", typeof edition === "number" ? edition : edition.through),
    ...("entry" in body ? [fact("entry", body.entry)] : []),
    ...("grant" in body ? [fact("entry", body.grant)] : []),
    ...("material" in body ? [fact("file", body.material)] : []),
  ];
}
/** The fields of an entry whose words an owner gives: a form that one of them breaks is the text's fault. */
const OWNERS_WORDS = /(?:^|\.)(says|reason|holder)$/;

/** What a refusal of the published record to take an entry says of it. */
export function entryRefused(
  refused: RefusalDetail & { readonly code: EntryRefusal | TeamDiffers | CaseUnknown },
  entry: DocketEntry,
  document: Id<string> | null,
): Refusal {
  const { code } = refused;
  if (code === "signer_not_owner") return refuse("not_an_owner");
  const told = factsOf(refused, entry.case);
  return refuseWith(code, told.length === 0 ? namedIn(entry) : told, document === null ? [] : [document]);
}

/** What of an entry's words no member says of anybody: that they broke or followed a rule, are corrupt, lied or the like,
 *  in quotation marks too, since no document's text is at hand here. The first of its texts that says so is told of. A
 *  line on where a document came from is judged as a member typed it (`typed`), and not one that is an address alone. A
 *  deletion's reason isn't judged: nothing holds up taking away what is unlawful to hold, and it may say so. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function wordsAccuse(state: State, body: EntryBody, typed: string | null): Told<C.WordsAccuse> | null {
  if (body.kind === "document_deletion" || body.kind === "copy_deletion") return null;
  for (const [where, words] of wordsIn(body)) {
    const isOwnLine = where === "origin" && words === typed && !(beginsWithAddress(words) && !/\s/u.test(words));
    if (where !== "says" && where !== "reason" && where !== "summary" && !isOwnLine) continue;
    const found = accusingUnlessGiven(words, state.given.jurisdiction(), () => []) ?? [];
    if (found.length > 0)
      return refuseWith("words_accuse", [
        fieldFact(where),
        ...[...new Set(found.map((one) => one.words))].map((one) => fact("forbidden_word", one)),
      ]);
  }
  return null;
}

/** An entry signed already: the day it bears; its placing, `null` until that is kept; and what it says of its file, for
 *  one kept, since until then it is prepared again as entries are now. */
export type AsSigned = {
  readonly day: EntryDay;
  readonly own: C.PlacingId | null;
  readonly told: FileTold | null;
};

/** Composes what was gathered into the entry it would be now, or, of one signed, on the day it bears, or refuses. It
 *  waits for nothing, and asks again everything that may have changed since. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export function compose(
  state: State,
  ctx: CallContext,
  signer: Actor,
  { asked, brings, answers }: Gathered,
  signed: AsSigned | null,
): Result<Composed> | GatherAgain {
  const subject = ownCase(state, ctx, signer, asked);
  if (!subject.ok) return subject;
  const { case: of, project, filing } = subject.value;
  const { waits, isMore, final } = HELD_TO[asked.place];
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  if (isMore && state.given.counselMatter(project)) return refuse("counsel_matter", { items: [project] });
  const team = state.given.team();
  if (team === null) return refuse("team_differs");
  const next = nextDocketEntry(state.given.publicDocket, of);
  if (!next.ok) return refuse(next.code);
  // Before whatever else is being placed there, since the filing's own entry may be that.
  if (filing !== null && !isToPlace(filing, signed?.own ?? null))
    return refuse("filing_settled", { items: [filing.filing] });
  if (waits) {
    // One whose number the docket has an entry for is public already, or never will be.
    const [going] = state.rows(
      sql`SELECT entry FROM ${UNDER_WAY} WHERE case_id = ${of} AND state = 'going_on' AND entry >= ${next.value.entry} AND placing <> ${signed?.own ?? ""}`,
    );
    if (going !== undefined) return refuseWith("placing_goes_on", [fact("entry", Number(going.entry))]);
  }

  const made =
    "filing" in asked
      ? ofFiling(asked, filing ?? must(refuse("filing_unknown"), "a filing"), state, ctx, brings)
      : ofTheOwners(asked, of, state, ctx, brings);
  if (!made.ok) return made;
  const { shown } = made.value;
  const said = withSize(made.value.said, shown?.file ?? null, signed?.told ?? null);
  const own = "filing" in asked ? (filing?.states ?? null) : asked.place === "disclosure" ? asked.document : null;
  const accusing = wordsAccuse(state, said.body, own?.origin ?? null);
  if (accusing !== null) return accusing;
  const { entry: number, previous } = next.value;
  const today = state.given.today();
  const last = lastDay(state, of, number);
  // The last entry's day may be later than today, once the team's zone has changed.
  const latest = last > today ? last : today;
  const date = signed?.day ?? latest;
  if (date < last || date > latest) return refuseWith("entry_differs", [fact("entry", number)]);
  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  const entry = { format: DOCKET_FORMAT, team, case: of, entry: number, previous, date, ...said } as DocketEntry;
  const text = writeDocketEntry(entry);
  const size = utf8(text).length;
  if (size > DOCKET_ENTRY_MAX)
    return refuseWith("entry_too_long", [fact("size", size), fact("bound", DOCKET_ENTRY_MAX)]);

  const document = shown?.brings ?? null;
  const foreseen = foreseeEntry(state.given.publicDocket, entry, signer, { brings: document });
  if (!foreseen.ok) {
    const { code, at } = foreseen;
    if (code === "entry_malformed") {
      const field = OWNERS_WORDS.exec(at ?? "")?.[1];
      if (field === undefined) throw new TypeError(`docket-signing: an entry was made that is none (${at})`);
      return refuseWith("text_malformed", [fieldFact(field)]);
    }
    return entryRefused({ ...foreseen, code }, entry, document);
  }
  return accept({
    asked,
    project,
    filing,
    entry,
    text,
    sha256: sha256(text),
    brings: document,
    carries: shown?.file ?? null,
    unread: shown?.unread ?? null,
    printed: own !== null && "printed" in own ? own.printed : null,
    answers,
    told: {
      stamps: foreseen.value.stamps,
      otherForms: foreseen.value.otherForms,
      final,
      otherLimited: answers?.otherLimited ?? false,
      senderUntold: shown?.senderUntold ?? false,
      withdrawnOnce: shown?.withdrawnOnce ?? false,
    },
  });
}

// ---- what an owner is told of it ----

/** Every text of an entry that the team wrote for it: all but what is quoted of an edition or is the format's own. */
function wordsIn(body: EntryBody): readonly (readonly [C.ContactTold["in"], string])[] {
  if (body.kind === "response_withdrawn" || body.kind === "new_edition") return [];
  return [
    ...("says" in body ? [["says", body.says] as const] : []),
    ...("reason" in body ? [["reason", body.reason] as const] : []),
    ...("summary" in body ? [["summary", body.summary] as const] : []),
    ...("holder" in body ? [["holder", body.holder] as const] : []),
    ...("from" in body ? [["name", body.from.name] as const] : []),
    ...("captured" in body && body.captured !== null ? [["origin", body.captured.origin] as const] : []),
    ...originalIn(body).map((where) => ["original", "office" in where ? where.office : where.address] as const),
  ];
}
/** Where an entry says that anybody can get the original of what it carries; none where it says nothing of that. */
const originalIn = (body: EntryBody): readonly OriginalAt[] =>
  "captured" in body && body.captured !== null && "original" in body.captured && body.captured.original !== undefined
    ? [body.captured.original]
    : [];
/** Where an entry's words read as a telephone number, a street address or an e-mail address, but one that the jurisdiction
 *  names as an office's. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function contactsIn(state: State, body: EntryBody): C.EntryTold["contacts"] {
  const { view } = state.given.jurisdiction();
  const [find, ofNames] = [detailFinder(view), detailFinder(view, "name")];
  const found = wordsIn(body).flatMap(([where, words]) => {
    // Where a document came from, or can be got, may be an address whose words no blanks part.
    const isAddress = where === "origin" || where === "original";
    const look = (text: string) =>
      (isAddress ? ofNames : find)(text).map(({ is, from, to }) => ({ is, in: where, words: text.slice(from, to) }));
    return isAddress ? contactsInName(view, words, look) : look(words);
  });
  return { found, readsStreets: contactFinder(view).readsStreets };
}
/** The persons whom the team's own words in an entry may name, whoever of the team wrote them. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
async function personsIn(state: State, ctx: CallContext, body: EntryBody) {
  const words = wordsIn(body).map(([, one]) => one);
  if (words.length === 0) return { persons: [], truncated: false };
  return personsNamedIn(state.given.inquiries, ctx, words.join("\n"), []);
}
/** What is told of the copy an entry carries. */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
function copyTold({ carries, entry, printed, brings, unread }: Composed): C.CarriedCopyTold | null {
  if (carries === null) return null;
  const copy = "captured" in entry.body ? (entry.body.captured?.copy ?? null) : null;
  const isOwnFile = copy === null || (copy.as === "cleaned_copy" && copy.nothingToClean);
  const { signedIn, supplied, publicBy } = carries;
  const holds = brings === null || copy?.as !== "cleaned_copy" ? null : { document: brings, copy: copy.copy };
  return { signedIn, supplied, cleaned: isOwnFile ? null : copy.as, holds, publicBy, printed, unread };
}
/** Whether an entry may lead to the original of a copy it carries, and isn't meant to: the very address at which a member
 *  said that anybody can get that, it gives on purpose, and any other may be a link that wasn't open to anybody. A
 *  response goes as it was sent, and a reaction carries nothing; a statement is a copy of the team's own only where it
 *  was, or may have been, fetched signed in. */
function pointsBack(state: State, ctx: CallContext, { brings, carries, entry: { body } }: Composed): boolean {
  if (brings === null || carries === null || !("captured" in body) || body.captured === null) return false;
  const { origin } = body.captured;
  if (originalIn(body).some((where) => "address" in where && where.address === origin)) return false;
  if (body.kind === "response" || (body.kind === "statement" && !carries.signedIn)) return false;
  return pointsToOriginal(state, ctx, brings, body.captured);
}

/** By which entries what an entry lists, or the edition it quotes, may be listed already. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function listedAlready(state: State, ctx: CallContext, { filing, entry }: Composed): Promise<MayBe> {
  const unsure = await Unsure.seenBy(state, ctx, entry.case);
  if (unsure === null) return NONE;
  if (filing !== null) return unsure.listing(ctx, filing.filing);
  const { body } = entry;
  if (body.kind !== "new_edition") return NONE;
  return editionsUnquoted(state, entry.case, unsure).find((one) => one.newer === body.newer) ?? NONE;
}

/** The last entry held here that listed a filing and was taken back, where it says otherwise than this one whether the
 *  filing contests its edition. A filing stated anew since its entry was taken back tells no more that it had one, so who
 *  signed what is asked first. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function listedBefore(state: State, { asked, filing, entry }: Composed): C.EntryTold["before"] {
  if (asked.place !== "filing" || filing === null) return null;
  const { publicDocket } = state.given;
  const listed = state
    .rows(
      sql`SELECT entry FROM ${PLACED} WHERE case_id = ${entry.case} AND place = 'filing' AND filing = ${filing.filing}`,
    )
    .map((row) => Number(row.entry));
  if (filing.stands.is === "placed") listed.push(filing.stands.entry);
  const isContesting = ({ body }: DocketEntry): boolean => "filedAs" in body && body.filedAs !== undefined;
  for (const number of listed.sort((a, b) => b - a)) {
    const held = docketEntryAt(publicDocket, entry.case, number);
    if (!held.ok || held.value.takenBack === null) continue;
    const contests = isContesting(held.value.says.entry);
    return contests === isContesting(entry) ? null : { entry: number, contests };
  }
  return null;
}

/** Whether an entry takes back one that this copy lacks and of which nothing that the call may see says what it is. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function lacksTarget(state: State, ctx: CallContext, { asked, entry }: Composed): Promise<boolean> {
  if (asked.place !== "take_back" || !isLacking(state, entry.case, asked.entry)) return false;
  return (await Unsure.seenBy(state, ctx, entry.case))?.names(asked.entry) !== true;
}

/** The messages of the inbox that give the number its sender has of a response, any of which may take it back, as far as the
 *  owner may see them. Nothing is held back by one: that takes a member who read it and recorded it. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
async function messagesOn(state: State, ctx: CallContext, { asked, filing }: Composed): Promise<readonly InboxId[]> {
  if (filing?.kind !== "response" || filing.document === null || asked.place === "response_withdrawn") return [];
  const { ops } = state.given;
  // One that was cut from a file that came through the inbox, as from an archive, has that file's number.
  const came = await call(ops, ctx, arrivalsToName, { document: filing.document });
  const from = came.ok ? came.value.arrivals.flatMap((one) => (one.throughInbox ? [one.of] : [])) : [];
  const messages = new Set<InboxId>();
  for (const document of new Set([filing.document, ...from])) {
    const named = await call(ops, ctx, messagesNaming, { of: document });
    if (!named.ok) throw new TypeError(`docket-signing: the inbox refused an owner's look (${named.code})`);
    for (const message of named.value.messages) messages.add(message);
  }
  return [...messages];
}

/** Tells an owner what they are to know of an entry before they sign it. None of it refuses anything. */
export async function tell(state: State, ctx: CallContext, composed: Composed): Promise<C.EntryTold> {
  const { entry, told, filing } = composed;
  const { mayBeListedAs, notAllNamed } = await listedAlready(state, ctx, composed);
  const contacts = contactsIn(state, entry.body);
  const copy = copyTold(composed);
  const leadsBack = pointsBack(state, ctx, composed);
  const { persons, truncated } = await personsIn(state, ctx, entry.body);
  const messages = await messagesOn(state, ctx, composed);
  return {
    ...told,
    messages,
    lacksTarget: await lacksTarget(state, ctx, composed),
    mayBeListedAs,
    notAllNamed,
    before: listedBefore(state, composed),
    persons,
    truncated,
    contacts,
    copy,
    pointsToOriginal: leadsBack,
  };
}

/** The statement an owner signs over an entry. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export function statementOf({ entry, sha256: digest }: Pick<Composed, "entry" | "sha256">): string {
  const statement = docketStatement(
    entry.case,
    entry.entry,
    digest as unknown as Parameters<typeof docketStatement>[2],
  );
  if (!statement.ok) throw new TypeError(`docket-signing: no statement is made of an entry (${statement.field})`);
  return fromUtf8(statement.bytes);
}

/** How often an entry is gathered anew where something changed while it was. */
const TRIES = 5;

export async function prepareRun(
  state: State,
  ctx: CallContext,
  asked: C.EntryAsked,
): Promise<{ readonly ok: true; readonly value: C.EntryPrepared } | Told<C.PrepareRefused | NotAnOwner | NotASession>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  for (let i = 0; i < TRIES; i += 1) {
    const gathered = await gather(state, ctx, ctx.caller, asked);
    if (!gathered.ok) return gathered as Told<C.PrepareRefused | NotAnOwner>;
    const composed = compose(state, ctx, ctx.caller, gathered.value, null);
    if (composed.ok) {
      const { text, sha256: digest } = composed.value;
      const statement = statementOf(composed.value);
      return accept({ text, sha256: digest, statement, told: await tell(state, ctx, composed.value) });
    }
    if (!isToGatherAgain(composed)) return composed as Told<C.PrepareRefused | NotAnOwner>;
  }
  throw new TypeError("docket-signing: what an entry brings changed each time it was weighed");
}
