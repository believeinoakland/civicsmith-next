// What is still to come of the contract of `slice/import`. All else of it stands in the package, with its code; these
// items come as the two packages above get theirs: `ImportHold`, and the start that answers it, with the first of the
// two; `WrittenOnEdition` and its slot with `slice/import-lens`; `CaseWatched` and its slot, `ActAbove` with `noteAct`, and
// `AcceptancesRaised` with its read, with `slice/import-arrivals`. The items of those two then leave the package's
// contract, and `ImportStart` is as it is here.

import type { Capturing } from "@civicsmith/intake-capture";
import type { KnownDemand } from "@civicsmith/intake-withholding";
import type { ContributeReader } from "@civicsmith/kernel-authority";
import type { Branded, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  DryRunMismatch,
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
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  EditionInHand,
  ImportedEditionId,
  ImportId,
  ImportPage,
  ImportsHeld,
  ImportsHeldWriter,
  PublisherMove,
  RegistrationRefused,
} from "@civicsmith/slice-import-keeping";
import type { QuestionReading } from "@civicsmith/slice-question-reading";

// ---- binding ----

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
 *  and writes the case's history and the feed (`importChangesAfter`), but where the publisher's pages alone read
 *  otherwise (`publisher_read` of `ImportsHeldChange`), which is no act of anybody's. As a check ends it suspends the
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
export declare const startImport: (
  start: ImportStart,
) => Outcome<
  { readonly importing: Importing; readonly within: ImportHold },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** One of the two slots below is filled already. */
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
export declare const registerWrittenOn: (
  hold: ImportHold,
  removes: WrittenOnEdition,
) => Outcome<true, ImportSlotFilled>;
/** Answers whether an imported case's docket is watched by any member. Every member may know it, so it takes no
 *  context. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export type CaseWatched = (imported: ImportId) => boolean;
/** Takes the hold and that answer, and registers it; there is one. Until it is, no case reads as watched. Where it
 *  throws, so does the read that asked, and nothing is told in its place. */
export declare const registerCaseWatched: (hold: ImportHold, watched: CaseWatched) => Outcome<true, ImportSlotFilled>;

// ---- accepting ----

/** What stands raised on the acceptances of one edition, for the item that tells of it: the edition; how many findings
 *  stand accepted, and how many of these are suspended; what the publisher did since, oldest first; whether a gap is
 *  unstated; who accepted, the first first; since when the earliest of it stands; and a mark that is another whenever
 *  more is raised. */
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
 *  in the order they were brought in. Nothing of a flag is in it. */
export declare const acceptancesRaised: (
  hold: ImportHold,
  after: string | null,
  limit: number,
) => ImportPage<AcceptancesRaised>;

// ---- the history ----

/** What `slice/import-arrivals` does to a case that its history tells: that a member asked for a new check of an
 *  edition, set or ended a watch, or expunged the words of an entry of the publisher's docket. */
export type ActAbove = { readonly edition: number | null; readonly by: Actor } & (
  | { readonly did: "asked_to_check_again" | "watch_set" | "watch_ended" }
  | { readonly did: "expunged"; readonly what: "docket_entry"; readonly ground: ExpungeGround["ground"] }
);
/** Takes the hold, the open transaction in which such an act is done, and the act, and writes it in the case's history,
 *  as done now. */
export declare const noteAct: (hold: ImportHold, tx: Transaction, imported: ImportId, act: ActAbove) => void;
