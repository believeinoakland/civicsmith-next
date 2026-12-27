// The contract of `slice/docket`: what comes to a team about a case it published, once a member files it. What members
// file is the team's record, seen by members and never published by itself; and of each filing this package keeps who
// it is from, which document it rests on, how it came, how it stands, and whether it may go out in public. No act here
// changes a signed edition, places anything in public or makes anything evidence.
//
// What others send, and what the assistant suggests, wait in `slice/docket-inbox`, which files each by the one way
// there is (`foreseeFiling`, then `fileFor`). What an owner signs, a filing's entry among it, and all that the public
// docket still owes, are `slice/docket-signing`'s, which asks this package whether a filing or a document may be
// published (`mayPublish`). Both stand above this package. The public docket itself and what was deleted as unlawful to
// hold are `slice/public-docket`'s, the published editions `slice/publication`'s; reading a docket without an account
// is `slice/public-read`'s; and whose a document was, and whether they withdrew it, are `intake/sources`'.
//
// It lives in the meaning scope. A published case is public, so every member sees what was filed on it, whatever they
// may see of its project; the project is named by its id alone, as the signed case names it.
//
// Rule: who sees a filing. A filing that rests on a document the call may not see answers as one that does not exist,
// and is in no page, no count and no item. One whose document is no longer held is seen as that document last was. The
// document is the one in force: a redacted copy that took the first one's place, once there is one (`restateFiling`).
// Where that copy was purged, nothing says any more who could see it: the filing is then seen as the first document
// is, and what was said on the copy, all that it states now among it, is told to nobody until a member states it anew
// on another copy. Its case and its edition, which name something published, are told all the same, so that it can be.
//
// Rule: how a response came. Of each response is kept the one arrival by which its document came to the team, chosen
// as it is filed and never after, or that it can't be told. An arrival fits where it may have reached the team on the
// day the response came or since, and no other filing of the same document on that edition came by it, but one taken
// back. Each counts, one that a member says no person gave too, since who gave one may be stated otherwise later; and
// one by which the only other filing may have come, of which that isn't known, fits and is never taken for the only
// one. Where the team made a redacted copy with the same bytes, or cut the document from one, as a file of a redacted
// archive is, what the copy's original came by never fits, and is neither counted nor told of; but for a file that the
// original archive is known to have held too it is one like any other.
//
// | What there is | What is asked | What is kept |
// |---|---|---|
// | somebody sent it to the docket (`slice/docket-inbox`) | nothing | the arrival of what they sent, whatever else fits |
// | one arrival fits, when it reached the team is known, and no other can be hidden from the member | nothing | that one; or that no person gave it, where none can have, as when it was fetched |
// | several fit, no other can be hidden, and no person can have given any | nothing | that no person gave it |
// | any other case in which the member can be told of an arrival: several fit, or none does; when the only one reached the team isn't known, or whether the original of a copy came by it; or there may be others | the filing is refused (`ArrivalUnclear`), and the member names one of `arrivalsToName`, or says that they can't tell | the one they named, though another filing came by it or it is of before that day, as where one letter is of two people; or `not_told` |
// | there may be an arrival, and the member can be told of none | nothing, since there is nothing to choose from | `not_told` |
// | it is no response, and was filed from the record | nothing | nothing |
//
// Rule: whether its sender withdrew a response. That goes by the arrival kept and no other, asked at each reading of
// `intake/sources` (`withdrawnOf`): neither another person's withdrawal, nor another sending of the same bytes, nor
// the end of the document or of what was stated changes it. A withdrawal counts that was made since the arrival: for
// what was sent through the inbox since it came; for what a member brought in on a later day than the response came,
// since the start of the day it came; for what they brought in that day or before, since they brought it in; and where
// it isn't known when it came through the inbox, as in a team's copy put back, since the start of the day the response
// came.
//
// | What is known | May the response be listed? | What the docket owes for one that it owes |
// |---|---|---|
// | a withdrawal stands, with its day | no, nor as a receipt (`sender_withdrew`) | that one came and was withdrawn, with that day |
// | one given by the sender's secret waits in the inbox until a member records it | not yet, nor as a receipt (`source_protected`) | the response |
// | each has ended, since its sender agreed anew, or none was made | yes | the response |
// | nobody has said who gave the arrival, as is usual of what a member uploads; or `not_told` is kept | yes, and wherever it is shown or weighed it is said that a withdrawal couldn't be seen (`senderUntold`) | the response |
// | no person gave it | yes | the response |
// | its sender wrote to the team that they take it back, by no secret, and no member has recorded that yet | yes: nothing here knows of it | the response |
// | it can't be asked | not now (`source_protected`) | the response |
//
// A response listed already when its sender withdraws stays listed. In a team's copy put back nobody has said who gave
// an arrival, and a withdrawal counts again once a member has recorded both anew, or a part that holds them is opened;
// what was listed of a withdrawal stays as it was.
//
// Rule: how a filing stands. One state at a time, moved by the acts named and by nothing else.
//
// | It stands | By | Who may | What the docket owes for it | It leaves by |
// |---|---|---|---|---|
// | `to_place`, for an owner | filing or restating it to be public | a member who holds contribute | its entry, for a response from the subject or a holder, a statement of theirs and a disclosure; else nothing: an owner chooses | being placed, declined, restated or taken back |
// | `record_only` | filing or restating it so; never what the docket owes | the same | nothing | being restated or taken back |
// | `placing` | an owner's signature (`entryMoved`) | an owner | as before | the entry's being placed, or stopping, when it stands as before; till then nobody restates it, declines it or takes it back |
// | `placed`, `received` without its text, `withdrawal_listed` | the public docket's having the entry, kept here in the commit after (`entryMoved`) | an owner's signature | nothing | a later entry that takes that one back: it may then be placed again, and is owed again where it was |
// | `declined` | `declineFiling` | an owner | nothing | nothing |
// | `taken_back` | `takeBackFiling` | who filed it, and of what is owed an owner alone | nothing | nothing; the same may be filed again |
//
// That its words were expunged is no state: it stands as it stood. Whoever has something to do about it is told by
// `slice/docket-signing`.
//
// Rule: a standard that is sold. What a document holds of a standard whose text isn't known to be free goes by one
// judgment, that a published case is held to too (`registerSoldTexts`). It can't be told of a file whose words aren't all
// read, or that has other files in it, or may, until a member who opened it says (`saySoldText` of `slice/renditions`).
// What a standard repeats of a text that is free, as of a law, counts for nothing. Where the team declared only some
// passages as a standard's text, nobody but a member can say whether these are all of it, so each file that quotes them
// all is looked at once.
//
// So that none goes in chapters, each is judged beside what is public already, and by whoever published it. A response
// or a statement goes by its own file, with every file in it: that is one sending. Only a member's word holds it back
// for what the same sender, known by the name alone, has on that docket already, and it is asked once: where this one
// adds text of a standard that isn't public there and brings that to nearly all of it, or where that can't be told. It
// can't once a file that is public there, or this one, couldn't be read or has others in it, whenever it was published,
// until a member's word on that file alone says that no such text is in it: then each later one that adds a line is
// looked at with all of these. The word is of these files together, and says nothing of any of them. What the team
// adds is judged beside all that it published of that case, in every edition and on the docket, as one publication: what
// adds text to half of a standard, or brings it there, is held, and what adds text waits for a word on each public file
// that can't be told. A public file expunged from the record since, with every word on it, can't be told while its
// published copy stands: it holds what the team adds,
// and is left out of a sender's look. Another case is another publication. What waits, and what
// was declined, listed as received or kept to the record, isn't public and counts for nothing.
//
// | The document of | Barred | Goes |
// |---|---|---|
// | a response, a statement | where a whole copy of one is in it, or a member says that it makes one up with what is there (`holds_whole_standard`): a receipt is fitting | with a quotation or any part of one, as it was sent |
// | an outcome, a disclosure, or an owner's own | where a case would hold it to passages, or its text makes up half of one with what the team published of the case (`holds_unfree_text`) | with none |
// | any of these | where that can't be told and no member's word answers (`standard_not_looked_for`) | |
// | a reaction | never by this | nothing of it does |
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the
// filing, the document and the item by their ids; and as facts (`RefusalFact` of `kernel/ops`) which field of what was
// given is wrong (`field`), a text's length and its bound where it is too long (`size`, `bound`), and the case's
// edition (`edition`). What a package beneath told of its own refusal is passed on whole.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Attesting } from "@civicsmith/intake-attestations";
import type { ArrivalId, Capturing, InformationId } from "@civicsmith/intake-capture";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type { InboxId, Removed } from "@civicsmith/intake-inbox";
import type { ArrivalUnknown, Sources } from "@civicsmith/intake-sources";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  NotAnOwner,
  NotASession,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, GradeLetter, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  SessionId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  CaseUnknown,
  EditionRef,
  EditionUnknown,
  EntryBody,
  EntryCapture,
  EntryDay,
  EntryFrom,
  EntryRef,
  PublicDocket,
} from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { Renditions } from "@civicsmith/slice-renditions";
import { DOCKET_PAGE_MAX as DOCKET_PAGE_MAXImpl, DOCKET_TEXT_MAX as DOCKET_TEXT_MAXImpl } from "./src/bounds.ts";
import {
  arrivalsToName as arrivalsToNameImpl,
  DOCKET_PACKAGE as DOCKET_PACKAGEImpl,
  declineFiling as declineFilingImpl,
  expungeFromDocket as expungeFromDocketImpl,
  FILING_ID as FILING_IDImpl,
  fileToDocket as fileToDocketImpl,
  filings as filingsImpl,
  markPressure as markPressureImpl,
  readFiling as readFilingImpl,
  restateFiling as restateFilingImpl,
  takeBackFiling as takeBackFilingImpl,
} from "./src/declare.ts";
import { registerFilingExpunged as registerFilingExpungedImpl } from "./src/expunging.ts";
import {
  docketExpungedUnderHold as docketExpungedUnderHoldImpl,
  docketMovedAfter as docketMovedAfterImpl,
  pressureOf as pressureOfImpl,
  restingReader as restingReaderImpl,
} from "./src/feeds.ts";
import {
  fileFor as fileForImpl,
  filingOfItem as filingOfItemImpl,
  foreseeFiling as foreseeFilingImpl,
  judgeOutline as judgeOutlineImpl,
  subjectsNamed as subjectsNamedImpl,
} from "./src/filing.ts";
import { filingsFitting as filingsFittingImpl } from "./src/fitting.ts";
import {
  entryMoved as entryMovedImpl,
  filingFor as filingForImpl,
  filingsOwed as filingsOwedImpl,
  registerPlacings as registerPlacingsImpl,
} from "./src/placing.ts";
import {
  mayPublish as mayPublishImpl,
  receiptFits as receiptFitsImpl,
  registerSoldTexts as registerSoldTextsImpl,
  weigh as weighImpl,
} from "./src/publishing.ts";
import { DOCKET_READINGS as DOCKET_READINGSImpl } from "./src/readings.ts";
import { startDocket as startDocketImpl } from "./src/start.ts";

// ---- binding ----

/** What the docket declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Filings, what was done on each and which arrival each came by are only added to, and travel in a
 *  team's copy of either kind: none is a source's. The session that delivered an act travels for administrators only.
 *  That a filing's entry is being placed never travels. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = DOCKET_PACKAGEImpl;

/** What the docket's rows name, for an export: documents by their ids, cases by theirs, no file of its own, and a
 *  filing's acts as its history. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_READINGS: OwnerReadings = DOCKET_READINGSImpl;

/** A filing's id kind: prefix `DFIL`, opaque. It is never published. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const FILING_ID: IdKind<"DFIL"> = FILING_IDImpl;

/** A filing's id. */
export type FilingId = Id<"DFIL">;

/** The handle of the docket, given by the composition root to the packages above. */
export type Docket = Branded<object, "Docket">;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** Answers the local day it is where the team is. */
export type TodayReader = () => EntryDay;

/** What the docket is given at startup. What it asks of each handle: of sources, by which arrivals somebody gave a
 *  document and whether they took it back; of capture, every arrival; of withholding, what was taken out of a redacted
 *  copy; of attestations, a capture's archive copy; of file safety, whether a document is in use; of renditions, the
 *  copy in which one travels. By the record's hold it asks who saw a document since removed, and by the jurisdiction's
 *  zone what day an instant was. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DocketStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly sources: Sources;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly attesting: Attesting;
  readonly safety: FileSafety;
  readonly renditions: Renditions;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly hidden: HiddenReader;
  readonly record: RecordHold;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly today: TodayReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what the docket is given; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, before `slice/docket-inbox`, `slice/docket-signing` and `slice/case-checks`, which
 *  fill its three slots as they start (`registerFilingExpunged`, `registerPlacings`, `registerSoldTexts`). It has no
 *  consumer, and raises no item.
 *
 *  **Who may call.** Every look admits a member's session, and those that say so the assistant; every authored op
 *  admits a session of a member who holds contribute, or, where it says so, of an owner of the case's project alone,
 *  and never an administrator in an owner's place. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const startDocket: (
  start: DocketStart,
) => Outcome<Docket, OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch> = startDocketImpl;

// ---- shared by the ops ----

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const DOCKET_PAGE_MAX: 200 = DOCKET_PAGE_MAXImpl;

/** One page of a read: its items, and the position to read the next page after, or `null` at the end. */
export type DocketPageOf<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The position given is not one this read gave. */
export type PositionMalformed = "position_malformed";

/** The bounds of what is written here, in characters: a reason; a summary in the team's words, and what a disclosure or
 *  an outcome says; a name; where a document came from; and a note kept on the record. */
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
export const DOCKET_TEXT_MAX: {
  readonly reason: 2000;
  readonly summary: 600;
  readonly says: 2000;
  readonly name: 200;
  readonly origin: 500;
  readonly note: 2000;
} = DOCKET_TEXT_MAXImpl;

/** A text is blank, longer than its bound, on more than one line where it is a name, or not one that can be kept as it
 *  stands; or it is a reason that nothing could cut later, as its act says, and begins with a web address
 *  (`beginsWithAddress` of `kernel/provenance`). It is never cut. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";

/** A day is no calendar day, is later than today where the team is, or is one the entry could not bear: earlier than
 *  the edition was published, for a response to it. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type DayMalformed = "day_malformed";

/** The document is not held, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type DocumentUnknown = "document_unknown";

// ---- filing to the team's record ----

/** What is filed. `response`: something its author sent to the team about the case. `statement`: something the subject,
 *  or a holder of the subject's rights, said in public elsewhere. `reaction`: something anyone else said elsewhere.
 *  `outcome`: what came of the matter. `disclosure`: something the case would have had to disclose when it was signed.
 *  */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export type FilingKind = "response" | "statement" | "reaction" | "outcome" | "disclosure";

/** Where a member chooses that an outside response goes: on the team's record alone; on the public docket; or on both,
 *  where `note` is what the team's record says of it and the public docket does not. Whatever is chosen, the filing is
 *  the team's record. `null` is no choice to make: a kind that is not an outside response. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:cn9keg — The docket has three shelves
export type FiledWhere =
  { readonly on: "record_only" } | { readonly on: "public" } | { readonly on: "both"; readonly note: string };

/** What a response or a statement tells of where a person lives and how to reach them, by the member's own reading:
 *  - `none`: no person's home address, and no person's telephone number. An office's, an organization's or a place's is
 *    none;
 *  - `not_to_show`: a person's home address or telephone number, the sender's own too. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type HomeDetails = "none" | "not_to_show";

/** What a document that the team itself adds to a docket prints of where a person lives and how to reach them, by the
 *  reading of whoever looked in it. An office's, an organization's or a place's address and number are none:
 *  - `none`: no home address, and no person's telephone number;
 *  - `covered`: the document is itself a redacted copy, or is a photo that goes as a copy in which areas members marked
 *    are covered (`mayPublish`), and each of these is covered in it. Of a file cut from a redacted archive, which may
 *    have stood unchanged in the original, a member who finds nothing left uncovered in it says `none`;
 *  - `to_cover`: a person's home address or telephone number stands in it. A redacted copy is to stand in its place
 *    (`restateFiling`), or, of a photo, its area is to be marked.
 *
 *  Said of any other document, or of a photo in whose copy nothing is covered, `covered` is read as `to_cover`. Nothing
 *  here looks for these: a member does. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type HomeDetailsPrinted = { readonly is: "none" | "covered" | "to_cover" };

/** What a member states of an outside response: who it is from; the day it came to the team, or was made public; where
 *  it came from, as the public docket is to say it, or `null` for the address the document was captured at; whether it
 *  contests the edition; whether it names a private person, by the member's own reading; and where it goes. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:3r4djs — How responses are found and placed after publication
type FromOutside<From extends EntryFrom> = {
  readonly from: From;
  readonly received: EntryDay;
  readonly origin: string | null;
  readonly contests: boolean;
  readonly namesPrivatePerson: boolean;
  readonly where: FiledWhere;
};

/** What a filing states, by its kind, beside the case, the edition it concerns and why it is filed:
 *  - a response and a statement say what of anyone's home they tell (`HomeDetails`). Of a reaction no copy is public;
 *  - a response also names the receipted filing it is sent in place of, or `null`. A call that may not see that filing
 *    is answered `null`, and restating it so, as from the same, keeps the link; as from somebody else it has none;
 *  - a reaction may have its summary, in the team's words, or `null` until someone writes one;
 *  - an outcome states what came of the matter, the day, and what is said of it;
 *  - a disclosure states what is to be disclosed;
 *  - either, where it rests on a document, where that came from, as the public docket is to say it, or `null` for the
 *    address it was captured at;
 *  - an outcome and a disclosure also say what their document prints of anyone's home (`HomeDetailsPrinted`),
 *    or `null` where nobody has looked yet, or there is no document.
 *
 *  `drafted` marks words that began as a machine's draft. A reason never has one. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
export type FilingStated = {
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly reason: string;
} & (
  | ({
      readonly kind: "response";
      readonly inPlaceOf: FilingId | null;
      readonly homeDetails: HomeDetails;
    } & FromOutside<EntryFrom>)
  | ({ readonly kind: "statement"; readonly homeDetails: HomeDetails } & FromOutside<
      Extract<EntryFrom, { who: "subject" | "holder" }>
    >)
  | ({
      readonly kind: "reaction";
      readonly summary: { readonly words: string; readonly drafted: DraftMark | null } | null;
    } & FromOutside<Extract<EntryFrom, { who: "other" }>>)
  | {
      readonly kind: "outcome";
      readonly outcome: Extract<EntryBody, { kind: "outcome" }>["outcome"];
      readonly on: EntryDay;
      readonly says: string;
      readonly drafted: DraftMark | null;
      readonly origin: string | null;
      readonly printed: HomeDetailsPrinted | null;
    }
  | {
      readonly kind: "disclosure";
      readonly says: string;
      readonly drafted: DraftMark | null;
      readonly origin: string | null;
      readonly printed: HomeDetailsPrinted | null;
    }
);

/** Which arrival a response came by, as a member names it once they were asked (`ArrivalUnclear`): by the document it
 *  is an arrival of and its instant, both as `arrivalsToName` gave them; or `not_told`, that it is none of those, or
 *  that they can't tell. It may be one that another filing came by, as where one letter is of two people. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
export type CameNamed = { readonly of: string; readonly at: string } | "not_told";

/** What a filing rests on that the record holds: the document, and for a response which arrival of it this is, `null`
 *  where the member wasn't asked; for any other kind it says nothing. Or `null`, for an outcome or a disclosure alone.
 *  */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type RestsHeld = { readonly document: string; readonly came: CameNamed | null } | null;

/** The edition does not name whoever is said to be its subject, in the words given. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type NotNamedInCase = "not_named_in_case";

/** The docket has no such grant of standing to someone of that name, or it had ended before the day the response came.
 *  */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type NoStanding = "no_standing";

/** Takes the handle and an edition, and returns whom it names that a response can be from as its subject: each office
 *  whose act the case sets beside a rule, whatever was stated of it, or that a finding is against, and each person it
 *  names, in its own words, once each. It is no list of parties:
 *  `NotNamedInCase` goes by the whole text. It asks for no caller, since a published case is public, so that
 *  `slice/docket-inbox` tells a stranger and a member the same by it. It waits for nothing. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const subjectsNamed: (
  docket: Docket,
  edition: EditionRef,
) => Outcome<readonly string[], CaseUnknown | EditionUnknown> = subjectsNamedImpl;

/** A response or a statement of the subject's, or of someone with the subject's rights, is listed in public, and never
 *  kept to the record alone. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type MustBeListed = "must_be_listed";

/** A filing of that kind rests on a document, and none is given. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type DocumentMissing = "document_missing";

/** The filing named in place of which this one stands was not listed as received without its text, or is another's. It
 *  may be of another kind, as a statement is that its subject was asked to send again. What a filing states of this
 *  already isn't judged again as it is restated, from the same. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
export type NothingReplaced = "nothing_replaced";

/** The same document is filed on that edition already, as the same kind and from the same, by a filing nobody has taken
 *  back, on the record or in public, a redacted copy having taken its place there or not; the detail names it. None of
 *  these stands in the way: a response whose sender withdrew it, of the same sent again by an arrival that its giver
 *  hasn't withdrawn, which is owed as its own (rule: whether its sender withdrew a response); one that no longer says
 *  who it was from, its statement being expunged; and one the call may not see (rule: who sees a filing). */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type FiledAlready = "filed_already";

/** What is stated of something sent to the docket is of another case or edition than it was sent about. What was sent
 *  to the wrong one is sent again by its sender. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export type SubmissionOther = "submission_other";

/** The act is an owner's of the case's project alone, and the caller is none: it would file what was sent by somebody
 *  who claims standing as anything but a response from the subject or a holder (`fileSubmission` of
 *  `slice/docket-inbox`); or it would end something the docket owes without its being listed, by restating the filing
 *  as what is not owed or by taking it back. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type OwnerDecides = "owner_decides";

/** Which arrival of its document the response came by has to be asked (rule: how a response came). Nothing is filed.
 *  The member reads them (`arrivalsToName`), and files it again with the one it came by, or with `not_told`. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
export type ArrivalUnclear = "arrival_unclear";

/** One arrival of a document: the document it is an arrival of, which is the page, the archive or the original where
 *  the one asked of was made from another; when it came into the record; when it reached the team, which for what came
 *  through the inbox is earlier, and `null` where that isn't known: of what was taken from the inbox before the team's
 *  copy was put back, or of which a member has said that no person gave it; whether it came through the inbox; whether
 *  the caller brought it in; and whether a person gave it, no person did, as when it was fetched, or a member has still
 *  to say, as `intake/sources`' `sourcesOf` tells it. It tells of no source, and gives the arrival no other name. */
export type ArrivalShown = {
  readonly of: InformationId;
  readonly at: Instant;
  readonly reached: Instant | null;
  readonly throughInbox: boolean;
  readonly own: boolean;
  readonly gave: "person" | "no_one" | "unstated";
};

/** Takes a document, and answers the arrivals of it by which a response may have come, the first first, for a member
 *  who is asked which it was. `whole` is false where there may be others, that the caller is not told of. Admitted to a
 *  member's session. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const arrivalsToName: Op<
  { readonly document: string },
  { readonly arrivals: readonly ArrivalShown[]; readonly whole: boolean },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = arrivalsToNameImpl;

/** Why a filing is refused for what it states: its form alone, never whether it is right. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type StatedRefused =
  | CaseUnknown
  | EditionUnknown
  | DocumentUnknown
  | DocumentMissing
  | CopyNotFitting
  | NotNamedInCase
  | NoStanding
  | MustBeListed
  | NothingReplaced
  | DayMalformed
  | TextMalformed;

/** What filing answers: the filing, and how it stands. */
export type Filed = { readonly filing: FilingId; readonly stands: FilingStands };

/** Takes what a filing states and rests on, and files it on the team's record, answering it. It is on the record at
 *  once, seen by every member, and in public only once an owner places it. The member vouches that it is what it says,
 *  and for nothing in it. A document under a safety hold or limited to projects may be filed, and says what it waits
 *  for (`PlacingBar`); the filing is then seen by who may see the document. Of a response is kept by which arrival it
 *  came (rule: how a response came); something sent to the docket whose filing was taken back is filed again here from
 *  its document, and, as from the same, keeps the arrival it came by. What waits in the inbox is filed by
 *  `fileSubmission` of `slice/docket-inbox`. Admitted to any member who holds contribute, whether or not they have
 *  joined the case's project. Rung: reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:3f6drk — A docket entry never makes anything evidence
export const fileToDocket: Op<
  { readonly states: AsData<FilingStated>; readonly rests: RestsHeld },
  Filed,
  ArgumentsMalformed | NotASession | CapabilityMissing | NotFiled,
  "authored"
> = fileToDocketImpl;

// ---- a filing judged before it is made, for the packages that make one ----

/** A filing as it would be made: what it states; what it rests on; and how it came to the team:
 *  - `member`: a member files it from the record. That something the team watches or sweeps had brought its document in
 *    is found here (`FoundBy`);
 *  - `assistant`: a member takes up what the assistant suggested;
 *  - `sent`: somebody sent it to the docket, as that inbox item, whose file became the document by that arrival
 *    (`fileItem` of `intake/inbox`). By which arrival it came is then known, and `came` is `null`. */
// canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
export type FilingToMake = {
  readonly states: AsData<FilingStated>;
  readonly rests: RestsHeld;
  readonly found:
    | { readonly by: "member" | "assistant" }
    | { readonly by: "sent"; readonly item: InboxId; readonly arrival: ArrivalId };
};

/** Why a filing is not made. */
export type NotFiled = StatedRefused | ArrivalUnclear | ArrivalUnknown | FiledAlready;

/** A filing judged and not made. Made only by `foreseeFiling`, and good only in the call that asked it. */
export type FilingForeseen = Branded<object, "FilingForeseen">;

/** Takes the handle, the context of a member's own call and a filing as it would be made, and judges it whole, storing
 *  nothing, or refuses with what filing it would. It is the one judge of a filing that isn't made yet, whoever makes
 *  it. It waits, for what was taken out of a redacted copy that a statement rests on and for nothing else; so it is
 *  asked before any transaction is open. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const foreseeFiling: (
  docket: Docket,
  ctx: CallContext,
  filing: FilingToMake,
) => Promise<Outcome<FilingForeseen, NotASession | CapabilityMissing | NotFiled>> = foreseeFilingImpl;

/** Takes the handle, the open transaction of a package of the meaning scope, which it joins, the context of the same
 *  call and the filing foreseen in it, and files that, in the commit of the caller's own act; or refuses, and that
 *  commit then keeps nothing. It waits for nothing, and it is the only way a filing comes to be, here and for every
 *  package above. All that may have changed since it was foreseen is judged again:
 *
 *  | Meanwhile | Then |
 *  |---|---|
 *  | the document was put out of use, or a withdrawal of its giver's came in or was recorded | it is filed, and its `bars` say so |
 *  | the document was limited out of the caller's sight, or expunged | `document_unknown` |
 *  | the same was filed | `filed_already` |
 *  | the item it was sent as was filed, whatever that filing states and from whom | nothing more is filed, and that filing is answered; or `document_unknown`, where the call may not see it |
 *  | an arrival came, or was taken by another filing, or who gave one was stated | the rule is gone by anew (rule: how a response came): what then has to be asked is `arrival_unclear` |
 *  | the edition was withdrawn | it is filed |
 *  | the grant of standing was ended | it stands for what came until that day |
 *  | the caller holds contribute no more | `capability_missing` |
 *
 *  What was taken out of the copy isn't asked again: a copy never changes. */
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export const fileFor: (
  docket: Docket,
  tx: Transaction,
  ctx: CallContext,
  foreseen: FilingForeseen,
) => Outcome<Filed, NotASession | CapabilityMissing | NotFiled> = fileForImpl;

/** What may be judged of a filing before it can be foreseen: all that a member states of it, while there is no document
 *  yet; or, of an outside response nobody has stated, the case, the edition, what it is and from whom. With the
 *  document, `null` where there is none yet. */
export type FilingOutline = { readonly document: string | null } & (
  | { readonly states: AsData<FilingStated> }
  | {
      readonly case: string;
      readonly edition: number;
      readonly kind: Extract<FilingKind, "response" | "statement" | "reaction">;
      readonly from: AsData<EntryFrom>;
    }
);

/** Takes the handle, a call's context and an outline, and returns what `foreseeFiling` would refuse a filing of it
 *  with, as far as an outline tells that, or that it finds nothing: by the same judgment, so that no suggestion is held
 *  that no member could file, and nothing sent becomes a document for a filing refused for what it states, its days,
 *  reason, place, origin and what it stands in place of included. Of one with no document only what that alone can tell
 *  is left to `foreseeFiling`: that it is filed already, or is a copy that doesn't fit. By which arrival a response
 *  came isn't asked, so one whose sender withdrew it stands in the way of none. It waits for nothing. */
// canon:3r4djs — How responses are found and placed after publication
export const judgeOutline: (
  docket: Docket,
  ctx: CallContext,
  outline: FilingOutline,
) => Outcome<true, StatedRefused | FiledAlready> = judgeOutlineImpl;

/** Takes the handle, a call's context and an inbox item, and returns the filing it was first filed as, with how that
 *  stands and the day its sender withdrew it, as `FilingShown` has it, or `null` for none; or refuses where that is one
 *  the call may not see. By it whoever files what was sent finds an act already done; `fileFor` looks again as it
 *  files. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export const filingOfItem: (
  docket: Docket,
  ctx: CallContext,
  item: Id<string>,
) => Outcome<(Filed & { readonly withdrawn: EntryDay | null }) | null, FilingUnknown> = filingOfItemImpl;

// ---- a filing as members see it ----

/** What of a filing, or of its document, keeps it from being published whole as things stand:
 *  - `document_not_in_use`: its document is out of use, as one that waits for its safety check is;
 *  - `document_limited`: it is limited to projects, and so not public whole;
 *  - `document_gone`: it is no longer held;
 *  - `source_protected`: for anything but a response, it came from a person who gave it and whom nothing allows
 *    showing, or nobody has said who gave it, or a withdrawal of theirs waits in the inbox until a member records it;
 *    for a response, only such a withdrawal does (rule: whether its sender withdrew a response). So does what can't be
 *    asked of these;
 *  - `sender_withdrew`: it is a response whose sender withdrew it, once a member has recorded that, unless they agree
 *    anew to be named. What the docket owes for one from the subject or a holder is then the entry that says so, which
 *    this doesn't hold; one from anyone else an owner declines;
 *  - `names_private_person`, `tells_home_details`: it names a private person, or tells of anyone's home what is not to
 *    be shown (`HomeDetails`), so that a receipt alone may be placed;
 *  - `home_not_looked_for`, `home_to_cover`: it is a document the team adds in which nobody has looked for a home
 *    address or a person's telephone number, or in which one is still to be covered (`HomeDetailsPrinted`);
 *  - `photo_unchecked`, `copy_being_made`, `copy_impossible`: it is a document the team adds, or what a statement rests
 *    on, and the copy that goes in place of a file a member supplied and of every photo can't go: it is a photo no
 *    member has checked for areas to cover, the copy is still being made, or none can be made, so that another file of
 *    the same is the way on. A link alone, and a file that no case would carry whole or as a copy, as the file kept of
 *    a register, are `copy_impossible` too;
 *  - `holds_whole_standard`: it is a response or a statement, and a whole copy of a standard whose text isn't known to
 *    be free is in its document, or a member says that it makes one up with what its sender has there already (rule: a
 *    standard that is sold), so that a receipt alone may be placed;
 *  - `holds_unfree_text`: it is a document the team adds, and a published case would hold it to the passages relied on,
 *    since the text of such a standard is in it, or may be, or it adds to one what makes up half with all that
 *    the team published of the case: another file, or none, is the way on;
 *  - `standard_not_looked_for`: it can't be told whether what bars its kind of the two stands in it, and no member has
 *    opened it, with those that `lookWith` of `FilingShown` names, and said (rule: a standard that is sold). It isn't said beside `document_not_in_use` or
 *    `copy_impossible`;
 *  - `archive_copy_missing`, `summary_missing`: it is a reaction with no copy in a public archive, or with no summary;
 *  - `origin_missing`: it has nothing to say where it came from;
 *  - `expunged`: it states nothing any more;
 *  - `not_withdrawn`: of the entry that says that a response was withdrawn alone: it is no response the docket owes
 *    whose sender's withdrawal stands, so that there is no such thing to say, and no day.
 *
 *  Of a filing whose statement the call isn't told (rule: who sees a filing), what bars it for what it states isn't
 *  told either: `document_gone` holds it, a receipt too.
 *
 *  A receipt is held back by `document_limited`, `document_gone`, `source_protected`, `sender_withdrew` and `expunged`
 *  alone, and is placed only where it is fitting (`receiptFits`); the entry that a response was withdrawn by
 *  `not_withdrawn` alone. A letter or an email has no archive copy,
 *  and a response is listed without one. That the document was deleted as unlawful to hold is not among these:
 *  `PublishBar` has it, and an owner is told as they prepare its entry. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export type PlacingBar =
  | "document_not_in_use"
  | "document_limited"
  | "document_gone"
  | "source_protected"
  | "sender_withdrew"
  | "names_private_person"
  | "tells_home_details"
  | "home_not_looked_for"
  | "home_to_cover"
  | "photo_unchecked"
  | "copy_being_made"
  | "copy_impossible"
  | "holds_whole_standard"
  | "holds_unfree_text"
  | "standard_not_looked_for"
  | "archive_copy_missing"
  | "summary_missing"
  | "origin_missing"
  | "expunged"
  | "not_withdrawn";

/** Why an owner declined to list a filing: it came with parts taken out, which the team may decline from anyone; the
 *  case would not have had to disclose it, for a disclosure a member filed; what it stated was expunged, so that
 *  nothing is left to list, whoever it was from; or, for a reaction, an outcome or a response from anyone without
 *  standing, the team does not list it. That its sender withdrew it is none of these: where the response was owed, the
 *  docket says that one was withdrawn. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type DeclinedFor = "redacted" | "nothing_to_disclose" | "expunged" | "not_listed";

/** How a filing stands (rule: how a filing stands): for an owner to place; kept to the record by a member's choice;
 *  being placed, by the placing's id, which is `slice/docket-signing`'s; placed, by its newest entry's number, and the
 *  entry held here that took that back since, or `null`, told too where a copy put back lacks the entry taken back; listed as received without its text, or as a response that was
 *  withdrawn, with the day its entry gives, each with the same; declined; or taken back. A reason is `null` once it was
 *  expunged, or where the call isn't told it (rule: who sees a filing). */
// canon:cn9keg — The docket has three shelves
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type FilingStands =
  | { readonly is: "to_place" }
  | { readonly is: "record_only" }
  | { readonly is: "placing"; readonly placing: Id<"DPLC"> }
  | { readonly is: "placed"; readonly entry: number; readonly takenBackBy: number | null }
  | { readonly is: "received"; readonly entry: number; readonly takenBackBy: number | null }
  | {
      readonly is: "withdrawal_listed";
      readonly entry: number;
      readonly day: EntryDay;
      readonly takenBackBy: number | null;
    }
  | {
      readonly is: "declined";
      readonly because: DeclinedFor;
      readonly reason: string | null;
      readonly by: Actor;
      readonly at: Instant;
    }
  | { readonly is: "taken_back"; readonly reason: string | null; readonly by: Actor; readonly at: Instant };

/** The kinds of pressure a filing may be marked as: a legal threat, retaliation, an attempt to discredit, or another.
 *  */
// canon:3r4djs — How responses are found and placed after publication
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export type PressureKind = "legal" | "retaliation" | "discrediting" | "other";

/** That a member marked a filing as pressure: of what kind, with what note, `null` once that was expunged or where the
 *  call isn't told it (`restateFiling`), who and when. */
// canon:2ch1t7 — Pressure is evidence
export type Pressure = {
  readonly kind: PressureKind;
  readonly note: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** How a filing came to the team's notice: someone sent it to the docket; a member found it; something the team watches
 *  or sweeps brought its document in, or what that was made from; or the assistant suggested it. */
// canon:3r4djs — How responses are found and placed after publication
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type FoundBy = "sent" | "member" | "watch" | "assistant";

/** What is kept of an outside response, a statement or a reaction once its words were expunged, as it was stated last:
 *  whether it was from the subject, a holder or another; the day it came or was made public; where it was to go; and
 *  whether it contested the edition. Each is a choice among a few, or a day, that a member gave, and tells nothing of
 *  the words: no name, no grant of standing, no reason and no note. Where a case has one holder alone, that it was from
 *  a holder tells whom, as the standing they were granted is told to every member. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type FilingKept = {
  readonly who: EntryFrom["who"];
  readonly received: EntryDay;
  readonly goes: FiledWhere["on"];
  readonly contests: boolean;
};

/** How a filing stood when it was read, opaque. It changes with every act on the filing and never comes back. */
// canon:343836 — A write over a stale base is never silently applied
export type FilingSeen = Branded<string, "FilingSeen">;

/** A filing: its id and kind; its case and the edition it is about, told whatever became of its words, so that it can be
 *  stated anew; what it states, `null` where that was expunged, which `removed` then says, or where the call isn't told
 *  it, `removed` being `null` (rule: who sees a filing); beside `removed`, what is `kept` of one that came from outside,
 *  `null` for any other, and where a purge took the copy it was said on; the document it rests on, `null` for none and
 *  for one that a purge took; the item it was sent as, where its contact is; its capture's grade and archive copy,
 *  which for one captured from a public archive is the copy there, for one with a document; how it was found; who filed
 *  it and when; how it stands, and what keeps it from being placed; the documents that are public there and that a member opens with
 *  this one, to say of all of them together whether a whole standard is in them (`saySoldText` of `slice/renditions`),
 *  or, of the team's, of each by itself, none where nobody has to look at another, and none that the call may not see;
 *  the mark of those public there that nobody can open, `null` for none, which that word is given with (`lacking`);
 *  what is told of that look (`LookTold`); the day its sender withdrew it, where a withdrawal
 *  stands, else `null`; whether it can't be told whether they did (rule: whether its sender withdrew a response), and
 *  `false` for anything but a response; whether the same document was sent as a response to the same case before and
 *  withdrawn (`withdrawnOnce` of `MayPublish`); whether the docket owes it; its mark of pressure; the case's project, by its
 *  id; and how it stood when read. A filing it stands in place of that the call may not see is `null`. */
// canon:cn9keg — The docket has three shelves
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
export type FilingShown = {
  readonly filing: FilingId;
  readonly kind: FilingKind;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly states: AsData<FilingStated> | null;
  readonly removed: AsData<Removed> | null;
  readonly kept: FilingKept | null;
  readonly document: InformationId | null;
  readonly item: InboxId | null;
  readonly grade: GradeLetter | null;
  readonly archived: string | null;
  readonly found: FoundBy;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: FilingStands;
  readonly bars: readonly PlacingBar[];
  readonly lookWith: readonly Id<string>[];
  readonly lookLacking: Sha256Hex | null;
  readonly lookTold: readonly LookTold[];
  readonly withdrawn: EntryDay | null;
  readonly senderUntold: boolean;
  readonly withdrawnOnce: boolean;
  readonly owed: boolean;
  readonly pressure: Pressure | null;
  readonly project: Id<string>;
  readonly seen: FilingSeen;
};

/** No filing has that id, or it rests on a document the call may not see; the two answer alike (rule: who sees a
 *  filing). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type FilingUnknown = "filing_unknown";

/** Takes a case or `null` for every one, how filings stand or `null`, a position (or `null`) and a limit, and answers
 *  the team's own shelf, newest first (rule: who sees a filing). The public shelves are read where anyone reads them
 *  (`slice/public-read`). Admitted to a member's session and to the assistant. */
// canon:cn9keg — The docket has three shelves
export const filings: Op<
  {
    readonly case: string | null;
    readonly stands: FilingStands["is"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  DocketPageOf<FilingShown>,
  ArgumentsMalformed | CaseUnknown | PositionMalformed,
  "look"
> = filingsImpl;

/** One act on a filing: what; by whom, `null` for an entry of which a team's copy put back lacks who signed it; when;
 *  and why, where the act takes a reason, `null` once that was expunged or where the call isn't told it
 *  (`restateFiling`). No entry of the public docket says who: that is told here, to
 *  whoever may read the filing. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type FilingAct = {
  readonly did:
    | "filed"
    | "restated"
    | "marked_pressure"
    | "unmarked_pressure"
    | "declined"
    | "taken_back"
    | "placed"
    | "received"
    | "withdrawal_listed"
    | "expunged";
  readonly by: Actor | null;
  readonly at: Instant;
  readonly reason: string | null;
};

/** Takes a filing, and answers it with everything done on it, oldest first. Admitted to a member's session and to the
 *  assistant. */
export const readFiling: Op<
  { readonly filing: string },
  FilingShown & { readonly history: readonly FilingAct[] },
  ArgumentsMalformed | FilingUnknown,
  "look"
> = readFilingImpl;

// ---- acts on a filing ----

/** The filing changed since the caller read it. Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type FilingMoved = "filing_moved";

/** The filing is placed, being placed, received, listed as withdrawn, declined or taken back, and the act is for one
 *  that is not; what was placed is taken back in public, by a later entry, and is then settled no longer. Or it is to
 *  be placed or declined, and a member kept it to the record: whoever would have it in public, an owner too, first
 *  restates it so, with why (`restateFiling`). */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type FilingSettled = "filing_settled";

/** Takes a filing, how it stood when read, what it is now to state, why it is changed, and a redacted copy of its
 *  document that is to stand in that one's place from now on, or `null` to leave the document; and states it so. What
 *  it stated before stays in the record, and so does the arrival a response came by. Where a copy takes the document's
 *  place, all that is stated from then on, its own reason and note among it, and why it was changed are told to whoever
 *  may see the copy; a reason or a note given before is told only to a call that may see the document it was given on,
 *  or could, where that is no longer held. Words stated in place of a machine's draft keep its mark, as edited where
 *  they differ, unless they bring another draft's. Whom it is from already is not judged again for being named in that
 *  edition. One whose statement was expunged is stated anew so. The case, the kind, the document but for such a copy
 *  and, for one that was sent, the edition cannot change: one filed wrongly is taken back and filed again. What the
 *  docket owes is restated as what it does not by an owner of the case's project alone. Rung: reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:343836 — A write over a stale base is never silently applied
export const restateFiling: Op<
  {
    readonly filing: string;
    readonly seen: string;
    readonly states: AsData<FilingStated>;
    readonly why: string;
    readonly copy: string | null;
  },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FilingUnknown
  | FilingMoved
  | FilingSettled
  | KindFixed
  | SubmissionOther
  | OwnerDecides
  | StatedRefused
  | FiledAlready,
  "authored"
> = restateFilingImpl;

/** What is stated is of another case or another kind than the filing. */
export type KindFixed = "kind_fixed";

/** What a filing is to rest on, or the copy that is to stand in its document's place, is no redacted copy that it may
 *  rest on.
 *  - *In a document's place* (`restateFiling`), whatever the filing is: it is no redacted copy of that document,
 *    however else the same bytes came, or not all who may see the document may see the copy, so that the filing would
 *    go out of the others' sight. One made from several documents goes by what was taken out of that one.
 *  - *A response, a statement or a reaction,* whether from the start or in its document's place, rests on no redacted
 *    copy that the team made, and on no file cut from one, though only who it is from leaves anything out of it. What
 *    somebody sent is what they sent, though the team made a copy with the same bytes: a response goes by the arrival
 *    it came by (rule: how a response came), and is refused where that is `not_told`, or is of the copy's original
 *    alone. A file cut from a redacted archive is what was sent where the original archive is known to have held the
 *    same file, or where that document came whole in another way too, a limited one told of only to who may see it.
 *    Once either archive is expunged, so that this can't be told any more, a response is filed by the arrival that the
 *    member names, and the two others are refused.
 *  - *But a statement* whose document was fetched signed in, or of which that can't be told, may rest on a copy that
 *    leaves out only what may be a key to that session: every removal is of the class `security` or `other`
 *    (`RemovalClass` of `intake/capture`), and the caller may see the document it was made from. Of a copy since
 *    expunged that can't be told, and it is refused. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:yz1ber — There are no confidential docket entries
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type CopyNotFitting = "copy_not_fitting";

/** The caller neither filed it nor owns the case's project. */
export type NotTheFiler = "not_the_filer";

/** Takes a filing and a reason, and takes it back: it stays on the record, marked, and is no longer owed or to be
 *  placed. Admitted to who filed it and to an owner of the case's project; for what the docket owes, to an owner alone,
 *  and only as filed wrongly, the reason saying how. Rung: reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const takeBackFiling: Op<
  { readonly filing: string; readonly seen: string; readonly reason: string },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FilingUnknown
  | NotTheFiler
  | OwnerDecides
  | FilingMoved
  | FilingSettled
  | TextMalformed,
  "authored"
> = takeBackFilingImpl;

/** Takes a filing, why it is declined and a reason, and declines to list it; it stays on the record. A response or a
 *  statement the docket owes is declined only because parts of it were taken out, or because what the filing stated was
 *  expunged, and a response that its sender withdrew for neither: the docket owes the entry that says so. Admitted to
 *  an owner of the case's project. Rung: reasoned. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export const declineFiling: Op<
  { readonly filing: string; readonly seen: string; readonly because: DeclinedFor; readonly reason: string },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | FilingUnknown
  | NotAnOwner
  | FilingMoved
  | FilingSettled
  | MustBeListed
  | CauseNotSo
  | TextMalformed,
  "authored"
> = declineFilingImpl;

/** The cause given isn't so of the filing: of a kind it is never said of, or `expunged` of one whose statement stands,
 *  or any other of one whose statement was expunged. Where the docket owes one that states something, `MustBeListed`
 *  says it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type CauseNotSo = "cause_not_so";

/** Takes a filing and the pressure it is, with a note, or `null` to take the mark off with why; and marks it, whatever
 *  became of it since. The mark is the team's own and never published. A later mark stands in place of an earlier one,
 *  which stays in the record. Rung: reasoned. */
// canon:3r4djs — How responses are found and placed after publication
// canon:2ch1t7 — Pressure is evidence
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const markPressure: Op<
  { readonly filing: string; readonly pressure: PressureKind | null; readonly note: string },
  { readonly filing: FilingId; readonly pressure: Pressure | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | FilingUnknown | TextMalformed,
  "authored"
> = markPressureImpl;

// ---- whether it may be published, for the package that places entries ----

/** What is to be published: a filing, whole, as a receipt, which shows nothing of its document, or, of a response, that
 *  one came and was withdrawn, which shows nothing of it at all; or a document that an owner brings of their own, for a
 *  disclosure on that case's docket, with where it came from, `null` for the address it was captured at, and what it prints of anyone's home;
 *  an origin that is no text that can be kept is none. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type ToPublish =
  | { readonly filing: string; readonly as: "whole" | "receipt" | "withdrawn" }
  | {
      readonly document: string;
      readonly case: string;
      readonly origin: string | null;
      readonly printed: HomeDetailsPrinted | null;
    };

/** What was weighed: what is to be published, as it stood then, and which copy of its document would go. It is held for
 *  the turns of one call and kept nowhere: a later call weighs anew. Made only by `weigh`. */
export type WeighedToPublish = Branded<object, "WeighedToPublish">;

/** Takes the handle, a call's context and what is to be published, and works out which copy of its document would go
 *  now and whether that can be made, which may wait; or refuses what the call may not see, in the way it answers one
 *  that is not held (rule: who sees a filing). It judges nothing of whether it may be published: `mayPublish` does, of
 *  what this answers. The scheduler's own call, by which a placing already signed goes on, may weigh every filing. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
export const weigh: (
  docket: Docket,
  ctx: CallContext,
  what: ToPublish,
) => Promise<Outcome<WeighedToPublish, FilingUnknown | DocumentUnknown>> = weighImpl;

/** One thing that keeps something from being published now:
 *  - `bar`: what of the filing or of its document does. Of a document an owner brings of their own, the bars that are
 *    about a document the team adds;
 *  - `unlawful`: the document, or one of the same bytes, was deleted from an edition or an entry as unlawful to hold,
 *    and no owner has let it in again (`unlawfulOver` of `slice/public-docket`): the entry that deleted it. That it is
 *    of this document is told to members alone;
 *  - `weighAgain`: another copy of the document would go now than was weighed, or the filing states or rests on
 *    something else since, or was withdrawn as of another day. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type PublishBar = { readonly bar: PlacingBar } | { readonly unlawful: EntryRef } | { readonly weighAgain: true };

/** Whether something may be published now. Where it may:
 *  - `brings`: the document whose captured copy the entry states, carried or not, as `EntryFacts` of
 *    `slice/public-docket` is given it; `null` for a receipt and for a response withdrawn, and where there is no
 *    document;
 *  - `captured`: that copy exactly as the entry states it, its fingerprint sealed where another file goes in its place,
 *    and, where none is carried, of every document that a case would state by a sealed one alone; `null` where `brings`
 *    is;
 *  - `file`: the file the entry carries, by its digest and size; whether it was fetched signed in, or that can't be
 *    told, so that it may hold a key to that session; and whether someone supplied it, or that can't be told, as where
 *    what it was made from is no longer held. `null` where none is carried, as for a reaction. The file is of `brings`
 *    and of no other. A response goes as it was sent. Of a statement whose file a member supplied, and of a document
 *    the team adds, it is the copy that a case would carry;
 *  - `senderUntold`: that it is a response, or its receipt, of which it can't be told whether its sender withdrew it
 *    (rule: whether its sender withdrew a response);
 *  - `withdrawnOnce`: that it is a response, or its receipt, and that another filed on the same case rests on the same
 *    document, came by another arrival, and was withdrawn, as its sender's withdrawal that stands says, or an entry of
 *    the docket. It is told beside `senderUntold` and whatever that says, bars nothing, and says nothing of who
 *    withdrew it. `false` says only that nothing held shows it, as in a team's copy put back;
 *  - `withdrawn`: for a response withdrawn, the day its entry gives, and `null` for all else.
 *
 *  Where it may not, everything that stands in the way, never only the first. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
export type MayPublish =
  | {
      readonly may: true;
      readonly brings: InformationId | null;
      readonly captured: EntryCapture | null;
      readonly file: {
        readonly sha256: Sha256Hex;
        readonly bytes: number;
        readonly signedIn: boolean;
        readonly supplied: boolean;
      } | null;
      readonly senderUntold: boolean;
      readonly withdrawnOnce: boolean;
      readonly withdrawn: EntryDay | null;
    }
  | { readonly may: false; readonly why: readonly [PublishBar, ...PublishBar[]] };

/** Takes the handle, a call's context and what was weighed, and answers whether it may be published at this instant. It
 *  waits for nothing, so it is asked again in the turn that places the entry, and before each part of a file is put in
 *  public. Every other judgment here of what may be published, a filing's `bars` among them, is this one's.
 *
 *  It never says that something may where any question under it could not be answered, but for what `senderUntold`
 *  says. Of a response whose sender withdrew it nothing may go but that one was withdrawn, and that only once a member
 *  has recorded it and while it stands (rule: whether its sender withdrew a response). A document deleted as unlawful
 *  to hold may not; a receipt, which states none, is not held back by it. `clearEntry` of `slice/public-docket` judges
 *  it again. How the filing stands it doesn't judge (`filingFor`, `entryMoved`), nor whose act the placing is, nor
 *  whether the project is a counsel matter. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const mayPublish: (docket: Docket, ctx: CallContext, weighed: WeighedToPublish) => MayPublish = mayPublishImpl;

/** Takes the handle, a call's context and a filing weighed as a receipt, and answers whether a receipt is for it as things
 *  stand: it names a private person or tells of a home what is not to be shown, or a whole copy of a standard whose text
 *  isn't known to be free is in it (rule: a standard that is sold). `null` where it does neither of the first and nobody
 *  can tell of the last until a member has looked: a receipt is not fitting then. `false` too of what the call sees no
 *  more, and of a filing that states nothing. What bars one that is fitting `mayPublish` says. It waits for nothing. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export const receiptFits: (docket: Docket, ctx: CallContext, weighed: WeighedToPublish) => boolean | null =
  receiptFitsImpl;

/** What is known of the text of a standard that isn't known to be free in a document: `heldBack`, whether a published
 *  case would hold the document to the passages relied on, for what the team published of it already too; and `whole`,
 *  whether a whole copy of one is in it, or by a member's word is made up with what its sender has there. Each is `null`
 *  where it can't be told and no member's word answers, and `lookWith` then names what is opened with it, of what the
 *  sender has there, or, once a team's own file is answered for, of what the team published of the case; `lacking` is the
 *  mark of what is public there and left out, since nobody can open it, the same for the same files, `null` for nothing.
 *  The first two are `false` where the team never held such a standard. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type SoldTextKnown = {
  readonly heldBack: boolean | null;
  readonly whole: boolean | null;
  readonly lookWith: readonly Id<string>[];
  readonly lacking: Sha256Hex | null;
};

/** Takes documents that are held, each with whether its own file would go, or a copy of it, and with whose it is: the
 *  team's, on the docket of that `case`; or an outsider's, `sentHere` giving the documents of theirs that are public
 *  there, one expunged since too (rule: a standard that is sold). It answers what is known of each now, in that order. It waits for nothing, so
 *  that what is weighed is judged anew in the turn that places it; each asking reads again the words of what it is asked
 *  of and, where one shares a line with a standard, of what is public there and of each free norm held. It applies no sight: the docket asks of nothing that
 *  the call may not see, and shows a member of `lookWith` what they may see. */
export type SoldTextReader = (
  documents: readonly ({ readonly document: Id<string>; readonly itself: boolean } & (
    | { readonly case: Id<"CASE"> }
    | { readonly sentHere: () => readonly Id<string>[] }
  ))[],
) => readonly SoldTextKnown[];

/** What tells of a standard's text in documents is already registered. */
export type SoldTextsRegistered = "sold_texts_registered";

/** Takes the handle and what tells of a standard's text in documents, and registers it; there is one. It is for
 *  `slice/case-checks`, so that a docket and a case go by one judgment. Until it is registered nothing can be told, so no
 *  document goes but a reaction's. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export const registerSoldTexts: (docket: Docket, reads: SoldTextReader) => Outcome<true, SoldTextsRegistered> =
  registerSoldTextsImpl;

/** What is told of a member's look that a filing waits for (`standard_not_looked_for`):
 *  - `said_before`: a member's word on this file, given on none that the call may not see, doesn't answer: it wasn't of
 *    just the files that are to be opened now, or another standard was declared since;
 *  - `each_alone`: a word is wanted on each file of `lookWith` by itself, and none on this one;
 *  - `one_not_yours`: another file is to be opened too, public there, which the call may not see in the record, so that
 *    its word can't answer: a member who may see them all gives it. Which file it is isn't told;
 *  - `one_nobodys`: another file of theirs is public there that nobody can open now, so the word is of the others, given
 *    with `lookLacking`, and none that was given without just the same files answers. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type LookTold = "said_before" | "each_alone" | "one_not_yours" | "one_nobodys";

/** A filing as it stands now, for the package that writes its entry: what it states, `null` where that was expunged or
 *  the call isn't told it (rule: who sees a filing), the id of a filing it stands in place of that the call may not see
 *  being `null`; the document in force, `null` too for one that a purge took; how it stands, and how it stood when
 *  read; whether the docket owes it; and when it was last placed, received, listed as withdrawn, declined or taken
 *  back, `null` for never, whatever became of that since. */
export type FilingNow = {
  readonly filing: FilingId;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly project: Id<string>;
  readonly kind: FilingKind;
  readonly states: FilingStated | null;
  readonly document: InformationId | null;
  readonly stands: FilingStands;
  readonly seen: FilingSeen;
  readonly owed: boolean;
  readonly endedAt: Instant | null;
};

/** Takes the handle, a call's context and a filing, and returns it as it stands now, or refuses one the call may not
 *  see (rule: who sees a filing). It gives words to no call that may not see the document they are said on. It waits
 *  for nothing. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const filingFor: (docket: Docket, ctx: CallContext, filing: string) => Outcome<FilingNow, FilingUnknown> =
  filingForImpl;

/** A filing that waits for an owner: its place in the order they were filed, which is shown to nobody; the filing, its
 *  kind and the edition; who it is from, by name, `null` where that was expunged or isn't told, and for a kind that has
 *  none; since when; whether the docket owes it, or a member only chose to have it in public; what keeps it from being
 *  placed; and the day its sender withdrew it, as `FilingShown` has it. */
export type FilingDue = {
  readonly position: DocketPosition;
  readonly filing: FilingId;
  readonly kind: FilingKind;
  readonly edition: number;
  readonly from: string | null;
  readonly since: Instant;
  readonly owed: boolean;
  readonly bars: readonly PlacingBar[];
  readonly withdrawn: EntryDay | null;
};

/** Takes the handle, a call's context, a case, a position to read after (`null` for the start) and a limit, and answers
 *  the filings on it that wait for an owner, in the order they were filed: each the docket owes, one that is being
 *  placed too, and each other that is to be placed. One that is barred, or whose sender withdrew it, is among these all
 *  the same, saying so (rule: how a filing stands). One the call may not see is left out (rule: who sees a filing).
 *  Whether the caller owns the project is the caller's package's to judge. A case not published has none. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export const filingsOwed: (
  docket: Docket,
  ctx: CallContext,
  of: Id<"CASE">,
  after: DocketPosition | null,
  limit: number,
) => Promise<{ readonly items: readonly FilingDue[]; readonly next: DocketPosition | null }> = filingsOwedImpl;

/** What became of a filing's entry, by the placing's id: an owner signed it, over the filing as `seen` says it stood,
 *  and it goes on; it stopped, so that the filing stands as it did before; or the public docket took it, whole, as a
 *  receipt or as a response withdrawn on a day, under a number, by the owner who signed it, with the session that
 *  delivered it, whoever finished it. The placing, the owner and the session are each `null` where a team's copy put
 *  back lacks that. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type EntryDid =
  | ({ readonly placing: Id<"DPLC"> } & (
      | { readonly did: "going_on"; readonly seen: FilingSeen }
      | { readonly did: "stopped" }
    ))
  | ({
      readonly placing: Id<"DPLC"> | null;
      readonly entry: number;
      readonly by: Actor | null;
      readonly session: SessionId | null;
    } & ({ readonly did: "placed" | "received" } | { readonly did: "withdrawal_listed"; readonly day: EntryDay }));

/** Takes the handle, the open transaction of the package that places entries, which it joins, a filing and what became
 *  of its entry, and keeps it, so that the filing says it in the commit in which that happened; or refuses, and the
 *  caller's commit then keeps nothing. Going on is refused for a filing that changed since `seen`, or that is settled
 *  or kept to the record. That an entry stopped which isn't the one going on changes nothing, nor does the same said
 *  twice. That the entry was placed, in any of the three ways, is said once the public docket has it: said before, it
 *  is a defect and throws. It is the only way a filing comes to stand so. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:343836 — A write over a stale base is never silently applied
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const entryMoved: (
  docket: Docket,
  tx: Transaction,
  filing: FilingId,
  did: EntryDid,
) => Outcome<true, FilingUnknown | FilingMoved | FilingSettled> = entryMovedImpl;

/** How a filing fits an entry of the public docket: all that the entry carries is as the filing stated it (`as_stated`);
 *  what is held of it is, and the rest is gone, as words expunged, or as the day of a withdrawal that no member has
 *  recorded anew in a team's copy put back, or isn't kept, as whether a standard stood in the document of one listed as
 *  received (`as_far_as_held`); or it rests on the entry's document, or states what that
 *  says, and is otherwise in something else, as where it was restated and the copy doesn't tell (`stated_otherwise`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type FilingFits = "as_stated" | "as_far_as_held" | "stated_otherwise";

/** Takes the handle, a call's context, a case and the number of an entry of its public docket, and answers which filing
 *  says that this entry lists it, `null` for none; and, where none does, each filing that it may list, in the order
 *  they were filed: of its kind, or any with a sender for a receipt, and waiting for an owner as the entry was placed.
 *  They are compared by what each stated then: its document, by which one the public docket has that the entry brought;
 *  where that came from, if the filing states it; the edition; for what came from outside, the day and whom it is from;
 *  for a reaction, an outcome and a disclosure, the words; for a response withdrawn, the day of that. For the package that places entries, over a team's copy put back that
 *  doesn't tell what an entry lists. An entry that lists no filing, or isn't there, has none. It waits for nothing.
 *  Internal: it leaves out no filing that the call may not see. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
export const filingsFitting: (
  docket: Docket,
  ctx: CallContext,
  of: Id<"CASE">,
  entry: number,
) => {
  readonly listed: FilingId | null;
  readonly fit: readonly { readonly filing: FilingId; readonly fits: FilingFits }[];
} = filingsFittingImpl;

/** Stops the entry being placed of a filing whose words are expunged, in the open transaction of that expunging, which
 *  it joins: it takes every word of the filing from what it holds, and every plain digest over any of them, by which
 *  they could be found by trying, and says by `entryMoved` that the entry stopped. One that the public docket has
 *  already is not stopped. It is called for every filing whose words are expunged, also one of which no entry is being
 *  placed, so that what is still held of any that stopped goes as well, though another was placed since. A throw undoes
 *  the whole act, and nothing is expunged. */
export type StopsPlacing = (tx: Transaction, filing: FilingId) => void;

/** What stops placings is already registered. */
export type PlacingsRegistered = "placings_registered";

/** Takes the handle and what stops a filing's entry, and registers it; there is one. It is for `slice/docket-signing`,
 *  so that no word of an expunged filing is left in an entry under way. Until it is registered no filing is being
 *  placed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const registerPlacings: (docket: Docket, stop: StopsPlacing) => Outcome<true, PlacingsRegistered> =
  registerPlacingsImpl;

// ---- removing what may not be held ----

/** Something held here that may be expunged: all that a filing states and stated, every reason given on it but why
 *  something of it was expunged, the notes of its marks of pressure, and the suggestion it was taken up from; or those
 *  notes alone. A suggestion that nobody took up, and why a claim was set aside, are `slice/docket-inbox`'s to
 *  expunge. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  { readonly at: "filing"; readonly filing: string } | { readonly at: "pressure"; readonly filing: string };

/** Nothing is held at a place named, or the call may not see it. */
export type NothingThere = "nothing_there";

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes, in the open transaction of an expunging, which it joins, a filing whose words go, and on what ground, by whom
 *  and when; and takes with it, on the same ground and in the same name, what is held elsewhere of what the filing was
 *  made from, leaving a tombstone. `hold` is what the litigation hold's check answered, by which that is expunged too
 *  (`expunge` of `kernel/store`): asked of the document the filing was filed on, where all its words were said on that
 *  one, else of the whole store. It is called for every filing whose words are expunged, once each, whatever that was
 *  made from, after the words here are gone and before the commit. It awaits nothing. A throw undoes the whole act,
 *  here and there, and nothing is expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type FilingExpunged = (
  tx: Transaction,
  gone: {
    readonly filing: FilingId;
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: HoldAnswer;
  },
) => void;

/** What is called as a filing is expunged is already registered. */
export type FilingExpungedRegistered = "filing_expunged_registered";

/** Takes the handle and what is called as a filing is expunged, and registers it; there is one. It is for
 *  `slice/docket-inbox`, which gives up the suggestion the filing was taken up from in the same commit, and which
 *  registers it as it starts, before any call is served. Until it is registered, expunging a filing that the assistant
 *  had suggested throws and removes nothing, so that no suggestion is left standing in silence; any other filing is
 *  expunged as ever. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const registerFilingExpunged: (
  docket: Docket,
  expunged: FilingExpunged,
) => Outcome<true, FilingExpungedRegistered> = registerFilingExpungedImpl;

/** Takes what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, by whom
 *  and when, and of a filing why, which stays and is told to whoever may read the filing: so the reason repeats nothing
 *  of what goes, and one that begins with a web address is refused (`TextMalformed`). Of a filing it takes every other
 *  word, those the caller isn't told too. A filing keeps its id, its case, its edition, its kind and how it stood; and
 *  of what it stated only whether it was from the subject, a holder
 *  or another, never the name, the day it came and the arrival it came by, by which a withdrawal of its sender's is
 *  still known, where it was to go, and whether it contested the edition. One not yet settled can then only be stated
 *  anew, taken back or, where it was not kept to the record alone, declined as `expunged`, but for a response whose
 *  sender's withdrawal stands (`declineFiling`), whose entry that says so may still be placed; and one the docket owes
 *  is owed until then, so that no response of the subject's ends without an owner's act. One being placed stops in the
 *  same commit, unless the public docket has its entry already, and its words are taken from what was to be placed
 *  (`registerPlacings`); the suggestion it was taken up from goes in that commit too (`registerFilingExpunged`). It
 *  reaches the team's record alone, never the public docket, and not the document, which `intake/withholding` expunges:
 *  where one is removed there that a public entry still carries, the owners are told by `slice/docket-signing`. It
 *  answers the inbox item that each filing was sent as, which may still hold the same words, and which `intake/inbox`
 *  expunges. Under a litigation hold the confidential ground waits, and the other three go on: under one that
 *  covers the document filed on, where all that goes was said on that one, and else under any in the team. It asks for
 *  the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const expungeFromDocket: Op<
  {
    readonly places: readonly ExpungedPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly stillInInbox: readonly InboxId[] },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromDocketImpl;

// ---- for the packages above ----

/** A position in a feed of the docket's. Positions only increase. */
export type DocketPosition = Branded<number, "DocketPosition">;

/** Something done here that others act on: a filing contests an edition, or no longer does, having been restated or
 *  taken back; or a filing is marked as pressure, or no longer is. With the case, its project, the edition and the
 *  filing. It names no member. */
// canon:3r4djs — How responses are found and placed after publication
// canon:2ch1t7 — Pressure is evidence
export type DocketMoved = {
  readonly position: DocketPosition;
  readonly at: Instant;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly project: Id<string>;
  readonly filing: FilingId;
} & (
  | { readonly happened: "contests"; readonly stands: boolean }
  | { readonly happened: "pressure"; readonly kind: PressureKind | null }
);

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was done since, in
 *  order: by it `slice/reevaluation` raises the edition's findings for re-evaluation while a contest `stands`, and
 *  `slice/litigation-holds` offers a hold, asking `pressureOf` whose mark it is. What an entry does in public, a
 *  withdrawal above all, is in the published record's own feed. Internal: it applies no sight. */
// canon:3r4djs — How responses are found and placed after publication
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const docketMovedAfter: (
  docket: Docket,
  after: DocketPosition | null,
  limit: number,
) => { readonly moved: readonly DocketMoved[]; readonly next: DocketPosition | null } = docketMovedAfterImpl;

/** Takes the handle, a call's context and a filing, and returns every mark of pressure put on it or taken off it, the
 *  latest first, with the case and its project; or refuses one the call may not see. The first says how it stands: a
 *  kind, or `null` for none. On a filing taken back it is pressure no more. It waits for nothing. */
// canon:2ch1t7 — Pressure is evidence
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const pressureOf: (
  docket: Docket,
  ctx: CallContext,
  filing: string,
) => Outcome<
  {
    readonly case: Id<"CASE">;
    readonly project: Id<string>;
    readonly marks: readonly (Omit<Pressure, "kind"> & { readonly kind: PressureKind | null })[];
  },
  FilingUnknown
> = pressureOfImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold covered it or could not be asked, in order, for the package that keeps the holds: `over` is
 *  what the hold was asked of, by which its placers are found, `null` for the whole store. The suggestion that went
 *  with a filing is told by this alone. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const docketExpungedUnderHold: (
  docket: Docket,
  after: DocketPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DocketPosition;
    readonly filing: FilingId;
    readonly project: Id<string>;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DocketPosition | null;
} = docketExpungedUnderHoldImpl;

/** Takes the handle, and returns the reader the composition root gives `intake/withholding` (`registerRestingReader`)
 *  of what rests here on documents about to be limited to some projects: each filing on one, or that was on one before
 *  a redacted copy took its place, that no member has taken back, since limiting its document would take it out of the
 *  sight of everybody else, the subject's own response among them. What the published record carries is
 *  `slice/publication`'s to say. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: (docket: Docket) => RestingReader = restingReaderImpl;
