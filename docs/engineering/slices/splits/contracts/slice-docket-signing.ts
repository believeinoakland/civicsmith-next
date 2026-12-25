// The contract of `slice/docket-signing`: everything that an owner of a case's project signs for its public docket,
// and all that the docket still owes. Signed and placed here are what members filed, that a response was withdrawn,
// what a newer edition changed, late disclosures, standing given to others, withdrawals, court orders, and deletions
// for cause. No act here changes a signed edition, and nothing on a docket is evidence.
//
// What members file, whom it is from, how it stands and whether it may be published are `slice/docket`'s, below this
// package, which asks it (`mayPublish`) and tells it what became of a filing's entry (`entryMoved`). The public docket
// itself, its entries' form, their stamps, which documents a court order names, what it withholds, what was deleted as
// unlawful to hold and how a case's numbers stand are `slice/public-docket`'s, and the published editions and files
// `slice/publication`'s: this package prepares the text, hands the signed entry over, and keeps who signed it, which
// the public record never says. Reading a docket without an account, and its feed, are `slice/public-read`'s. A
// correction is a new edition, written and signed as every edition is, and only told of here.
//
// It lives in the meaning scope. What only owners are told says so where it is declared. What an answer names of a
// filing or a document that the call may not see is `null`, as each says, and one it may not see is refused as one
// that does not exist.
//
// Rule: newest standing edition. A case's newest standing edition, here, is its newest, where that is neither
// withdrawn, deleted nor withheld whole by a court order; a case whose newest is one of these has none, and an older
// one never takes its place.
//
// Rule: what never waits. A withdrawal, a court order and a deletion wait for nothing: not for another placing, a
// counsel matter, a litigation hold or a file. They are public when their act answers, or refused; and what else was
// being placed on that docket stops, to be signed again; but what a stopped call left of an act that never waits, or
// of any entry that is public already, is finished first, by the next such act or by `docket-placing`. A court order
// whose copy can't go at once goes without it.
//
// Rule: how a placing stands. One state at a time; only an owner of the case's project signs one, and `placings` shows
// each to members. Whether what it brings may go out is asked of `mayPublish` as it is prepared, as it is signed,
// before each part of its file and in the turn that places it, and what was kept of an earlier answer counts for
// nothing.
//
// | It stands | By | What holds then | It ends by |
// |---|---|---|---|
// | (signed and refused) | the call that signed it was refused | before it was kept nothing is, and after it only which file is still to be dropped; its filing stands as before | nothing: it is no placing, and none is shown |
// | `going_on` | every signed entry once it is judged, in a commit of its own, before the first part of its file is put and the public docket is given it | who signed it, the session, its text and its signature are kept; its filing says `placing`; no other listing is placed on that docket | the call that signed it; or `docket-placing`, for a listing whose file can't be carried within the call, and for whatever a call left as it was stopped |
// | `placed` | the public docket's having the entry | two commits, since no transaction spans two scopes: the entry, public from then on; then here, that it is placed, that its filing says so, and that what it answers is owed no more. Stopped between the two, all here reads as `going_on` though the entry is public; whoever goes on finds it there and makes the second, and nothing stops it. A deletion's files are destroyed after | nothing; a later entry may take it back, and what it answered is then owed again |
// | `stopped` | an act that never waits was placed on that docket; what it brings may not go out any more; the signer's key or ownership ended; its text is no longer what is prepared; or the words it rests on were expunged | its filing stands as before; its signer and the owners are asked to sign again, but not for a response since withdrawn; its file goes | nothing; whoever places it signs anew |
//
// Rule: the file a placing carried. Every placing is kept before the first part of its file is put, an order's too, so
// none is ever put that no placing knows of. Once it was refused or stopped, whoever ended it, the call or
// `docket-placing`, abandons its open uploads and then has the file dropped from the public store (`dropCarried` of
// `slice/publication`), again until that is accepted, for which the digest is kept. A file that another placing here
// still carries stays until the last of these has ended; one that something published carries stays, which
// `slice/publication` judges.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the
// filing and the document by their ids; and as facts (`RefusalFact` of `kernel/ops`) what has none: the edition or the
// entry by its number (`edition`, `entry`), with its case where that is another's (`case`); a part of an order by its
// place among them (`part`); a file or a fingerprint (`file`); the field that is wrong (`field`), and a text's length
// and its bound (`size`, `bound`); and every bar (`bar`). What `slice/public-docket`, `slice/publication` and
// `slice/docket` told of their own refusal is passed on whole, but for a document or a filing the caller may not see,
// which is then only said to be one.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { ContactFinder, ContactPlace } from "@civicsmith/found-jurisdictions";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { FilesUnavailable } from "@civicsmith/intake-captured-files";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type { Reviewing } from "@civicsmith/intake-review";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  NotAnOwner,
  NotASession,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold, TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { Contents, Survival } from "@civicsmith/slice-content";
import type { CandidateId, Contradictions, ToDisclose } from "@civicsmith/slice-contradiction";
import type {
  DayMalformed,
  DemandKindReader,
  DemandKindUnlisted,
  Docket,
  DocketPageOf,
  DocumentUnknown,
  FilingId,
  FilingKind,
  FilingSettled,
  FilingUnknown,
  HomeDetailsPrinted,
  NothingThere,
  PlacingBar,
  PositionMalformed,
  TextMalformed,
  TodayReader,
} from "@civicsmith/slice-docket";
import type { Inquiries, PersonNamed } from "@civicsmith/slice-inquiry";
import type {
  CaseUnknown,
  CourtOrder,
  DeletionGround,
  EditionRef,
  EntryCopy,
  EntryDay,
  EntryRef,
  EntryRefusal,
  EntryUnknown,
  FileNotCarried,
  KeyNotAccepted,
  NumbersStand,
  NumbersUnsure,
  OtherForm,
  PublicDocket,
  SignatureRefused,
  TeamDiffers,
} from "@civicsmith/slice-public-docket";
import type { FilePlace, Publication } from "@civicsmith/slice-publication";
import type { Renditions } from "@civicsmith/slice-renditions";
import type { TimelineSource } from "@civicsmith/substrate-time";

// ---- binding ----

/** What the package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Who signed each public entry is only added to and is exported; so is that an owner was told of a
 *  thing, that one let a document in again, and what one said of a case's numbers; all in a team's copy of either kind,
 *  since none is a source's. The session that delivered an act travels for administrators only. A signed entry whose
 *  placing is not done never travels. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export declare const DOCKET_SIGNING_PACKAGE: PackageDeclaration<MeaningScope>;

/** What the package's rows name, for an export: documents and filings by their ids, cases and entries by theirs, and no
 *  file of its own. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const DOCKET_SIGNING_READINGS: OwnerReadings;

/** The id kind of a placing: prefix `DPLC`, opaque. It is never published. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export declare const PLACING_ID: IdKind<"DPLC">;

/** A placing's id: one owner's act of signing an entry or a deletion. */
export type PlacingId = Id<"DPLC">;

/** The handle of this package, given by the composition root to the packages above. */
export type DocketSigning = Branded<object, "DocketSigning">;

/** What the package is given at startup. What it asks of each handle: of the docket, which alone says it, what a filing
 *  is and whether something may be published; of capture and withholding, a document held, what was made of one, and
 *  one expunged; of review, newer copies; of file safety, through which alone it reads a file, its bytes; of content,
 *  how a cited part stands in a newer copy; of renditions, the copy in which a document travels. By the record's hold
 *  it asks who saw a document since removed; `team` is the team recorded, which every entry names; `whole` the context
 *  that sees everything, for what asks no caller; and by the jurisdiction a telephone number or a street address is
 *  told in the words of an entry (`EntryTold`). */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DocketSigningStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly docket: Docket;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly reviewing: Reviewing;
  readonly safety: FileSafety;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly inquiries: Inquiries;
  readonly contradictions: Contradictions;
  readonly publicDocket: PublicDocket;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly counselMatter: CounselMatterReader;
  readonly record: RecordHold;
  readonly team: TeamReader;
  readonly whole: () => CallContext;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly today: TodayReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what the package is given; registers with the docket what stops a filing's entry (`registerPlacings`), its
 *  producer of items and its consumers; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, after `slice/docket` has started and before any call is served.
 *
 *  **Who may call.** Every look admits a member's own session alone; every act that signs admits a session of an owner
 *  of the case's project alone, and never an administrator in an owner's place.
 *
 *  **Consumers.** Each takes a bounded batch a firing, keeps its own position, does its work before it marks it done,
 *  may run twice or be stopped at any instant, and wants no wake with nothing to do.
 *  - `docket-placing` finishes each placing, of any act, that the call that signed it did not: it carries the file on
 *    from where it stood, places the entry unless the public docket has it, and then does what follows from it. It does
 *    an act of an owner's already signed, and never one of its own; it verifies the signature, the key and the
 *    ownership again before the entry is placed, and asks again whether what the entry brings may be published.
 *  - `docket-cited` works out, for each document newer than one that a case's newest standing edition cites, whether
 *    each passage quoted from it still stands there, and keeps only that the owners were told (`DOCKET_SIGNING_ITEMS`).
 *  - `docket-late` keeps what changed of each conflict, by which `docketOwes` says since when one is owed and whether
 *    it stood as something was signed, and which published editions and entries, and which documents of the record,
 *    still hold what was removed on a ground other than confidence: a document the record gave up, or a file deleted
 *    here (`DOCKET_SIGNING_ITEMS`). */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export declare const startDocketSigning: (
  start: DocketSigningStart,
) => Outcome<
  DocketSigning,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

// ---- what the docket owes ----

/** Something the case would have had to disclose, as the package that knows it gives it: its own key for it, the same
 *  each time; which code of that package's says what it is, with the values its words take; and since when. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type LateDisclosure = {
  readonly key: string;
  readonly code: ForeignCode;
  readonly values: Readonly<Record<string, string | number | boolean | null>>;
  readonly since: Instant;
};

/** Answers, for an owner's call and a case's newest standing edition (rule: newest standing edition), what a signing
 *  today would have to disclose of it that it does not, contradictions left out, which the docket asks for itself; or
 *  `null` where that cannot be told. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type LateDisclosures = (ctx: CallContext, edition: EditionRef) => Promise<readonly LateDisclosure[] | null>;

/** A reader of late disclosures is already registered. */
export type LateDisclosuresRegistered = "late_disclosures_registered";

/** Takes the handle and the reader the package that checks a case before it is signed offers
 *  (`slice/case-preparation`), and registers it; there is one. Until it is, `docketOwes` says that these were not
 *  looked for. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export declare const registerLateDisclosures: (
  signing: DocketSigning,
  reader: LateDisclosures,
) => Outcome<true, LateDisclosuresRegistered>;

/** One thing the first shelf owes, each until it is done:
 *  - `numbers`: a team's copy was put back, and nobody has said whether something later was published on the case:
 *    nothing of it can be placed until an owner has (`settleCaseNumbers`). The last edition and entry held here, by
 *    number;
 *  - `filing`: a filing the docket owes, with what keeps it from being placed, as `slice/docket`'s `filingsOwed`
 *    answers it; and, for a response that its sender withdrew, the day they did: what is owed is then the entry that
 *    says so;
 *  - `new_edition`: a later edition that no entry quotes;
 *  - `contradiction`: a conflict a signing today would have to disclose of a finding of the newest standing edition,
 *    unresolved or held irreconcilable (rule: newest standing edition), that neither the edition nor an entry
 *    discloses; and how it stands, which the disclosure says. `candidate` is `null` where the owner may not see its
 *    other side, and one entry then answers every conflict of that finding whose other side its signer could not see as
 *    they signed, for every owner alike, and no other: one they could see is answered by its own id, and one that could
 *    not be read then stays owed. A disclosure of the edition that states no other side is taken to be of a conflict
 *    only where it can be told that this stood as the edition was signed, not as it was published, and that it is that
 *    one: where it can't, the conflict is owed. `otherLimited`: the owner sees the other side and not every member may,
 *    so that the entry says that the finding rests on a side in conflict with a record not shown, and nothing of what
 *    that is or whose. `readInPart`: more stands at a side the owner may see than was read, or may, so that the words
 *    of the disclosure claim no more. The sides are read at their candidate (`slice/contradiction`);
 *  - `late`: what `LateDisclosures` gave, that no entry discloses.
 *
 *  An entry since taken back lists, quotes and discloses nothing: what it answered is owed again.
 *
 *  A withdrawal owes nothing: it is an entry itself. An outcome is never owed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:krb8v7 — A published case is revised only as a new edition
export type Owed = { readonly case: Id<"CASE">; readonly since: Instant } & (
  | { readonly owes: "numbers"; readonly edition: number | null; readonly entry: number | null }
  | {
      readonly owes: "filing";
      readonly filing: FilingId;
      readonly kind: FilingKind;
      readonly bars: readonly PlacingBar[];
      readonly withdrawn: EntryDay | null;
    }
  | { readonly owes: "new_edition"; readonly newer: number }
  | {
      readonly owes: "contradiction";
      readonly edition: number;
      readonly finding: Id<"INQ">;
      readonly candidate: CandidateId | null;
      readonly standing: ToDisclose["standing"];
      readonly otherLimited: boolean;
      readonly readInPart: boolean;
    }
  | { readonly owes: "late"; readonly edition: number; readonly late: LateDisclosure }
);

/** Takes a case or `null` for every one, a position (or `null`) and a limit, and answers what the public docket still
 *  owes, for the cases the caller owns the project of and no other, with `untold`: what could not be looked for, never
 *  read as nothing owed. A project that is a counsel matter owes all the same, and its entries wait (`CounselMatter`).
 *  Admitted to a member's session. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const docketOwes: Op<
  { readonly case: string | null; readonly after: string | null; readonly limit: number },
  DocketPageOf<Owed> & { readonly untold: readonly ("contradictions" | "other_disclosures")[] },
  ArgumentsMalformed | NotASession | CaseUnknown | NotAnOwner | PositionMalformed,
  "look"
>;

/** Takes the handle, a published edition, a finding of it and a position or `null`, and returns the conflicts,
 *  unresolved or held irreconcilable, that a signing today would have to disclose of the finding and that neither the
 *  edition nor an entry of its docket discloses, each since when; and `whole`, `false` where any of this page could not
 *  be read, and then none is said to be disclosed for it. `docketOwes` asks the same function. Any edition may be asked
 *  of; one deleted, or withheld whole, has none. Internal: it applies no sight, and names a conflict that a reader may
 *  not see: whoever tells of one asks `slice/contradiction` in the reader's own call. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export declare const undisclosedOf: (
  signing: DocketSigning,
  edition: EditionRef,
  finding: Id<"INQ">,
  after: string | null,
) => Promise<{
  readonly conflicts: readonly { readonly candidate: CandidateId; readonly since: Instant }[];
  readonly next: string | null;
  readonly whole: boolean;
}>;

// ---- an entry prepared ----

/** Which editions of a case an act concerns: one; or every one from the first `through` the newest, stated by its
 *  number, so that nobody acts on an edition they were not shown. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
export type EditionsNamed = number | { readonly through: number };

/** An entry of the public docket that lists something, as an owner asks for it:
 *  - `filing`: a filing, but a court order's, which an owner enters by `enterCourtOrder`, naming the filing; whole, on
 *    the public shelf its kind goes to: what was said elsewhere by anyone but the subject or a holder is among the
 *    reactions, and all else is what the team stands behind as accurately listed. The owner chooses whether it is
 *    listed; one whose kind is wrong is taken back and filed again as what it is;
 *  - `receipt`: a filing that names a private person, or whose `HomeDetails` are not to be shown, listed as received:
 *    its day, who it is from and why its text is not shown. The owner asks its sender for one without the name, the
 *    address or the number, by their own means;
 *  - `response_withdrawn`: a response from the subject or a holder, by its filing, whose sender withdrew it before it
 *    was listed. The entry gives the day, and says so in fixed words of the format's own (`WITHDRAWN_RESPONSE` of
 *    `slice/public-docket`), which draw no conclusion; nobody writes anything into it, and it holds neither the
 *    sender's name nor any of the text. Where the case names one subject and nobody was granted standing, it tells by
 *    itself whose response that was, as its sender was told;
 *  - `new_edition`: a later edition, quoting its statement of what changed, which is taken from it and never written
 *    here;
 *  - `disclosure`: something the case would have had to disclose, in the owner's words, with their mark where they
 *    began as a machine's draft; the document it rests on, with what it prints of anyone's home (`HomeDetailsPrinted`),
 *    or `null`; and what it answers in `docketOwes`, or `null`;
 *  - `standing_granted` and `standing_withdrawn`;
 *  - `take_back`: an earlier entry taken back. What it listed or answered is owed again where the docket owed it. */
// canon:3r4djs — How responses are found and placed after publication
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:cn9keg — The docket has three shelves
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type ListingAsked =
  | { readonly place: "filing"; readonly filing: string }
  | { readonly place: "receipt"; readonly filing: string; readonly reason: string }
  | { readonly place: "response_withdrawn"; readonly filing: string }
  | { readonly place: "new_edition"; readonly case: string; readonly newer: number }
  | {
      readonly place: "disclosure";
      readonly case: string;
      readonly edition: number;
      readonly says: string;
      readonly drafted: DraftMark | null;
      readonly document: {
        readonly document: string;
        readonly origin: string | null;
        readonly printed: HomeDetailsPrinted | null;
      } | null;
      readonly answers:
        | { readonly finding: string; readonly candidate: string | null }
        | { readonly late: string }
        | null;
    }
  | {
      readonly place: "standing_granted";
      readonly case: string;
      readonly edition: number;
      readonly holder: string;
      readonly reason: string;
    }
  | { readonly place: "standing_withdrawn"; readonly case: string; readonly grant: number; readonly reason: string }
  | { readonly place: "take_back"; readonly case: string; readonly entry: number; readonly reason: string };

/** A withdrawal: the team no longer stands behind the editions named, for the reason published. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:02hqt0 — Withdrawal
export type WithdrawalAsked = {
  readonly place: "withdrawal";
  readonly case: string;
  readonly editions: EditionsNamed;
  readonly reason: string;
};

/** A court order addressed to the team: the editions it concerns; the order as captured, with where it came from; what
 *  it requires, a removal, a redaction, a sealing, a deletion, or the end of an earlier order's hold; what is said of
 *  it, which never repeats what it withholds, with its mark where it began as a machine's draft; and the filing by
 *  which a member brought it, or `null`: a court order's, of the same case, whose document in force is the one named
 *  here (`FilingNotFitting`).
 *
 *  `carries` is the owner's choice whether the order's own copy is public with the entry, whole. Without it the entry
 *  gives the copy's fingerprint, sealed, where it came from and its grade, never that a public archive holds one, and
 *  what is said of the order says why it is not shown: so an order that is itself sealed, limited to projects, not yet
 *  through its safety check or too large to go at once is complied with all the same, and at once. Where it came from
 *  is then stated here whenever the captured address is not for the public. `printed` is what the copy prints of
 *  anyone's home: one that is carried goes only as `none`, `covered` or `left_visible`, and it is `null` for one that
 *  isn't. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type OrderAsked = {
  readonly place: "court_order";
  readonly case: string;
  readonly editions: EditionsNamed;
  readonly document: string;
  readonly origin: string | null;
  readonly carries: boolean;
  readonly printed: HomeDetailsPrinted | null;
  readonly order: AsData<CourtOrder>;
  readonly says: string;
  readonly drafted: DraftMark | null;
  readonly filing: string | null;
};

/** What is deleted, each by an entry of its own:
 *  - a document in an edition, named by the fingerprint that edition states of it, from that edition or from every one
 *    through the newest: it alone goes, in whichever form each carries it, with every file made of it and each archive
 *    known to hold it. The edition stays, with its number, its fingerprints and its conclusions, and a note of what was
 *    done and why;
 *  - the captured copy that an entry of the case's docket carries, by that entry's number. An entry itself is never
 *    deleted: its text, its number, its place, the stamps it put and the hold of an order it names all stand;
 *  - an edition, whole, which a court order alone can require, and which has to name it whole. Another edition is
 *    deleted by another entry. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletedWhat =
  | { readonly material: string; readonly from: EditionsNamed }
  | { readonly copyOf: number }
  | { readonly edition: number };

/** A deletion for cause: what, on what ground, and the reason published, which never repeats what is deleted. There are
 *  two grounds and no other (`DeletionGround` of `slice/public-docket`): a court order that stands and requires it,
 *  named by the docket entry that names the order, of this case or of another whose order reaches the document
 *  (`OrderNotFitting`); or, for a document or a copy alone, that it is unlawful to possess. The signed entry names what
 *  goes by its fingerprint or its entry, and never says what was in it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletionAsked = { readonly place: "deletion"; readonly case: string; readonly reason: string } & (
  | {
      readonly what: Exclude<DeletedWhat, { readonly edition: number }>;
      readonly ground: AsData<DeletionGround>;
    }
  | {
      readonly what: Extract<DeletedWhat, { readonly edition: number }>;
      readonly ground: AsData<Extract<DeletionGround, { readonly is: "court_order" }>>;
    }
);

/** Whatever an owner signs here. */
export type EntryAsked = ListingAsked | WithdrawalAsked | OrderAsked | DeletionAsked;

/** The case's project is a counsel matter: nothing more of it is listed in public. A withdrawal, a court order, a
 *  deletion and a taking back go on, since each says or shows less, or is required. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type CounselMatter = "counsel_matter";

/** The filing cannot be placed as things stand: one of the bars that `readFiling` gives holds it (`slice/docket`'s
 *  `PlacingBar`). A court order that a member filed never can be placed so, whatever its `bars` say: what it requires
 *  is stated as it is entered (`enterCourtOrder`). */
// canon:yz1ber — There are no confidential docket entries
export type FilingBarred = "filing_barred";

/** What the entry rests on, a document of the owner's own, cannot be published as things stand: one of the bars that
 *  are about a document the team adds holds it (`slice/docket`'s `PlacingBar`). For a court order it is said only of a
 *  copy that is to be carried. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type DocumentBarred = "document_barred";

/** A receipt is for a filing that names a private person, or whose `HomeDetails` are not to be shown, and this one is
 *  said to do neither. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
export type ReceiptNotFitting = "receipt_not_fitting";

/** The filing by which a court order is said to have been brought is another kind's or another case's, or rests on
 *  another document than the one named, as where a redacted copy took that one's place. */
export type FilingNotFitting = "filing_not_fitting";

/** What the entry is to answer is not owed, or no longer. */
export type NothingOwed = "nothing_owed";

/** The entry named as the ground of a deletion is no court order that stands and requires the deletion of what is
 *  named. An edition goes only for one, on its own case's docket, that names that edition whole: one that names a
 *  document in it is none. A document goes for one that names it by whichever part, and a copy for one that names its
 *  entry, the document that brings, or those bytes, on whichever docket either stands. An order that only seals,
 *  redacts, or removes from view is none for anything. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OrderNotFitting = "order_not_fitting";

/** The entry carries no copy to delete. */
export type NothingCarried = "nothing_carried";

/** The entry would be longer than an entry of the docket may be (`DOCKET_ENTRY_MAX` of `slice/public-docket`): a new
 *  edition's statement of what changed is too long to quote, or an order names too many parts, which are then divided
 *  between entries. Nothing is ever cut. */
export type EntryTooLong = "entry_too_long";

/** The order's copy is too large to be carried within the call that signs it, and an order waits for nothing: it is
 *  entered without its copy (rule: what never waits). */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type CopyWouldWait = "copy_would_wait";

/** Another placing on that docket still goes on. Said of a listing alone (rule: what never waits). */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type PlacingGoesOn = "placing_goes_on";

/** Why an entry cannot be prepared: what the owner states, or what stands on the docket. */
export type PrepareRefused =
  | CaseUnknown
  | TeamDiffers
  | EntryRefusal
  | FilingUnknown
  | FilingNotFitting
  | FilingSettled
  | FilingBarred
  | DocumentUnknown
  | DocumentBarred
  | ReceiptNotFitting
  | NothingOwed
  | CounselMatter
  | OrderNotFitting
  | NothingCarried
  | EntryTooLong
  | CopyWouldWait
  | PlacingGoesOn
  | DayMalformed
  | TextMalformed;

/** What an owner is told of the copy an entry carries, which `slice/docket` chooses (`mayPublish`). What others sent to
 *  the docket goes as they sent it. Of what a statement made elsewhere rests on, and of a document the team adds
 *  itself, goes what a published case would carry (`carry` of `slice/renditions`): of one a member supplied a copy
 *  cleaned of its hidden details, of a photo a copy without the camera's, in which the areas members marked are
 *  covered, and one this copy of Civicsmith fetched as it was captured, or, of a statement fetched signed in, a
 *  redacted copy where the filing rests on that. The entry says which (`EntryCopy` of `slice/public-docket`), and where
 *  that is another file than the original it states the original's fingerprint sealed, as a case would. The original
 *  stays with the team.
 *  - `signedIn`: it was fetched signed in, or whether it was can't be told, so that it may hold a key to that session;
 *  - `supplied`: someone brought the file and it goes as they brought it, so that it may hold hidden details, such as
 *    who wrote it or where a photo was taken;
 *  - `cleaned`: which copy goes in place of the file, `null` where the file itself does;
 *  - `printed`: what it prints of anyone's home, for a document of the team's own; `null` for a response and a
 *    statement, of which the filing says it (`HomeDetails`). */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
export type CarriedCopyTold = {
  readonly signedIn: boolean;
  readonly supplied: boolean;
  readonly cleaned: EntryCopy["as"] | null;
  readonly printed: HomeDetailsPrinted | null;
};

/** A stretch of an entry's words that reads as a telephone number or a street address: which of the two, in which of
 *  its texts, `name` being whom it is from, and the words themselves. */
export type ContactTold = {
  readonly is: ContactPlace["is"];
  readonly in: "says" | "reason" | "summary" | "holder" | "name" | "origin";
  readonly words: string;
};

/** A document that the team made of one an order names, and that is a document of its own, which the order as worded
 *  doesn't reach: a redacted copy; a file cut from an archive; a page's part; or the part kept of a register's file,
 *  whose rows an edition may print. It is named as a `material` of its own where it too is to be withheld. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type CopyApart = {
  readonly of: InformationId;
  readonly made: InformationId;
  readonly as: "redacted" | "unpacked" | "with_page" | "register_part";
};

/** What an owner is told of an entry before they sign it. None of it refuses anything:
 *  - `stamps`: the editions it stamps;
 *  - `reaches`, `entries`, `otherForms`: for an order that withholds, every edition, of whatever case, and every docket
 *    entry that it withholds something from, and each other fingerprint under which a document it names stands, which
 *    it withholds there too, as `foreseeEntry` of `slice/public-docket` answers them, for a document's deletion the
 *    last alone; empty for any other entry. Once such an entry is placed, anyone can see by its stamps that the two
 *    fingerprints are of one document;
 *  - `copiesApart`: for an order, each document made of one it names (`CopyApart`) that the caller may see; empty for
 *    any other;
 *  - `copiesUntold`: for an order, whether there may be more of these: `true` of every order that names a document,
 *    though nothing is known of any, since one that the caller may not see, one that was made from a copy no longer
 *    held, and a file cut from a redacted copy of an archive are told of to nobody;
 *  - `final`: whether it can never be taken back, as a listing can and a withdrawal, an order, a deletion and standing
 *    given cannot;
 *  - `otherLimited`: whether it answers a conflict whose other side not every member may see, so that nothing of that
 *    side belongs in its words, which nothing here can judge;
 *  - `senderUntold`: whether it lists a response, or that one was received, of which it can't be told whether its
 *    sender withdrew it, since nobody has said who gave it to the team (`slice/docket`'s `mayPublish`): a member can
 *    say so, or ask them, before it is public;
 *  - `persons`, `truncated`: the persons in no public role whom the words the owner wrote may name, and whether more
 *    were possible than were looked for;
 *  - `contacts`: where its words, but those quoted from an edition, read as a telephone number or a street address, by
 *    `found/jurisdictions`' `contactFinder`, and whether streets could be looked for. Words don't say whose they are,
 *    and the owner judges, since an office's may stand and no person's number or home address may;
 *  - `copy`: what is told of the copy it carries, or `null` for none;
 *  - `pointsToOriginal`: whether where its document came from, or its copy in a public archive, as the entry gives
 *    them, may show the original, though the entry carries a copy in which something may be left out, a redacted copy
 *    or a file cut from one too (`slice/docket`'s `HomeDetailsPrinted`, `covered`), or is an order that goes without
 *    its copy: the owner may say where it came from in other words, for a filing by `restateFiling`. Of a file cut from
 *    a redacted archive it stays so once the original is expunged, but where a document still held shows that the
 *    original held the same file; and once the redacted archive is, it is `true` of every such file, since which
 *    archive was the original isn't known then. Where a redacted archive was made from another, the original is the one
 *    that the first was made from, and it is `true` too once any copy between is expunged. An archive expunged that
 *    wasn't the team's own copy alone, since it had come in another way too, leaves nothing to tell that by, and gives
 *    no warning. It is `false` of a response, which goes as it was sent; of a statement too, but for one fetched signed
 *    in, or of which that can't be told, since only such a one may be a copy the team made (`slice/docket`'s
 *    `CopyNotFitting`); of a reaction, whose entry links the original always; and where no document is stated. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
export type EntryTold = {
  readonly stamps: readonly EditionRef[];
  readonly reaches: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
  readonly final: boolean;
  readonly otherLimited: boolean;
  readonly senderUntold: boolean;
  readonly persons: readonly PersonNamed[];
  readonly truncated: boolean;
  readonly contacts: { readonly found: readonly ContactTold[]; readonly readsStreets: ContactFinder["readsStreets"] };
  readonly copy: CarriedCopyTold | null;
  readonly pointsToOriginal: boolean;
  readonly otherForms: readonly OtherForm[];
  readonly copiesApart: readonly CopyApart[];
  readonly copiesUntold: boolean;
};

/** An entry ready to sign: its text, exactly as it would be public; the digest of that; the statement the owner signs
 *  in the docket's namespace with their registered key; and what they are told. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type EntryPrepared = {
  readonly text: string;
  readonly sha256: Sha256Hex;
  readonly statement: string;
  readonly told: EntryTold;
};

/** Takes what an owner asks, and answers the entry as it would be published today, or on the day of the docket's last
 *  entry where that is later, as it can be once the team's zone has changed; or refuses. The entry that a response was
 *  withdrawn gives the day as it stands now. What brings a document that a court order names is refused as
 *  `MaterialUnderOrder`, in whichever form and on whichever docket, until that hold is ended, and though the edition
 *  that carried it was deleted since; and one that was deleted from a published case as unlawful to hold as
 *  `MaterialUnlawful`, until an owner lets it in again (`letMaterialIn`). An order that goes without its copy is
 *  refused for neither. It writes nothing, save that a document whose fingerprint is to be sealed is given its secret
 *  the first time (`originalSeal` of `slice/renditions`). The same asked again on the same day gives the same text
 *  while nothing is placed between. Admitted to an owner of the case's project, in their own session. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export declare const prepareEntry: Op<
  EntryAsked,
  EntryPrepared,
  ArgumentsMalformed | NotASession | NotAnOwner | PrepareRefused,
  "look"
>;

// ---- placing it in public ----

/** What an owner signed: what they asked, the text `prepareEntry` gave for it, and the armored signature over its
 *  statement. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export type Signed<Asked extends EntryAsked> = {
  readonly asked: Asked;
  readonly text: string;
  readonly signature: string;
};

/** The text is not what is prepared for what was asked, on its own day, which is none before the day of the docket's
 *  last entry and none to come: what it rests on has changed, as the day a response was withdrawn may, or it was
 *  altered, or another copy of the document it carries would go now than was signed. It is prepared and signed again.
 *  */
export type EntryDiffers = "entry_differs";

/** Why a signed entry is not placed. */
export type PlaceRefused =
  | PrepareRefused
  | EntryDiffers
  | SignatureRefused
  | KeyNotAccepted
  | TeamDiffers
  | FileNotCarried
  | FilesUnavailable
  | ForeignCode;

/** What placing answers: the placing, the case and the entry's number, and either that it is public, and since when, or
 *  that its captured copy is still being carried and it goes on alone. Until it is public nothing of it is. Only a
 *  listing is ever answered so (rule: what never waits). */
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type Placed = { readonly placing: PlacingId; readonly case: Id<"CASE">; readonly entry: number } & (
  | { readonly state: "placed"; readonly at: Instant }
  | { readonly state: "going_on" }
);

/** What an act that never waits answers (rule: what never waits). */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type PlacedAtOnce = Extract<Placed, { readonly state: "placed" }>;

/** Takes a listing an owner signed, and places it on the case's public docket, answering it. The signer is the caller,
 *  and the record keeps both who signed and the session that delivered it; the public docket says only the key. A
 *  filing placed says so, as one being placed does and one whose entry stopped. The same signed entry sent again is
 *  answered as its placing stands; where that one stopped, it is signed anew, judged whole and with a placing of its
 *  own. Admitted to an owner of the case's project, in their own session, and to no administrator in their place. It
 *  asks for the member's password, as does every act here that changes the public docket. Rung: attested; what is
 *  public is not unsaid by taking it back (`effectOutside`). */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export declare const placeEntry: Op<
  Signed<ListingAsked>,
  Placed,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
>;

/** Takes a withdrawal an owner signed, and places it: each edition it names is stamped, stays readable, and is never
 *  stood behind again. An edition published later is not withdrawn by it. What rests on a withdrawn edition is raised
 *  for re-evaluation by whoever holds it, from the published record's moves. As `placeEntry` in all else. Rung:
 *  attested, and never undone. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:47afa3 — A withdrawal is not a correction
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export declare const withdrawEditions: Op<
  Signed<WithdrawalAsked>,
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
>;

/** Takes a court order's entry an owner signed, and places it: what it names is withheld from readers from that moment,
 *  wherever the published record has it, a document in each form in which it stands, and each edition reached says
 *  which order did it (`OrderedPart` of `slice/public-docket`); or an earlier order's hold ends, for the parts it
 *  names. The order's own copy is public with it where the owner has it carried. What it names in an edition's own
 *  words is withheld so, and nothing more. Nothing is destroyed: where the order requires that of a document, a copy or
 *  a whole edition, `deleteForCause` follows, naming this entry. As `placeEntry` in all else. Rung: attested, and never
 *  undone but by a later order. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export declare const enterCourtOrder: Op<
  Signed<OrderAsked>,
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
>;

/** A placing as members see it: the case and entry; what kind of thing was signed; who signed it and when; the session
 *  it was delivered by being the signer's own always; and how it stands: going on; placed; or stopped, with why, when
 *  it is prepared and signed again. For a deletion, `destroyed` is when the last of what it removes was gone from the
 *  team's store, `null` until it is. `drafted` is the mark of what the owner said of a disclosure or an order, where it
 *  began as a machine's draft, and `null` for anything else; a filing keeps its own. `printed` is what the owner said
 *  that the document of their own disclosure or order prints of anyone's home, with why an address was left visible,
 *  `null` to who may not see the document and once it was expunged; it is `null` as a whole for anything else, and for
 *  one that stopped. `filing` is `null` too where the caller may not see it. `letIn` is, for a deletion of what was
 *  unlawful to hold, that an owner has since let it in again (`letMaterialIn`): why, `null` once that was expunged, who
 *  and when; it is `null` where none has, and for anything else. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type PlacingShown = {
  readonly placing: PlacingId;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly place: EntryAsked["place"];
  readonly filing: FilingId | null;
  readonly drafted: DraftMark | null;
  readonly printed:
    | { readonly is: "none" | "covered" }
    | { readonly is: "left_visible"; readonly reason: string | null }
    | null;
  readonly letIn: { readonly reason: string | null; readonly by: Actor; readonly at: Instant } | null;
  readonly by: Actor;
  readonly signedAt: Instant;
  readonly stands:
    | { readonly is: "going_on" }
    | { readonly is: "placed"; readonly at: Instant; readonly destroyed: Instant | null }
    | { readonly is: "stopped"; readonly why: PlaceRefused | DeletionMoved | NotAnOwner; readonly at: Instant };
};

/** Takes a case, a position (or `null`) and a limit, and answers what was signed for its docket and by whom, newest
 *  first. Members alone are told who; a placing whose filing the caller may not see is left out until it is public.
 *  Admitted to a member's session. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:xx89t3 — Every authored act is attributed
export declare const placings: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<PlacingShown>,
  ArgumentsMalformed | NotASession | CaseUnknown | PositionMalformed,
  "look"
>;

// ---- deleting for cause ----

/** What `beforeDeletion` told, opaque: given back with the deletion, so that nobody deletes what they were not told of.
 *  */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionSeen = Branded<string, "DeletionSeen">;

/** What an owner is told before a deletion:
 *  - `order`: for one a court ordered, what the entry named says of the order and what it requires; `null` on the other
 *    ground;
 *  - `document`: for a document, each edition it goes from, by number, the fingerprint that one states of it, and the
 *    findings there that rest on it, whose conclusions are not changed; and whether that edition's own signed words
 *    still quote it or say what it held: `withheld` by an order, `readable`, or `none`
 *    found. Those words stay in the signed text whichever it is. Then each other fingerprint it stands under
 *    (`OtherForm`); and `neverWhole`, always `true`: none of these editions can ever again be checked whole. It is
 *    `null` for anything else;
 *  - `whole`: for an edition, that all of it goes; and what a later edition could bring again: `materials`, by their
 *    digests, those it carries still that the order names by no part of their own; and `findings`, where `touched` marks
 *    one that rests on what the order does name so, or on a document deleted there before, or whose own words the order
 *    does, so that it returns only changed. Whether
 *    the order allows any of it is for the owner to read in it. It is `null` for anything else;
 *  - `goes`: how many files the team's copy would no longer hold;
 *  - `stays`: each file that stays in public, once, and where: one of what is deleted that another published edition or
 *    docket entry of the team's carries too, which is still served there and is destroyed only once the last of them is
 *    deleted, each by its own project's owner; and every other copy that is published of a document which holds a file
 *    marked `cause` or which that file was made from, as of a photo marked anew, and of any other that holds the same
 *    bytes as that one. `cause` marks each such other copy, and a file of the document or the copy that is the cause:
 *    their owners are then told;
 *  - `held`: the documents the caller may see that hold in the team's record a file so marked, or that its published
 *    copy was made from, or the same bytes as that one, which an expunging of its own removes (`intake/withholding`),
 *    and never this. What else holds the bytes of a document published only as a copy, and an archive that holds a file
 *    so marked and is published only beside something else cut from it, are found, here and for `stays`, where the
 *    caller may see that document or that archive. That there may be others is told to everyone alike, since whoever
 *    may act on one is told by an item (`DOCKET_SIGNING_ITEMS`), whatever the caller could see;
 *  - `underHold`: whether a litigation hold stands, `null` where that could not be told. Neither ground waits for one,
 *    and each removal is recorded with it: whoever placed any hold in the team is told (`publishedRemovedUnderHold` of
 *    `slice/publication`);
 *  - `elsewhere`, always `true`: what others copied, brought in or refer to is not reached;
 *  - `host`, always `true`: the hosting provider may be able, for a time, to restore what was deleted. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type DeletionTold = {
  readonly order: { readonly requires: AsData<CourtOrder>; readonly says: string } | null;
  readonly document: {
    readonly from: readonly {
      readonly edition: number;
      readonly material: Sha256Hex;
      readonly findings: readonly Id<"INQ">[];
      readonly ownWords: "withheld" | "readable" | "none";
    }[];
    readonly otherForms: readonly OtherForm[];
    readonly neverWhole: true;
  } | null;
  readonly whole: {
    readonly edition: number;
    readonly materials: readonly Sha256Hex[];
    readonly findings: readonly { readonly inquiry: Id<"INQ">; readonly touched: boolean }[];
  } | null;
  readonly goes: number;
  readonly stays: readonly {
    readonly file: Sha256Hex;
    readonly at: readonly AsData<FilePlace>[];
    readonly cause: boolean;
  }[];
  readonly held: readonly InformationId[];
  readonly underHold: boolean | null;
  readonly elsewhere: true;
  readonly host: true;
  readonly seen: DeletionSeen;
};

/** Takes a deletion as it would be asked, and answers what the owner is told before they act, writing nothing. Admitted
 *  to an owner of the case's project, in their own session. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const beforeDeletion: Op<
  DeletionAsked,
  DeletionTold,
  ArgumentsMalformed | NotASession | NotAnOwner | PrepareRefused,
  "look"
>;

/** What `beforeDeletion` told has changed since. It is read again. */
export type DeletionMoved = "deletion_moved";

/** Takes a deletion an owner signed and what they were told, and deletes: from the commit of its entry nobody is shown
 *  what it names, and its files are then destroyed, again until they are gone. A document goes alone: its edition stays
 *  readable and says what was done and why, its conclusions stand, and what rests on the edition counts as before. An
 *  entry whose copy goes stays whole but for that copy. Of an edition the number, the fingerprint and the stamps stay,
 *  with one that says it was deleted and why; what rests on it is raised for re-evaluation as on a withdrawal. What was
 *  deleted as unlawful to hold is refused when it is brought again, until an owner lets it in (`letMaterialIn`).
 *  Whoever may act on what else still holds the material is told (`DOCKET_SIGNING_ITEMS`). As `placeEntry` in all else.
 *  Rung: attested, and never undone, since it is public and takes the member's key, and publishes nothing. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:17htym — Publication is one-way
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:18rb1g — The marker that says a piece of work is complete is written last
export declare const deleteForCause: Op<
  Signed<DeletionAsked> & { readonly seen: string },
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused | DeletionMoved,
  "authored"
>;

/** Takes what was deleted as unlawful to hold, by the entry that deleted it, or by a document that an edition or a
 *  docket entry may not bring for it (`MaterialUnlawful`), and why it may be held and published after all; and lets the
 *  document that entry deleted be brought in public again (`letInAgain` of `slice/public-docket`). The reason is kept
 *  first, where every member reads it (`PlacingShown`): after a stop between, the same again goes on. It brings back
 *  nothing that was deleted, ends no order, and lifts no other deletion's refusal, though it is of the same document:
 *  of a document it lets in what the earliest of these deleted, and the answer names its entry. Admitted to an owner of
 *  the project whose case that entry is on. Rung: reasoned. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:xx89t3 — Every authored act is attributed
export declare const letMaterialIn: Op<
  {
    readonly material: { readonly case: string; readonly entry: number } | { readonly document: string };
    readonly reason: string;
  },
  { readonly by: EntryRef; readonly at: Instant },
  | ArgumentsMalformed
  | NotASession
  | CaseUnknown
  | EntryUnknown
  | DocumentUnknown
  | NotRefused
  | NotAnOwner
  | TextMalformed,
  "authored"
>;

/** No deletion as unlawful to hold keeps that document from being brought in public: none stands of it, nor of another
 *  of the same bytes. */
export type NotRefused = "not_refused";

// ---- the numbers of a case in a team's copy put back ----

/** Takes a case with its project; the last edition and entry of it that the owner knows to have been published, by
 *  number and the digest of the text, `null` for none; and how they know; and settles how the case's numbers stand in a
 *  team's copy put back (`settleNumbers` of `slice/public-docket`), answering that. It is the owner's word, from what
 *  the team's old public address, another team's copy or a reader's shows, and no check here can tell. It is kept
 *  first, where every member reads it (`numbersSaid`): after a stop between, the same again goes on. It may be said
 *  again as something later comes to light. An order or a deletion that the copy lacks is then placed again, by an
 *  entry of its own. Admitted to an owner of the project. Rung: reasoned. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:xx89t3 — Every authored act is attributed
export declare const settleCaseNumbers: Op<
  {
    readonly case: string;
    readonly project: string;
    readonly edition: { readonly number: number; readonly sha256: string } | null;
    readonly entry: { readonly number: number; readonly sha256: string } | null;
    readonly why: string;
  },
  { readonly said: NumbersSaid["said"]; readonly stand: AsData<NumbersStand> },
  ArgumentsMalformed | NotASession | NotAnOwner | NumbersUnsure | TextMalformed,
  "authored"
>;

/** Takes a finding with its project, every version of it that the owner knows to have been published and this copy
 *  lacks, by its number and the digest of its signed text, oldest first; and how they know; and settles that finding's
 *  numbers, which run through every case (`settleFinding` of `slice/publication`). As `settleCaseNumbers` in all else.
 *  Rung: reasoned. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:6cn64k — A finding serves many cases, and a project may span several
// canon:xx89t3 — Every authored act is attributed
export declare const settleFindingNumbers: Op<
  {
    readonly finding: string;
    readonly project: string;
    readonly later: readonly { readonly edition: number; readonly sha256: string }[];
    readonly why: string;
  },
  { readonly said: NumbersSaid["said"] },
  ArgumentsMalformed | NotASession | NotAnOwner | NumbersUnsure | TextMalformed,
  "authored"
>;

/** What an owner said of numbers in a team's copy put back: the statement, by a name of its own; of which case or
 *  finding; what they gave; why, `null` once that was expunged; who and when. The latest of a case or a finding
 *  governs, and none is removed. */
export type NumbersSaid = {
  readonly said: Branded<string, "NumbersStated">;
  readonly of:
    | {
        readonly case: Id<"CASE">;
        readonly edition: { readonly number: number; readonly sha256: Sha256Hex } | null;
        readonly entry: { readonly number: number; readonly sha256: Sha256Hex } | null;
      }
    | {
        readonly finding: Id<"INQ">;
        readonly later: readonly { readonly edition: number; readonly sha256: Sha256Hex }[];
      };
  readonly why: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes a position (or `null`) and a limit, and answers what owners said of numbers, newest first. One about a case or
 *  a finding of which nothing published is held here is left out for a caller who may not see the project given with
 *  it. Admitted to a member's session. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export declare const numbersSaid: Op<
  { readonly after: string | null; readonly limit: number },
  DocketPageOf<NumbersSaid>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
>;

// ---- when a cited document changes ----

/** Why a passage a case quotes can't be compared with newer copies: the history of its document's address can't be
 *  read; the document is not held, or not one the owner may see; it is out of use now; or the record has not the words.
 *  */
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
export type CitedUntold = "history_unread" | "not_held" | "not_in_use" | "words_not_kept";

/** A passage a case quotes that a newer copy of its document no longer holds, holds changed, or cannot be told to hold:
 *  the edition; the document cited and the newer one, `null` where which newer copies there are can't be told; the
 *  words as the case quotes them; and how they stand there, worked out afresh. */
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
export type CitationMoved = {
  readonly edition: number;
  readonly document: Id<string>;
  readonly newer: InformationId | null;
  readonly quoted: string;
  readonly survives: Survival | { readonly grade: "undetermined"; readonly why: CitedUntold };
};

/** Takes a case, a position (or `null`) and a limit, and answers the passages its newest standing edition (rule: newest
 *  standing edition) quotes that changed since or can't be told of, for an owner of the case's project alone: whoever
 *  else asks is refused alike whether or not any did. A newer document the owner may not see is left out, and `of`
 *  always says so. `untold` names, on every page alike and each with why, the documents that edition cites of which a
 *  passage can't be compared and no newer copy is listed, never read as nothing moved. The edition is neither marked
 *  nor altered by it. Admitted to their session. */
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:17htym — Publication is one-way
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const citationsMoved: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<CitationMoved> & {
    readonly untold: readonly { readonly document: Id<string>; readonly why: CitedUntold }[];
    readonly of: "copies_you_may_see";
  },
  ArgumentsMalformed | NotASession | CaseUnknown | NotAnOwner | PositionMalformed,
  "look"
>;

// ---- what members are told ----

/** What an item about the public docket says is to be done: say whether something later was published than a team's
 *  copy put back holds; list a response, a statement, a newer edition or a disclosure the docket owes; say that a
 *  response was withdrawn, or, of one the docket doesn't owe, decline it; enter a court order; disclose a contradiction
 *  or something else found since; or decide on an outcome, or on something a member chose for the public docket. The
 *  last says that not all could be looked for, so that more may have to be disclosed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type DocketOwesCode =
  | "numbers_to_compare"
  | "response_owed"
  | "response_withdrawn"
  | "statement_owed"
  | "edition_owed"
  | "disclosure_owed"
  | "order_to_enter"
  | "contradiction_found"
  | "late_disclosure"
  | "listing_chosen"
  | "not_looked_for";

/** What an item about a placing that stopped says: that the entry is to be prepared and signed again. */
export type PlacingStoppedCode = "sign_again";

/** What an item about a published case's cited passage says. The first three say how it stands in the newer copy: there
 *  but changed; not there; or that it cannot be told. The others go with one of them and are never said alone: that
 *  what brought it about is a newer copy of the document cited, or that it can't be told which newer copies there are;
 *  and that it was worked out by comparing the two texts.
 *  A copy that leaves the passage unaffected raises nothing. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
export type PublishedCitationCode =
  "changed" | "not_found" | "undetermined" | "newer_copy" | "newer_copies_unknown" | "by_comparison";

/** What an item about published material says: that it was removed from the team's record, or deleted from another
 *  edition or entry, as unlawful to hold, by a court's order, or on a lawful demand, and that a published edition or
 *  entry carries it still. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type StillPublishedCode = "unlawful_still_published" | "ordered_still_published" | "demanded_still_published";

/** What an item about a document of the record says: that a file it holds was deleted from what the team has published,
 *  as unlawful to hold or by a court's order. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type StillHeldCode = "unlawful_still_held" | "ordered_still_held";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each addressed
 *  to owners goes to the owners of the case's project as they stand when it is read, and is seen by them alone. No item
 *  of any kind names a project, a document or a filing that its reader may not see.
 *
 *  An item about a case gives as its subject's title what the public record shows of the newest edition's: where a
 *  court order withholds it, the words that stand there in its place (`slice/case-document`'s `orderedWords`), since
 *  the item is an owner's to act on all the same; and `null` where that edition is deleted, since no title is then
 *  held.
 *
 *  A To-do for each thing `docketOwes` answers, and for each filing a member chose to have in public that is not owed,
 *  to the owners. It leaves by `placeEntry`, `enterCourtOrder`, `settleCaseNumbers` or `declineFiling`, as fits, and by
 *  itself once it is no longer owed. For a response that its sender withdrew it says so, and offers `placeEntry` alone,
 *  for the entry that one was withdrawn; for one the docket doesn't owe, `declineFiling` alone.
 *
 *  Of the same kind, one To-do for each case, to the owners, while something could not be looked for that its newest
 *  standing edition may have to disclose: which, as `docketOwes` names it in `untold`; raised as of when that edition
 *  was published. While no reader of late disclosures is registered, which no owner can mend, `docketOwes` alone says
 *  that they were not looked for. It leads to `placeEntry`, for a disclosure an owner knows of all the same, and leaves
 *  by itself alone, once all is looked for.
 *
 *  A To-do for each placing that stopped, to who signed it and the owners; it leaves by an act that places the same, or
 *  by the general "resolve". Of a response that its sender withdrew there is none, since another entry is then owed.
 *
 *  A Noticed item for each passage and newer copy that `citationsMoved` answers, to the owners, once: worked out again
 *  or not, the same pair never raises a second. It asks for nothing: a member may start the next edition. It leaves
 *  when one is published. A project may set it aside.
 *
 *  A To-do for each published edition or docket entry that still carries what was removed as unlawful to hold, by a
 *  court's order or on a lawful demand, whether the record gave it up or `deleteForCause` deleted it elsewhere, in the
 *  same case too, to the owners of that case's project, naming the ground and the day and nothing else of what was
 *  removed: not the document, the other case, or who acted. It offers `beforeDeletion` of the document or the copy, but
 *  for a lawful demand, which is no ground to delete what is published; it leaves by `deleteForCause` or by the general
 *  "resolve", since the document may rightly stay. Each removal raises its own, one of the same ground too and though
 *  an earlier one was resolved, and none for a place deleted since. On the confidential ground nothing is said: what
 *  was published is public. A place that carries an archive the record learns only later to hold what was removed raises
 *  its own, as the record learns of it. What the record gave up counts as carried where its own bytes were carried as it was
 *  removed, whichever document they came there by and though that one is gone, so that a file or an archive brought in
 *  again and removed again raises its own; where it is published, or another document of the record that held the same
 *  bytes as it was removed and holds them yet (`documentsGone` of `intake/withholding`), as a copy made of it too; or
 *  where one of these, or an archive it was cut from that is such a document, is carried as an archive beside something
 *  else cut from that; whoever may act on that document is told by `intake/withholding` (`WITHHOLDING_ITEMS`). None is
 *  raised where a place carries only a copy made of a document of the same bytes, or only an archive that held them,
 *  and the record gave that document or that archive up before: it no longer says then that they were the same.
 *
 *  A To-do for each document of the record that still holds a file marked `cause` in `DeletionTold`, or that its
 *  published copy was made from, or the same bytes as that one, for each deletion of one here, to whoever `holdersOf`
 *  of `intake/capture` says is told, and seen only by who may see the document. Where those are projects' owners it
 *  names to each caller only the projects they see, and isn't shown to one who sees none of them. It names the ground
 *  and the day, and offers `expungeDocument` of `intake/withholding`; it leaves by the general "resolve", and by itself
 *  once the document is gone. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:ngdkqw — What has already crossed stays crossed
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export declare const DOCKET_SIGNING_ITEMS: readonly [
  ItemKind<DocketOwesCode>,
  ItemKind<PlacingStoppedCode>,
  ItemKind<PublishedCitationCode>,
  ItemKind<StillPublishedCode>,
  ItemKind<StillHeldCode>,
];

// ---- removing what may not be held ----

/** Words held here that may be expunged: why a home address was left visible in the document of an owner's own
 *  disclosure or order (`PlacingShown`'s `printed`), by its placing; why a document was let in again (`letMaterialIn`),
 *  by the deletion's entry; or why an owner said what they did of a case's or a finding's numbers, by that statement
 *  (`NumbersSaid`). What a filing states is `slice/docket`'s to expunge. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ReasonPlace =
  | { readonly at: "address_left_visible"; readonly placing: string }
  | { readonly at: "let_in"; readonly case: string; readonly entry: number }
  | { readonly at: "numbers"; readonly said: string };

/** Takes what is to go, the ground and why, and removes it for good, with every plain digest over it, by which it could
 *  be found by trying, leaving that it was done, on what ground, why, by whom and when. Why is kept for good and
 *  travels with an export, so it never holds what is removed. An entry of an owner's own whose reason goes before it is
 *  public stops in the same commit (`DocumentBarred`); what was let in stays let in, and numbers settled stay settled.
 *  It reaches the team's record alone, never the public docket. Under a litigation hold the confidential ground waits,
 *  and the other three go on. Admitted to a session of a member who holds contribute and may see the document the
 *  reason is about. It asks for the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export declare const expungeReasons: Op<
  {
    readonly places: readonly ReasonPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly at: Instant },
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
>;

// ---- for the packages above ----

/** A position in a feed of this package's. Positions only increase. */
export type SigningPosition = Branded<number, "SigningPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold covered it or could not be asked, in order, for the package that keeps the holds: the
 *  placing whose reason for an address left visible went; the deletion's entry of which why its document was let in
 *  again did; or the statement of numbers whose reason did. `over` is what the hold was asked of, by which its placers
 *  are found, `null` for the whole store. What was deleted from the published record is told by
 *  `publishedRemovedUnderHold` of `slice/publication` alone. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const signingExpungedUnderHold: (
  signing: DocketSigning,
  after: SigningPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: SigningPosition;
    readonly what:
      | { readonly placing: PlacingId }
      | { readonly letIn: EntryRef }
      | { readonly numbers: NumbersSaid["said"] };
    readonly project: Id<string>;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: SigningPosition | null;
};

/** Takes the handle, and returns the published lane of the timeline (`registerTimelineSource`, under the name
 *  `published`), in "what we did": each edition published of a case with a finding whose question, which the call may
 *  see, is about something asked for; and each entry on such a case's public docket, on its day and, for one that lists
 *  a response, on the day that came. That a response was withdrawn is the entry on its day alone, and never when that
 *  response came or was withdrawn. An entry an order withholds is its number and day alone, and a deleted edition its
 *  number and the days it was published and deleted. It gives nothing of the team's own shelf, and no item is evidence.
 *  An edition or an entry has no id of its own, so an item's `id` is none that anything else answers to: it is the
 *  case's with the number after it (`CASE-…#edition-2`, `CASE-…#entry-4`). What has two days is two items of the same
 *  `id`. Their kinds are `edition_published`, `edition_deleted`, `entry_` with the entry's kind, `entry_withheld` and
 *  `response_received`. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
// canon:3f6drk — A docket entry never makes anything evidence
export declare const publishedLane: (signing: DocketSigning) => TimelineSource;
