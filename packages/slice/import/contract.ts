// The contract of `slice/import`: another team's published case as this team stands to it. It shows members each case
// and edition held, how its findings recreated, whether any was accepted or is flagged, and what was done to it. A
// member may accept what recreated, by a reasoned act, so that the team's own questions may rest on it, keep or
// withdraw that acceptance after its publisher moved, flag an issue on it, and have removed what may not be held.
//
// The editions themselves, their files, their check and what their publisher did are kept by `slice/import-keeping`,
// beneath; what everybody else uses of it is passed on here. How a case is brought in, the watch of a publisher's
// docket and what members are told of either are `slice/import-arrivals`'s, above. An edition set against this team's
// own bar and lens, and a project's own redoing of the work, are `slice/import-lens`'s, above; what a finding accepted
// is worth to a question is `slice/question-reading`'s.
//
// Recreating shows a case intact and consistent, never true. Nothing here gives a case a strength or a mark of trust,
// and nothing is ever sent to the team that published.
//
// It lives in the meaning scope, team-wide: what is imported is seen by every member. A flag answers a call that sees
// no work of the team's citing what it is on (`Flag`) as though it had never been made. Of a project the caller may not
// see nothing is told, not even that words of its were removed with an edition. A refusal that names something with no
// id tells it as a fact (`RefusalFact`).

import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  ExpungeGround,
  FilesUnavailable,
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
import type { CreditLevel, FrozenStrength } from "@civicsmith/slice-basis";
import type { CaseDocument, FindingRole } from "@civicsmith/slice-case-document";
import type { AcceptedWork, CaseLeg } from "@civicsmith/slice-case-facts";
import type { Manifest } from "@civicsmith/slice-case-judging";
import type {
  Caveat,
  CheckInHand,
  EditionGone,
  EditionInHand,
  EditionRefused,
  FiledAlready,
  FindingAsked,
  FindingMark,
  Gap,
  ImportedAsked,
  ImportedEditionId,
  ImportedFindingId,
  ImportedFindingRef,
  ImportedFindingUnknown,
  ImportedMaterial,
  ImportedRef,
  ImportId,
  ImportPage,
  ImportsHeld,
  ImportsHeldWriter,
  ImportUnknown,
  MarkCounts,
  MaterialTaken,
  NotYetChecked,
  OutcomeInHand,
  PositionMalformed,
  PublisherMove,
  PublisherSays,
  PublisherShown,
  PublisherStanding,
  RegistrationRefused,
  TextLost,
  Words,
} from "@civicsmith/slice-import-keeping";
import type { AcceptedFindingReader, QuestionReading } from "@civicsmith/slice-question-reading";
import type { FindingCheck } from "@civicsmith/tool-case-checker";

import {
  acceptancesRaised as acceptancesRaisedImpl,
  acceptedFindings as acceptedFindingsImpl,
  acceptedWork as acceptedWorkImpl,
  workNamed as workNamedImpl,
} from "./src/acceptances.ts";
import {
  acceptImported as acceptImportedImpl,
  clearFlag as clearFlagImpl,
  editionNamed as editionNamedImpl,
  editionsOfDocument as editionsOfDocumentImpl,
  expungeImported as expungeImportedImpl,
  fileMaterials as fileMaterialsImpl,
  flagImported as flagImportedImpl,
  IMPORT_PACKAGE as IMPORT_PACKAGEImpl,
  importedCase as importedCaseImpl,
  importedCases as importedCasesImpl,
  importedEdition as importedEditionImpl,
  importedEditions as importedEditionsImpl,
  importedFindings as importedFindingsImpl,
  importedReasons as importedReasonsImpl,
  importHistory as importHistoryImpl,
  keepAcceptance as keepAcceptanceImpl,
  withdrawAcceptance as withdrawAcceptanceImpl,
} from "./src/declare.ts";
import {
  importChangesAfter as importChangesAfterImpl,
  importsExpungedUnderHold as importsExpungedUnderHoldImpl,
  movesOf as movesOfImpl,
  registerArrivals as registerArrivalsImpl,
  registerPublisherWordsCopied as registerPublisherWordsCopiedImpl,
  registerWrittenOn as registerWrittenOnImpl,
} from "./src/handle.ts";
import { outcomesAccepted as outcomesAcceptedImpl } from "./src/outcomes.ts";
import { IMPORT_READINGS as IMPORT_READINGSImpl } from "./src/readings.ts";
import { importedDocument as importedDocumentImpl } from "./src/reads.ts";
import { startImport as startImportImpl } from "./src/start.ts";
import { noteAct as noteActImpl } from "./src/telling.ts";

// ---- what is held, passed on ----

export type {
  AddressOfTheCase,
  BringInto,
  Caveat,
  CheckInHand,
  CheckItem,
  CheckList,
  DeletedThere,
  EditionExpunged,
  EditionGone,
  EditionInHand,
  EditionNotHeld,
  EditionRefused,
  EditionUnplaced,
  EntryKey,
  FiledAlready,
  FileOverLimit,
  FindingAsked,
  FindingMark,
  Gap,
  GapKey,
  ImportedAsked,
  ImportedCalculation,
  ImportedEditionId,
  ImportedFindingId,
  ImportedFindingRef,
  ImportedFindingUnknown,
  ImportedMaterial,
  ImportedRef,
  ImportId,
  ImportPage,
  ImportUnknown,
  KeysUncompared,
  MarkCounts,
  MaterialTaken,
  NotCome,
  NotYetChecked,
  OnlyListed,
  PartLacking,
  PositionMalformed,
  PublisherMove,
  PublisherSays,
  PublisherShown,
  PublisherStanding,
  RegistrationRefused,
  SignatureNotHeld,
  TakenFromEdition,
  TextLost,
  Words,
  WordsExpunged,
} from "@civicsmith/slice-import-keeping";
export {
  IMPORT_ID,
  IMPORT_LIMITS,
  IMPORT_PAGE_MAX,
  IMPORTED_EDITION_ID,
  importedCalculations,
  importedCheck,
  importedGaps,
  importedMaterials,
} from "@civicsmith/slice-import-keeping";

// ---- binding ----

/** What import declares to the store and to ops: its name, the meaning scope, its tables, its id kinds, of which it
 *  gives none, and its dependencies. Its tables hold the acts of members on what is imported, each case's history, and
 *  the feeds. All are exported, but the last position of each feed and the secret that positions are sealed under, which
 *  never are. None tells who gave this team anything, so none is a source's; and none is made from others. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_PACKAGE: PackageDeclaration<MeaningScope> = IMPORT_PACKAGEImpl;
/** What import's rows name, for an export: nothing. The files of a case are named by the rows of
 *  `slice/import-keeping`. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_READINGS: OwnerReadings = IMPORT_READINGSImpl;

/** Import's handle, given by the composition root to the packages that depend on it. */
export type Importing = Branded<object, "Importing">;
/** The hold by which `slice/import-arrivals` and `slice/import-lens` say here what they did, and fill the two slots
 *  below. The composition root gives it to those two and to no other. */
export type ImportHold = Branded<object, "ImportHold">;

/** What import is given at startup: its store handle; its holds on ops and on the record, of which it asks whether the
 *  call sees a document (`editionsOfDocument`); what is held, to be read and written; the handles of capture (whether a
 *  document filed is held yet) and question reading; the readers of the contribute capability and of the lawful demands
 *  this team's jurisdiction profiles list; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ImportStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly held: ImportsHeld;
  readonly writing: ImportsHeldWriter;
  readonly capturing: Capturing;
  readonly reading: QuestionReading;
  readonly contribute: ContributeReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what import is given; registers with question reading the reader of accepted findings (`acceptedFindings`),
 *  and with `slice/import-keeping` what it does as it is told of a change (`ImportsHeldTold`); provides every op below;
 *  and returns the handle and the hold, or refuses. Called once by the composition root, at startup, which then starts
 *  `slice/import-arrivals` and `slice/import-lens`; each fills its slot.
 *
 *  **As it is told,** in the same commit, it has an act that judges an edition reached read it again (`EditionSeen`),
 *  and writes the case's history and the feed (`importChangesAfter`). Where the publisher's pages alone read otherwise,
 *  which is no act of anybody's, it writes in neither (`publisher_read` of `ImportsHeldChange`), or, of the publisher's
 *  word on itself, its stake or what it took from the edition, in the feed alone (`publisher_said`). As a check ends it suspends the
 *  acceptances of what did not recreate, and brings back those it had suspended of what recreated again. Of a document
 *  gone while a litigation hold stood it tells the package that keeps the holds.
 *
 *  Every op that looks admits a member's session and the assistant, which may read what is imported and says whose it
 *  is; every authored op, a session of a member who holds contribute; and no machine. No other class of caller is
 *  admitted to any. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:97q32s — A member authors every transition that binds
export const startImport: (
  start: ImportStart,
) => Outcome<
  { readonly importing: Importing; readonly within: ImportHold },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startImportImpl;

/** The slot is filled already: one of the two that the hold fills, or, of what empties copies, that package's own. */
export type ImportSlotFilled = "import_slot_filled";
/** Removes, in the transaction given, every word that another package holds as written on an edition, leaving a
 *  tombstone for each, on the ground and under the answer of the hold it is given, in the member's name; or answers the
 *  refusal, and all is undone. It applies no sight: a hidden project's words go too, and no answer of `expungeImported`
 *  tells of them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type WrittenOnEdition = (
  tx: Transaction,
  edition: ImportedEditionId,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => GroundIncomplete | HoldInPlace | HoldUnknown | null;
/** Takes the hold and what removes the words that package keeps on an edition, and registers it; there is one. Until it
 *  is, no edition is expunged: the act is then a defect and throws, since words would be left. Where it throws, the
 *  whole expunging is undone. */
export const registerWrittenOn: (hold: ImportHold, removes: WrittenOnEdition) => Outcome<true, ImportSlotFilled> =
  registerWrittenOnImpl;
/** What `slice/import-arrivals` answers and does here. `watched` answers whether an imported case's docket is watched by
 *  any member, and `awaited` whether a new check of an edition was asked for and waits until its publisher's keys are
 *  read, when it reads as being checked: every member may know either, so neither takes a context. `checked` is told, in
 *  the transaction in which a check of an edition ends, that it ended, as `checkOutcome` then has it. `forgets` removes,
 *  in the transaction in which what a publisher says of itself is expunged, those words from whatever is being brought in
 *  of that case. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type ArrivalsAbove = {
  readonly watched: (imported: ImportId) => boolean;
  readonly awaited: (edition: ImportedEditionId) => boolean;
  readonly checked: (tx: Transaction, edition: ImportedEditionId) => void;
  readonly forgets: (tx: Transaction, imported: ImportId) => void;
};
/** Takes the hold and those four, and registers them; there is one set. Until it is, no case reads as watched and no
 *  check as asked for, and what a publisher says of itself is not expunged: that act is then a defect and throws, since
 *  words would be left. Where one of them throws, so does what asked, and a check's end or an expunging is undone. */
export const registerArrivals: (hold: ImportHold, above: ArrivalsAbove) => Outcome<true, ImportSlotFilled> =
  registerArrivalsImpl;
/** Empties, for good, every copy that one package made of what a publisher is named by and says of itself, as an
 *  approved file does that prints its identity, its stake and its case: on the ground given, as the act of the member
 *  whose context it is given, that package asking of each copy's own litigation hold. `edition` is `null` for what the
 *  publisher says of itself, which is of the case and of no edition: every copy of that goes, whichever edition of the
 *  case it was made for. What is gone already it passes over. A refusal names only what the caller may know of. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type PublisherWordsCopied = (
  ctx: CallContext,
  of: { readonly imported: ImportId; readonly edition: ImportedEditionId | null },
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>;
/** Takes the handle, a package's name and what empties its copies, and registers it; there is one for each package.
 *  `expungeImported` asks each before it removes an edition whole or what a publisher says of itself, once it has judged
 *  that this may go: the first that refuses stops the whole with its code, and nothing is removed here. It asks each
 *  once more after, for a copy made between the two, and then all of them, though one refuses or throws, and answers
 *  what each left (`CopiesLeft`). The same act given again goes on from wherever it stopped, and of what is gone here
 *  already it asks each again, whatever hold stands on what is held here. Of an edition brought in again after it went,
 *  each is asked by the id of every one of its number, those gone too. A package registered judges by `workNamed`, in
 *  the transaction that makes a copy, that what it copies is still held: a copy made after the last asking would never
 *  be emptied. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const registerPublisherWordsCopied: (
  importing: Importing,
  name: string,
  empty: PublisherWordsCopied,
) => Outcome<true, ImportSlotFilled> = registerPublisherWordsCopiedImpl;

/** Copies of what is gone here that a package did not empty: the package, by the name it registered under; why, a hold
 *  that keeps them or could not be asked, or `null` where the package failed and what it left isn't known; and the items
 *  it named. The same act given again asks it once more. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8ghvb1 — Undetermined is a first-class answer
export type CopiesLeft = {
  readonly package: string;
  readonly why: HoldInPlace | HoldUnknown | null;
  readonly items: readonly Id<string>[];
};

// ---- shared by the ops ----

/** What the act judges has changed since the member read it (`EditionSeen`): a file was added, the check came out
 *  otherwise, somebody accepted something, a flag the member may see was raised or cleared, or the publisher's docket
 *  or pages brought something, how the key of one of its entries stands and what it took from the edition among it.
 *  Nothing is written: they read it again. A flag they may not see never causes it. */
// canon:343836 — A write over a stale base is never silently applied
export type EditionMoved = "edition_moved";
/** A text is blank, longer than its bound (`IMPORT_LIMITS`), or can't be held as it was typed; or it is a reason that
 *  nothing could cut later and begins with a web address, that of an expunging or of filing a case's documents, before
 *  which a word is put. It is never cut. Facts tell which text (`field`) and, of one too long, its `size` and the
 *  `bound`. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";
/** An edition as it stood when a member read it, opaque: given back with an act that judges it, so that nobody accepts
 *  what they were not shown. It is made for the member who read it, and takes in no flag that they may not see. */
// canon:343836 — A write over a stale base is never silently applied
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export type EditionSeen = Branded<string, "EditionSeen">;

// ---- what is held ----

/** An edition as a list shows it: which, with its own id; whether it is shown to be that team's; the title its signed
 *  text gives; its signed text's and manifest's digests; who brought it in, when and from what address; how its
 *  findings came out; whether any is accepted, or flagged by an open flag that the call may see; and how it stands
 *  with its publisher. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export type EditionListed = ImportedRef & {
  readonly id: ImportedEditionId;
  readonly shown: PublisherShown;
  readonly title: string;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly broughtBy: Actor;
  readonly broughtAt: Instant;
  readonly from: string | null;
  readonly marks: MarkCounts;
  readonly accepted: boolean;
  readonly flagged: boolean;
  readonly publisher: PublisherStanding;
};
/** An imported case as a list shows it: its id; the team it names as its publisher, by its slug, and the name its
 *  newest edition here was published under, which nobody signed; the other team's id of the case; its newest edition,
 *  `null` where every one was expunged; how many are held; those expunged; whether
 *  its docket is watched; and the other imported cases of the same team and case, brought in apart because they do not
 *  agree with this one, so that neither is taken for the only one. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export type ImportedCase = {
  readonly imported: ImportId;
  readonly team: TeamSlug;
  readonly displayName: string | null;
  readonly case: Id<"CASE">;
  readonly newest: EditionListed | null;
  readonly editions: number;
  readonly expunged: readonly EditionGone[];
  readonly watched: boolean;
  readonly disagreesWith: readonly ImportId[];
};
/** Takes a position (or `null`) and a limit, and answers the imported cases, the one with the latest edition brought in
 *  first. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const importedCases: Op<
  { readonly after: string | null; readonly limit: number },
  ImportPage<ImportedCase>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = importedCasesImpl;
/** Takes an imported case and answers it. */
export const importedCase: Op<{ readonly imported: string }, ImportedCase, ArgumentsMalformed | ImportUnknown, "look"> =
  importedCaseImpl;
/** Takes an imported case, a position (or `null`) and a limit, and answers its editions held, newest first. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const importedEditions: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<EditionListed>,
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
> = importedEditionsImpl;
/** An imported edition as its page shows it: as listed; what the publisher says of itself, or `null` where that was
 *  never read; how the check was run, `null` until it is checked; the source's bar, said to be that team's and never
 *  this one's; its lens; the flags on the edition as a whole that the call may see; whether it is being checked now;
 *  and how it stands, for an act that judges it.
 *
 *  The check shows the case intact and consistent, and never that it is true: `limit` says so, and its type does not
 *  let it be left out. */
// canon:renb8p — Recreating is not endorsing
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:5ph26k — A case has no strength of its own
// canon:nzqapm — Import, recreation and acceptance
export type EditionShown = EditionListed & {
  readonly says: PublisherSays | null;
  readonly check: CheckInHand | null;
  readonly sourceBar: CaseDocument["bar"];
  readonly sourceLens: CaseDocument["lens"];
  readonly flags: readonly Flag[];
  readonly checking: boolean;
  readonly limit: "recreating_is_not_endorsing";
  readonly seen: EditionSeen;
};
/** Takes an edition, or a case with `null` for its newest edition held, and answers it. */
// canon:renb8p — Recreating is not endorsing
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const importedEdition: Op<
  { readonly imported: string; readonly edition: number | null },
  EditionShown,
  ArgumentsMalformed | EditionRefused,
  "look"
> = importedEditionImpl;
/** An imported finding as it is shown: what a leg names; its key in the document; its claim and role; its strength as
 *  the edition published it, which nothing here changes, and `null` for one beneath, of which an edition publishes
 *  none; its mark; whether the edition is shown to be that team's; what the checker says of it, `null` until it is
 *  checked, its standing to the source's own bar among it; how many things it lacks or leaves unshown, of its own, of
 *  the case's and of what lies beneath it, which an acceptance must state, with the first of them, twenty at most
 *  (`importedGaps` reads all); its latest acceptance, withdrawn or not, or `null` where it was never accepted; the
 *  flags on it that the call may see, open and cleared; and, of the documents it or one beneath it rests on, those its
 *  publisher took from the edition since (`TakenFromEdition`), each by its fingerprint and by what shows it
 *  (`MaterialTaken`). Its mark, its strength and its acceptance change in nothing by that: the check is of the copy
 *  held here, which loses nothing by it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
export type ImportedFinding = {
  readonly ref: ImportedFindingRef;
  readonly key: string;
  readonly role: FindingRole | "beneath";
  readonly claim: string;
  readonly published: FrozenStrength | null;
  readonly mark: FindingMark;
  readonly shown: PublisherShown;
  readonly check: FindingCheck | null;
  readonly gaps: { readonly all: number; readonly first: readonly Gap[] };
  readonly acceptance: Acceptance | null;
  readonly flags: readonly Flag[];
  readonly taken: readonly MaterialTaken[];
};
/** Takes an edition, a position (or `null`) and a limit, and answers its findings and those they rest on, in the case's
 *  order. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const importedFindings: Op<
  { readonly at: ImportedAsked; readonly after: string | null; readonly limit: number },
  ImportPage<ImportedFinding>,
  ArgumentsMalformed | EditionRefused | PositionMalformed,
  "look"
> = importedFindingsImpl;
/** One reason (leg) of an imported finding: its place among the finding's, from 0, by which a statement of this team's is
 *  applied to it (`applyOwnStatement` of `slice/import-lens`); what its publisher states of it, with the words it
 *  quotes, which is that team's word and never this one's; where it rests on another finding of the edition, that one,
 *  by its key, its claim and what names it here, and `null` where it rests on none or the edition has none that answers
 *  that question; where it rests on a calculation of the case, the question that one answers, else `null`; how many of
 *  the case's documents it rests on, with the first of them, twenty at most, each with where this team holds it, one
 *  removed here told as that (`importedMaterials` reads all); and those of its documents that the publisher took from
 *  the edition since. Of a document that was removed the signed text's own words stay, as in every read of the edition:
 *  where they may not be held the edition goes whole (`expungeImported`). */
// canon:cz5tcg — Leg
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:tnxf4b — The removal of cited material is never silent
export type ImportedReason = {
  readonly leg: number;
  readonly states: AsData<CaseLeg>;
  readonly finding: { readonly ref: ImportedFindingRef; readonly key: string; readonly claim: string } | null;
  readonly calculates: string | null;
  readonly materials: { readonly all: number; readonly first: readonly ImportedMaterial[] };
  readonly taken: readonly MaterialTaken[];
};
/** Takes an edition, one of its findings or of those they rest on, a position (or `null`) and a limit, and answers the
 *  finding's reasons in the order its publisher gave them, read from the signed text that is held. */
// canon:nzqapm — Import, recreation and acceptance
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const importedReasons: Op<
  {
    readonly at: ImportedAsked;
    readonly finding: FindingAsked;
    readonly after: string | null;
    readonly limit: number;
  },
  ImportPage<ImportedReason>,
  ArgumentsMalformed | EditionRefused | ImportedFindingUnknown | PositionMalformed | TextLost | FilesUnavailable,
  "look"
> = importedReasonsImpl;
/** What an edition's own id leads to: the team that the case names as its publisher, by its slug and the name it goes by,
 *  as `ImportedCase` has them; the edition as a list shows it; and the finding asked for, `null` where none was. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export type EditionNamed = {
  readonly team: TeamSlug;
  readonly displayName: string | null;
  readonly edition: EditionListed;
  readonly finding: ImportedFinding | null;
};
/** Takes an edition by its own id (`EditionListed.id`), which with the finding is all that a leg on one keeps
 *  (`LegTarget`, `imported_finding`); and one of its findings, by the other team's id of its question, or `null`. It
 *  answers which case and edition that is, and the finding as `importedFindings` does. An id that no edition here has
 *  is `edition_not_held`. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export const editionNamed: Op<
  { readonly id: string; readonly finding: string | null },
  EditionNamed,
  ArgumentsMalformed | EditionRefused | ImportedFindingUnknown,
  "look"
> = editionNamedImpl;
/** Takes an edition not `shown` to be the named team's, or whose filing stopped as the member it was done for left, and
 *  a reason, and has its documents filed with capture all the same, in the caller's name. Each says in its provenance
 *  that whose the edition is was not shown. Rung: reasoned. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:bdshj6 — A package from another team proves integrity, not authorship
export const fileMaterials: Op<
  { readonly at: ImportedAsked; readonly reason: string },
  { readonly at: ImportedRef },
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | NotYetChecked | FiledAlready | TextMalformed,
  "authored"
> = fileMaterialsImpl;
/** Takes the handle, the call's context and an edition, and returns its case document, the digest of its signed text and
 *  its manifest, for the edge, which draws the edition as its publisher laid it out: from those facts by the format's own
 *  page (`writeCompleteEdition`), and never from bytes another team wrote. A member's own session alone is given them. */
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export const importedDocument: (
  importing: Importing,
  ctx: CallContext,
  at: ImportedAsked,
) => Promise<
  Outcome<
    { readonly document: CaseDocument; readonly sha256: Sha256Hex; readonly manifest: Manifest },
    NotASession | EditionRefused | TextLost | FilesUnavailable
  >
> = importedDocumentImpl;
/** An edition that a document this team holds came with, or is held as part of: the team it names, by its slug and the
 *  name its case's newest edition here was published under, which nobody signed; the edition; and who has accepted a
 *  finding of it that stands accepted, the first first. */
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export type EditionOfDocument = {
  readonly team: TeamSlug;
  readonly displayName: string | null;
  readonly edition: EditionListed;
  readonly acceptedBy: readonly Actor[];
};
/** Takes a document's id, a position (or `null`) and a limit, and answers the imported editions it belongs to, the
 *  latest brought in first; none for a document of the team's own that no imported case has. A document the call may
 *  not see answers as one that is not held. */
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
// canon:wtjztg — The evidence stays shared, with named exceptions
export const editionsOfDocument: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  ImportPage<EditionOfDocument>,
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = editionsOfDocumentImpl;

// ---- accepting ----

/** An acceptance's id: one for each act, shared by the findings it accepted. */
export type AcceptanceId = Branded<string, "AcceptanceId">;
/** What a member states of the gaps in what they accept, unchecked: which, by name, and in their words what follows
 *  from it. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapStated = { readonly gaps: readonly string[]; readonly says: string };
/** An acceptance of a finding of one edition: whose act and when; their reason; what they say they checked, which stays
 *  inside the team; the gaps they or whoever kept it stated of this finding, each with what it was and the words, among
 *  them that the case is not shown to be the named team's; the gaps found since that nobody has stated; how they are
 *  credited where a case of this team's rests on it, as they chose at the act; and how it stands: in force; suspended,
 *  while a later check says that the finding did not recreate, or its edition is being checked again after that; or
 *  ended by a member's withdrawal, with whose, when and why.
 *
 *  What the publisher does later ends nothing (`PublisherMove`), nor does a gap found by a later check: it is raised
 *  (`raised`, `unstated`) until a member keeps the acceptance, with a reason and the gaps stated, or withdraws it. A
 *  newer edition is raised too once it is brought in beside this one, however it came; one brought in apart raises
 *  nothing. What the publisher takes back is raised no longer, by itself. Accepting makes no finding stronger or
 *  weaker.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none, withdrawn | `acceptImported` | in force |
 *  | in force | a check by which it did not recreate | suspended |
 *  | suspended | a check by which it recreated again | in force |
 *  | in force | `keepAcceptance`, with something raised | in force, that raised no longer |
 *  | in force, suspended | `withdrawAcceptance` | withdrawn |
 *  | any | `expungeImported`, of its edition | gone, but for the line of the history |
 *  | any | `expungeImported`, of its words | as it was, its words answering that they were expunged | */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:av8x9c — Accept
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:a51ta6 — Each team keeps its own accepted body of work
export type Acceptance = {
  readonly acceptance: AcceptanceId;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Words;
  readonly checked: Words;
  readonly gaps: readonly { readonly missing: readonly Gap["is"][]; readonly says: Words }[];
  readonly unstated: readonly Gap[];
  readonly credit: CreditLevel;
  readonly stands:
    | { readonly is: "in_force" }
    | { readonly is: "suspended"; readonly since: Instant }
    | { readonly is: "withdrawn"; readonly by: Actor; readonly at: Instant; readonly reason: Words };
  readonly raised: readonly PublisherMove[];
  readonly kept: readonly { readonly by: Actor; readonly at: Instant; readonly reason: Words }[];
};
/** A finding named did not recreate, and can't be accepted; the items name each. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type DidNotRecreate = "did_not_recreate";
/** The act does not state every gap a finding named has (`Gap`), whether it recreated in part or in full; the items
 *  name each finding. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type GapsUnstated = "gaps_unstated";
/** A finding named is none the edition published as its own, but one those rest on; it has no published strength, and
 *  no leg may take one from it. The items name each. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export type OnlyBeneath = "only_beneath";
/** No finding of the edition can be accepted as asked: each did not recreate, has a gap not stated, is only beneath
 *  one, or is accepted already. */
export type NothingAccepted = "nothing_accepted";
/** Why a finding of the edition was not accepted by an act: as its code says; or it was accepted already, or not asked
 *  for. */
export type LeftOut = DidNotRecreate | GapsUnstated | OnlyBeneath | "accepted_already" | "not_asked";
/** What an acceptance answers: how many findings it accepted, and how many of the edition's others were left for each
 *  reason; and which, `IMPORT_PAGE_MAX` of each at most, so that a case accepted whole never hides what was left out.
 *  `importedFindings` shows every one. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type AcceptanceGiven = {
  readonly counts: Readonly<Record<"accepted" | LeftOut, number>>;
  readonly accepted: readonly ImportedFindingRef[];
  readonly left: readonly {
    readonly finding: ImportedFindingRef;
    readonly why: LeftOut;
  }[];
  readonly seen: EditionSeen;
};
/** Takes an edition as the member read it; the findings to accept, or `all`; the gaps stated, for every finding that
 *  has what each names; what they checked, never blank; their reason; and how they are credited, chosen here and
 *  recorded with it; and accepts them for the team in one act. `all` takes every finding the edition published that
 *  recreated, in full or in part, and whose gaps are all stated, and answers which were left and why. A case not shown
 *  to be the team's it names is accepted only by a member who states that. It accepts this edition alone: a later one
 *  is another team's until somebody accepts it. An edition its publisher has withdrawn, or took a document from, as an
 *  entry verified here or its page alone says, can be accepted, by a member who has read that: `seen` is of what they
 *  were shown (`PublisherStanding`), so they are told before the act, and not again. Rung: reasoned. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:f5vcfd — Accepting another team's case
// canon:av8x9c — Accept
// canon:a51ta6 — Each team keeps its own accepted body of work
// canon:e3ayvt — The member accepts what was recreated, with a reason
// canon:qc8z3p — Accept or reject another team's work into our body of work
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:ba6par — The partner team
export const acceptImported: Op<
  {
    readonly at: ImportedAsked;
    readonly seen: string;
    readonly findings: "all" | readonly FindingAsked[];
    readonly gaps: readonly GapStated[];
    readonly checked: string;
    readonly reason: string;
    readonly credit: CreditLevel;
  },
  AcceptanceGiven,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | NotYetChecked
  | EditionMoved
  | ImportedFindingUnknown
  | DidNotRecreate
  | GapsUnstated
  | OnlyBeneath
  | NothingAccepted
  | TextMalformed,
  "authored"
> = acceptImportedImpl;
/** No acceptance of the finding is in force or suspended; the items name each. */
export type NotAccepted = "not_accepted";
/** Takes an edition, the findings or `all`, and a reason, and ends every acceptance of them, whoever gave it. It stays
 *  in the history. A leg that rests on one stays where it is, reads as undetermined, and those who rest on it are told
 *  by the change this writes in the same commit (`importChangesAfter`). Rung: reasoned. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:czthvc — Another team's case
export const withdrawAcceptance: Op<
  { readonly at: ImportedAsked; readonly findings: "all" | readonly FindingAsked[]; readonly reason: string },
  { readonly withdrawn: readonly ImportedFindingRef[] },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | ImportedFindingUnknown
  | NotAccepted
  | TextMalformed,
  "authored"
> = withdrawAcceptanceImpl;
/** Nothing stands raised on an acceptance of the edition, and no gap of one is unstated. */
export type NothingRaised = "nothing_raised";
/** Takes an edition as the member read it, the gaps found since, stated as at acceptance, and a reason, and keeps its
 *  acceptances after what their publisher did or a later check found, which is then no longer raised on them. Rung:
 *  reasoned. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const keepAcceptance: Op<
  {
    readonly at: ImportedAsked;
    readonly seen: string;
    readonly gaps: readonly GapStated[];
    readonly reason: string;
  },
  { readonly at: ImportedRef; readonly seen: EditionSeen },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | EditionMoved
  | NothingRaised
  | GapsUnstated
  | TextMalformed,
  "authored"
> = keepAcceptanceImpl;

/** What stands raised on the acceptances of one edition, for the item that tells of it: the edition; how many findings
 *  stand accepted, and how many of these are suspended; what the publisher did since, oldest first; whether a gap is
 *  unstated; who accepted, the first first; since when the earliest of it stands; and a mark of the last thing raised of
 *  what weighs most: a suspension, else a move of the publisher's, else a gap. So the mark is another once more of that
 *  is raised, and the same while only something that weighs less comes or goes. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export type AcceptancesRaised = {
  readonly edition: EditionInHand;
  readonly accepted: number;
  readonly suspended: number;
  readonly moves: readonly PublisherMove[];
  readonly unstated: boolean;
  readonly acceptedBy: readonly Actor[];
  readonly since: Instant;
  readonly mark: string;
};
/** Takes the hold, a position (or `null`) and a limit, and returns the editions with something raised on an acceptance,
 *  in the order they were brought in, or refuses a text that is no position of this list. Nothing of a flag is in it. */
export const acceptancesRaised: (
  hold: ImportHold,
  after: string | null,
  limit: number,
) => Outcome<ImportPage<AcceptancesRaised>, PositionMalformed> = acceptancesRaisedImpl;

// ---- flagging an issue, and the history ----

/** A flag's id. */
export type FlagId = Branded<string, "FlagId">;
/** A flag: a member's recorded evaluation that names a specific issue with an edition, or with one finding of it; who
 *  raised it and when; and who cleared it, when and why, or `null` while it is open. It is never a machine's, and stays
 *  inside the team, but for a case of this team's that rests on what it is on, which discloses it in these words while
 *  it is open.
 *
 *  It is seen by the member who raised it, and by a call that may see work of this team's that cites the edition, and
 *  see there that it does. That is judged at each read, for a flag cleared as for one open. To any other call there is
 *  no such flag: no read, count, refusal or history says that one was left out. A flag names no project, so whoever
 *  sees one learns nothing of other work that cites the edition. */
// canon:ba6par — The partner team
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
export type Flag = {
  readonly flag: FlagId;
  readonly finding: ImportedFindingId | null;
  readonly issue: Words;
  readonly by: Actor;
  readonly at: Instant;
  readonly cleared: { readonly by: Actor; readonly at: Instant; readonly reason: Words } | null;
};
/** Takes an edition, one of its findings or `null` for the whole, and the issue in the member's words, and flags it. It
 *  stops nothing: what is flagged may be accepted and rested on, with the flag shown to those who may see it (`Flag`).
 *  Its answer doesn't say who they are, or whether any work cites the edition. Nothing tells the other team. Rung:
 *  reasoned. */
// canon:ba6par — The partner team
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:czthvc — Another team's case
export const flagImported: Op<
  { readonly at: ImportedAsked; readonly finding: FindingAsked | null; readonly issue: string },
  Flag,
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | ImportedFindingUnknown | TextMalformed,
  "authored"
> = flagImportedImpl;
/** No open flag that the call may see has the id. */
export type FlagNotOpen = "flag_not_open";
/** Takes an open flag and a reason, and clears it. Any contributing member who sees it may, and it stays in the history.
 *  Rung: reasoned. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export const clearFlag: Op<
  { readonly flag: string; readonly reason: string },
  Flag,
  ArgumentsMalformed | NotASession | CapabilityMissing | FlagNotOpen | TextMalformed,
  "authored"
> = clearFlagImpl;
/** One thing done to an imported case or found of it, for its history. No act of a project's is among them, and none
 *  about a statement applied under this team's own lens, which is said where the statement is (`Weighed` of
 *  `slice/import-lens`). A document expunged is told once for each edition that lost it, with no member where that was
 *  done where it is filed, which `intake/withholding` tells of; which document, `importedMaterials` says. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ImportAct = { readonly at: Instant; readonly by: Actor | null; readonly edition: number | null } & (
  | { readonly did: "brought_in" | "files_added" | "document_added" | "asked_to_check_again" }
  | { readonly did: "checked"; readonly marks: MarkCounts }
  | {
      readonly did: "accepted" | "acceptance_withdrawn";
      readonly findings: readonly ImportedFindingId[];
      readonly reason: Words;
    }
  | { readonly did: "acceptance_kept" | "documents_filed"; readonly reason: Words }
  | { readonly did: "flagged" | "flag_cleared"; readonly flag: FlagId; readonly words: Words }
  | { readonly did: "watch_set" | "watch_ended" }
  | { readonly did: "publisher_moved"; readonly move: PublisherMove }
  | {
      readonly did: "expunged";
      readonly what: ExpungedPlace["at"] | "docket_entry";
      readonly ground: ExpungeGround["ground"];
    }
);
/** Takes an imported case, a position (or `null`) and a limit, and answers what was done to it, newest first.
 *  A flag raised, cleared or expunged that the call may not see is left out, and nothing says so. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:a51ta6 — Each team keeps its own accepted body of work
export const importHistory: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<ImportAct>,
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
> = importHistoryImpl;

/** What `slice/import-arrivals` does to a case that its history tells: that a member asked for a new check of an
 *  edition, set or ended a watch, or expunged the words of an entry of the publisher's docket. */
export type ActAbove = { readonly edition: number | null; readonly by: Actor } & (
  | { readonly did: "asked_to_check_again" | "watch_set" | "watch_ended" }
  | { readonly did: "expunged"; readonly what: "docket_entry"; readonly ground: ExpungeGround["ground"] }
);
/** Takes the hold, the open transaction in which such an act is done, and the act, and writes it in the case's history,
 *  as done now. */
export const noteAct: (hold: ImportHold, tx: Transaction, imported: ImportId, act: ActAbove) => void = noteActImpl;

// ---- removing what may not be held ----

/** What of an imported case is expunged: an edition, whole; one document or observation of it, by the fingerprint the
 *  edition states of it (`ImportedMaterial`), which goes alone, while the edition stays; what a member wrote here: an
 *  acceptance's words, or a flag's issue and the reason it was cleared with (the words of an acceptance are those of
 *  the act that gave it, and of those that kept or withdrew it); or what its publisher's page says of itself. An entry
 *  of its docket is expunged by `expungeDocketEntry`, and the reason of an applied statement by
 *  `expungeAppliedWords` of `slice/import-lens`.
 *  * A document that this team filed is expunged where it is filed (`intake/withholding`): from then on it is answered
 *  here as removed, and it is gone from here a moment after, by a consumer, since no commit spans that package's scope
 *  and this one's. It goes the way that the document went: for good, or, while a litigation hold stands, into a locked copy.
 *  One not filed, since it waits for that, is held back or came altered, is expunged here. One filed that is named
 *  here goes from here at once, and the documents filed of it are answered, for the member to expunge there too. *
 *  Either way it goes from every edition of every case that holds it, in every form (`removeDocument` of
 *  `slice/import-keeping`). No edition brings it in again, and one that comes later says that it lacks it for that
 *  (`NotCome`), but where a member gives the file itself, for that edition (`openBringing` and `completeWith`). The
 *  edition stays, says what was done and on what ground, and is checked again, which says that it lacks the file: it
 *  can no longer be checked whole. An acceptance given before stands, that gap being raised on it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type ExpungedPlace =
  | { readonly at: "edition" }
  | { readonly at: "document"; readonly material: string }
  | { readonly at: "acceptance"; readonly acceptance: string }
  | { readonly at: "flag"; readonly flag: string }
  | { readonly at: "publisher_says" };
/** Nothing is held at the place named, a document that did not come or went before included, or it is a flag that the
 *  call may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type NothingThere = "nothing_there";
/** Takes an imported case and its edition, `null` for what its publisher says of itself; what goes; the ground and a
 *  reason, and removes it for good, leaving that it was done, by whom, when and on what ground. A document goes alone,
 *  and nothing else of the edition with it (`ExpungedPlace`). A signed text can't be cut and stay what was signed, so
 *  where the text itself holds what may not be held the edition goes whole: its text, its files, its check and every
 *  word written on it, a project's too, of which the answer tells nothing; its acceptances end, and
 *  those who rest on it are told (`importChangesAfter`). Its number and id stay with the tombstone, every read of it
 *  answers that it was expunged, and it is brought in again only by a member who says so. Words the publisher still
 *  serves are not kept again when they are next read. The documents filed from what went are the team's own captures:
 *  those that remain are answered, for the member to expunge. Editions beside it stay, and the case's watch. What
 *  is confidential goes out of sight at once, and while any litigation hold stands in the team a locked copy stays, since
 *  what is imported belongs to no project; it is refused where the holds can't be read. On the other three grounds it goes for good. Copies of an edition's words, or of what its
 *  publisher says of itself, that another package made go too, first, and one that a hold keeps stops the whole
 *  (`registerPublisherWordsCopied`): a refusal says that nothing was removed here by this act. Once it is removed the
 *  act is answered as done, with the copies left (`copiesLeft`), none for any other place. Given again of an edition or
 *  of a publisher's words gone already, it answers alike what is left still, or refuses, once nothing is, as what is
 *  gone. No published edition of this team's changes. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:tnxf4b — The removal of cited material is never silent
export const expungeImported: Op<
  {
    readonly at: { readonly imported: string; readonly edition: number | null };
    readonly what: ExpungedPlace;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
  {
    readonly expunged: ExpungedPlace["at"];
    readonly stillFiled: readonly InformationId[];
    readonly copiesLeft: readonly CopiesLeft[];
  },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | EditionRefused
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeImportedImpl;
/** A position in one of the feeds below. Positions only increase. */
export type ImportFeedPosition = Branded<number, "ImportFeedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings made here
 *  while a litigation hold covered the case, or could not be asked, in order, for the package that keeps the holds: a
 *  document expunged, here or where it is filed, is among them once for each edition it went from. `over` is what the
 *  hold was asked of, by which its placers are found: `null`, any hold in the team, since what is imported belongs to
 *  no project. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const importsExpungedUnderHold: (
  importing: Importing,
  after: ImportFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ImportFeedPosition;
    readonly at: { readonly imported: ImportId; readonly edition: number | null };
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly when: Instant;
    readonly over: null;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ImportFeedPosition | null;
} = importsExpungedUnderHoldImpl;

// ---- for the packages below and above ----

/** Takes the handle, and returns the reader of accepted findings that `startImport` registers with
 *  `slice/question-reading`: in force only while an acceptance of that very edition is, and it is not suspended or its
 *  edition expunged; since when it stands so, or stands no longer; with the strength the edition published for it,
 *  which every finding accepted has, never what a lens or this team's bar makes of it. It answers `null` where none was
 *  ever accepted, and for what it can't read. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export const acceptedFindings: (importing: Importing) => AcceptedFindingReader = acceptedFindingsImpl;
/** An outcome that an accepted case of another team's states: the act as it tells it; the published list by which it was
 *  worked out, by its digest; the part of the rule; the outcome; and `in`, whose case it is, which edition, the findings
 *  that the outcome rests on, as a leg names them, and the stake that its team declares in the matter, as last read. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type OutcomeOfAccepted = Pick<OutcomeInHand, "act" | "list" | "part" | "reads"> & {
  readonly in: {
    readonly team: string;
    readonly case: Id<"CASE">;
    readonly edition: number;
    readonly findings: readonly (ImportedFindingRef & { readonly kind: "imported_finding" })[];
    readonly stake: { readonly says: string } | "none_declared" | "not_read";
  };
};
/** Takes the handle, and returns at once every outcome that counts for this team now: of the newest edition that it knows
 *  of a case, not withdrawn, each whose every finding is accepted, the acceptance in force, and that rests on no other
 *  edition's, which no acceptance of this one covers. Internal: it applies no sight, for every member sees an accepted
 *  case. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export const outcomesAccepted: (importing: Importing) => readonly OutcomeOfAccepted[] = outcomesAcceptedImpl;
/** What a case of this team's states of another team's finding it rests on, but for two things its preparer adds: how
 *  the member who accepted appears, by the level they chose, and what is missing in the case's own words. `missing` is
 *  what the finding lacks, and `caveats` what the check does not show of it, that it is that team's at all among them;
 *  each has the member's words, or `null` where a later check found it and nobody has stated it yet, when the case
 *  waits for that. With it, whether the edition is shown to be that team's, which whatever rests on it discloses; the
 *  publisher's identity and declared stake as last read, `null` where they never were, which anything resting on the
 *  finding names. `openIssues` is every flag open on the edition as a whole or on the finding that the call may see:
 *  none is left out for whoever sees the work that rests on the finding, so a case discloses each. `raised` is what
 *  stands raised on the acceptance, and `taken` what its publisher took from the edition of what the finding rests on,
 *  kept since or not, each with whether a verified entry shows that or only the publisher's page lists it. What the
 *  member said they checked is not here: it stays inside the team. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:ba6par — The partner team
export type AcceptedWorkFacts = Omit<
  AcceptedWork,
  "shownTheirs" | "accepted" | "missing" | "unconfirmed" | "openIssues"
> & {
  readonly shown: PublisherShown;
  readonly missing: readonly { readonly is: Exclude<Gap["is"], Caveat>; readonly says: Words | null }[];
  readonly caveats: readonly { readonly is: Caveat; readonly says: Words | null }[];
  readonly accepted: {
    readonly by: Actor;
    readonly credit: CreditLevel;
    readonly at: Instant;
    readonly reason: Words;
  };
  readonly openIssues: readonly { readonly flag: FlagId; readonly issue: Words }[];
  readonly raised: readonly PublisherMove[];
  readonly taken: readonly MaterialTaken[];
  readonly says: PublisherSays | null;
};
/** Takes the handle, the call's context and what a leg names, and returns what a case or an action resting on it says
 *  of it; or refuses where no acceptance of it is in force. It waits, since who sees a flag turns on what the call may
 *  see of the team's questions. For the packages that prepare cases, determine and act. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:zx7qjw — A determination rests on published, held or accepted findings
export const acceptedWork: (
  importing: Importing,
  ctx: CallContext,
  of: ImportedFindingRef,
) => Promise<Outcome<AcceptedWorkFacts, NotAccepted>> = acceptedWorkImpl;
/** Takes the handle and what a leg names, and returns at once what everything resting on it names: the team, case and
 *  edition; what shows it to be theirs; what that team says of itself, as last read; what it took from the edition of
 *  what the finding rests on (`taken` of `AcceptedWorkFacts`); and when the finding was last accepted, whether that acceptance is in force, suspended or withdrawn since. It answers `null` where nothing of it
 *  is held, its edition expunged among that, or where it was never accepted. It waits for nothing, and may be asked
 *  within an open transaction of the meaning scope, which it sees as written so far. Internal: it applies no sight, and
 *  tells nothing of a flag. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const workNamed: (
  importing: Importing,
  of: ImportedFindingRef,
) =>
  | (Pick<AcceptedWorkFacts, "team" | "case" | "edition" | "shown" | "says" | "taken"> & {
      readonly acceptedAt: Instant;
    })
  | null = workNamedImpl;
/** One thing that happened to an imported edition that work resting on it must hear of: its publisher moved, or took
 *  back a new edition it had announced, the move being told again with the entry that did; what a finding came to, what
 *  it lacks, or whether it is shown to be that team's, by a later check; an acceptance given, withdrawn, suspended or
 *  in force again; a flag raised or cleared; what the publisher says of itself or of its stake (`workNamed`) held in
 *  other words than before, by a page read since the first or by an expunging, or such a page listing otherwise what it
 *  took from the edition; or the edition expunged. `edition` is the id a leg names, and `findings` are those it
 *  concerns, `null` for all. `act` is the ground on which an edition was expunged and whose act it was, by which whoever
 *  quotes its words has them go the same way (`wayOfText` of `intake/withholding`): told of these two grounds alone, and
 *  `null` where an order or a demand required it, or where the history doesn't tell. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type ImportChange = {
  readonly position: ImportFeedPosition;
  readonly at: ImportedRef;
  readonly edition: ImportedEditionId;
  readonly when: Instant;
  readonly findings: readonly ImportedFindingId[] | null;
} & (
  | {
      readonly happened: "publisher_moved";
      readonly move: Exclude<PublisherMove, { readonly happened: "document_deleted" }>;
    }
  | {
      readonly happened:
        | "result_moved"
        | "accepted"
        | "acceptance_withdrawn"
        | "acceptance_suspended"
        | "acceptance_resumed"
        | "acceptance_kept"
        | "flagged"
        | "flag_cleared"
        | "publisher_said";
    }
  | {
      readonly happened: "expunged";
      readonly act: {
        readonly ground: { readonly ground: "confidential" | "unlawful_to_hold" };
        readonly by: Actor;
      } | null;
    }
);
/** Takes the handle, a position (or `null` for the start) and a limit, and returns what happened after it, in order,
 *  each written in the commit it tells of. Nothing here calls up: `slice/understanding` raises for re-evaluation, by
 *  it, what rests on an edition, telling the members whose work that is, and a held check that covered an acceptance or
 *  a flag is void by it. In the same commit as a move, `slice/import-keeping` also sets off the record's cascade, by
 *  the cause `upstream_retraction`, from each edition it reaches: those a withdrawal names, or every one older than a
 *  new edition; so no question resting on another is flagged. An acceptance withdrawn or suspended, a gap found and an
 *  expunging are no cause of a cascade: this feed alone tells of them. That a publisher's docket deleted a document from
 *  an edition that stands isn't in it, since nothing falls by it: `workNamed` tells it. Internal: it applies no sight, so whoever
 *  reads it tells of a flag only those who may see it (`Flag`). */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:aef3q8 — What sets off a cascade
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const importChangesAfter: (
  importing: Importing,
  after: ImportFeedPosition | null,
  limit: number,
) => { readonly items: readonly ImportChange[]; readonly next: ImportFeedPosition | null } = importChangesAfterImpl;
/** Takes the handle and an edition's own id, and returns every move of its publisher's that ever reached it, oldest
 *  first, those taken back since or kept by a member included, so that whoever judged from the edition can tell what
 *  moved after it did; none for an edition not held. It waits for nothing. Internal, as every member may see what it
 *  returns. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export const movesOf: (importing: Importing, edition: ImportedEditionId) => readonly PublisherMove[] = movesOfImpl;
