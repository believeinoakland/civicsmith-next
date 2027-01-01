// The contract of `slice/docket-signing`: everything that an owner of a case's project signs for its public docket,
// and all that the docket still owes. Signed and placed here are what members filed, that a response was withdrawn,
// what a newer edition changed, late disclosures, standing given to others, withdrawals, and deletions for cause. No
// act here changes a signed edition, and nothing on a docket is evidence. No act carries out a court's demand that
// something published be taken away.
// canon:a74mwp — Civicsmith has no act that carries out a court's demand to take something published away
//
// What members file, whom it is from, how it stands and whether it may be published are `slice/docket`'s, below this
// package, which asks it (`mayPublish`) and tells it what became of a filing's entry (`entryMoved`). The public docket
// itself, its entries' form, their stamps, what was deleted as
// unlawful to hold and how a case's numbers stand are `slice/public-docket`'s, and the published editions and files
// `slice/publication`'s: this package prepares the text, hands the signed entry over, and keeps who signed it, which
// the public record never says. Reading a docket without an account, and its feed, are `slice/public-read`'s. A
// correction is a new edition, written and signed as every edition is, and only told of here.
//
// It lives in the meaning scope. What only owners are told says so where it is declared. What an answer names of a
// filing or a document that the call may not see is `null`, as each says, and one it may not see is refused as one
// that does not exist.
//
// Rule: newest standing edition. A case's newest standing edition, here, is its newest, where that is not withdrawn; a
// case whose newest is withdrawn has none, and an older one never takes its place.
//
// Rule: what never waits. A withdrawal and a deletion wait for nothing: not for another placing, a
// counsel matter, a litigation hold or a file. They are public when their act answers, or refused; and what else was
// being placed on that docket stops, to be signed again; but what a stopped call left of an act that never waits, or
// of any entry that is public already, is finished first, by the next such act or by `docket-placing`.
//
// Rule: words that accuse. What the team writes for an entry, in a disclosure, an outcome, the summary of a reaction, a
// reason, or a line on where a document came from that is more than an address, stands in public for good, and never says that somebody broke or followed a rule, nor calls a person or an
// office corrupt, a liar or the like: it says what happened. It is judged by `accusingUnlessGiven` of
// `found/rule-questions`, as the entry is prepared and each time it is composed again until it is public, and refused
// (`WordsAccuse`); in quotation marks too, since no document's text is at hand here to tell whether it has the words: the
// document itself goes with the entry. Names, places and what others sent aren't judged, nor what is quoted of an edition.
// The reason of a deletion isn't either: nothing may hold up taking away what is unlawful to hold, and the reason may say
// that it is.
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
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
// Rule: the file a placing carried. Every placing is kept before the first part of its file is put, so none is ever put
// that no placing knows of. Once it was refused or stopped, whoever ended it, the call or `docket-placing`, abandons
// its open uploads and then has the file dropped from the public store (`dropCarried` of `slice/publication`), again
// until that is accepted, for which the digest is kept. A file that another placing here still carries stays until the
// last of these has ended; one that something published carries stays, which `slice/publication` judges.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the
// filing and the document by their ids; and as facts (`RefusalFact` of `kernel/ops`) what has none: the edition or the
// entry by its number (`edition`, `entry`), with its case where that is another's (`case`); a file or a fingerprint
// (`file`); the field that is wrong (`field`), a text's length and its bound (`size`, `bound`), and each of its words
// that accuses (`forbidden_word`); the words of each thing in an owner's own document of which somebody has still to say
// why it is no person's address or number (`contact`); and every bar
// (`bar`). What `slice/public-docket`, `slice/publication` and `slice/docket` told of their own refusal is passed on
// whole, but for a document or a filing the caller may not see, which is then only said to be one.
//
// Rule: what a copy put back can't tell. In a team's copy put back an entry may be public of which it doesn't tell what
// it is: one held here that nothing here says who placed (unnamed), or one that it lacks (`entriesLacking` of
// `slice/public-docket`), which a row here may name all the same, or a filing that the caller may see and that stands
// listed by it (`undisclosedOf`, which no member calls, goes by the rows alone). Each may have done what it could have
// by the time it was public, but for what a later entry is known to have done: whoever signed that one was told of those
// before it. Once that later one is taken back, any after it may have done the same again, before the one that takes it
// back here too, since one that is lacking may have taken it back first. Of that it is told as follows, never that it
// surely was, or surely wasn't, done; and in a team that never put a copy back there is none of it.
//
// | What it may have done | Told by | Unnamed | Lacking, named here | Lacking, else | Until |
// |---|---|---|---|---|---|
// | listed a filing | `docketOwes`, the To-do, `prepareEntry` | where one filing alone fits it and it is no disclosure, that it did; else `mayBeListedAs` | that it did: nothing is owed | `mayBeListedAs`, for one filed by then | it is listed or declined |
// | quoted an edition | the same | its text says | `mayBeListedAs`, as no row says which | the same, for one published by then | it is quoted |
// | disclosed a conflict, or what is `late` | `docketOwes`, `undisclosedOf`, the To-do | `mayBeDisclosed`, of a disclosure | that it did, or `mayBeDisclosed` where what it answered isn't kept | `mayBeDisclosed`, for a conflict raised by then and all that is `late` | it is disclosed |
// | taken an earlier entry back, so that what that did is owed again | `docketOwes`, a To-do of its own | its text says | `untold` has `taken_back` | the same | none before it stands here that would owe something again; the To-do goes by the general "resolve" too |
//
// One that a row here names only as carrying a copy lists a filing or is a disclosure, and which can't be told; it quotes
// no edition and takes nothing back. One that a row names as a deletion did none of these.
//
// Each ends too once the entry is taken back by one held here. Of an entry that is lacking it ends once an owner has
// said that nothing is (`settleCaseNumbers`), which can't be said while something here names one; an unnamed one is
// held all the same, and nothing said of the numbers tells what it did. Until one has said, any number may be lacking
// that were public before the copy was put back: each is told so, and `notAllNamed` is `true`. It is so too where more
// than a hundred that the copy lacks may have done it, of which the last hundred are named: a last number that is
// mistyped is said again rightly before any other entry is placed.
//
// What an owner does goes by what the public docket shows. An entry that the copy lacks and that listed, quoted or
// disclosed something they take back by its number (`take_back`), and sign that anew. One that took an earlier entry
// back is final and stays: they take that earlier one back here too, and are told then which of the lacking may have done
// the same again; or, where none that stands here was taken back, they put the To-do away. Of most of the lacking nothing
// here tells what they are, and whoever takes such a one back is told that first (`lacksTarget` of `EntryTold`), but not
// of one that something here names. One can't be taken back that is known here to be final (`entry_final`).
// A filing that stands listed by the one taken back is owed again where it was, one that the owner may not see too. Where
// an entry that is lacking took that one back in public already, the owner takes it back here once more, by its number,
// and the filing is owed again.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { ContactFinder, DetailPlace } from "@civicsmith/found-jurisdictions";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { FilesUnavailable } from "@civicsmith/intake-captured-files";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type { InboxId } from "@civicsmith/intake-inbox";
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
  ContactOwned,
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
  NothingThere,
  PlacingBar,
  PositionMalformed,
  TextMalformed,
  TodayReader,
} from "@civicsmith/slice-docket";
import type { HomeDetailsPrinted, PublicBySaid } from "@civicsmith/slice-docket-documents";
import type { Inquiries, PersonNamed } from "@civicsmith/slice-inquiry";
import type {
  CaseUnknown,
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
import {
  beforeDeletion as beforeDeletionImpl,
  citationsMoved as citationsMovedImpl,
  DOCKET_SIGNING_PACKAGE as DOCKET_SIGNING_PACKAGEImpl,
  deleteForCause as deleteForCauseImpl,
  docketOwes as docketOwesImpl,
  expungeReasons as expungeReasonsImpl,
  letMaterialIn as letMaterialInImpl,
  numbersSaid as numbersSaidImpl,
  PLACING_ID as PLACING_IDImpl,
  placeEntry as placeEntryImpl,
  placings as placingsImpl,
  prepareEntry as prepareEntryImpl,
  settleCaseNumbers as settleCaseNumbersImpl,
  settleFindingNumbers as settleFindingNumbersImpl,
  withdrawEditions as withdrawEditionsImpl,
} from "./src/declare.ts";
import { signingExpungedUnderHold as signingExpungedUnderHoldImpl } from "./src/expunging.ts";
import { DOCKET_SIGNING_ITEMS as DOCKET_SIGNING_ITEMSImpl } from "./src/items.ts";
import { publishedLane as publishedLaneImpl } from "./src/lane.ts";
import {
  registerLateDisclosures as registerLateDisclosuresImpl,
  undisclosedOf as undisclosedOfImpl,
} from "./src/owed.ts";
import { DOCKET_SIGNING_READINGS as DOCKET_SIGNING_READINGSImpl } from "./src/readings.ts";
import { startDocketSigning as startDocketSigningImpl } from "./src/start.ts";

// ---- binding ----

/** What the package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Who signed each public entry is only added to and is exported; so is that an owner was told of a
 *  thing, that one let a document in again, and what one said of a case's numbers; all in a team's copy of either kind,
 *  since none is a source's. The session that delivered an act travels for administrators only, and so does a signed
 *  entry whose placing is not done: put back, it is followed as after any stop where the public docket has it there,
 *  and is dropped where it has not, since it may have gone on where the copy was made. The filing of each entry placed
 *  that the public docket has there is seen to say so, though the copy's docket was read before that was kept. So is
 *  that of an entry which became public after these tables were read into the copy, of which nothing here tells, where
 *  one filing alone fits it (`filingsFitting` of `slice/docket`) and that one no other such entry, but never of a
 *  disclosure, which an owner may have written in the same words to answer something else: nobody is said to have
 *  signed it, since the public entry has the key and the signature and nothing here says whose they are, and `placings`
 *  has none of it. One taken back since lists nothing, and no filing is said to have been listed by it. What can't be
 *  told is said as it is owed (rule: what a copy put back can't tell). */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const DOCKET_SIGNING_PACKAGE: PackageDeclaration<MeaningScope> = DOCKET_SIGNING_PACKAGEImpl;

/** What the package's rows name, for an export: documents and filings by their ids, cases and entries by theirs, and no
 *  file of its own. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_SIGNING_READINGS: OwnerReadings = DOCKET_SIGNING_READINGSImpl;

/** The id kind of a placing: prefix `DPLC`, opaque. It is never published. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const PLACING_ID: IdKind<"DPLC"> = PLACING_IDImpl;

/** A placing's id: one owner's act of signing an entry or a deletion. */
export type PlacingId = Id<"DPLC">;

/** The handle of this package, given by the composition root to the packages above. */
export type DocketSigning = Branded<object, "DocketSigning">;

/** What the package is given at startup. What it asks of each handle: of the docket, which alone says it, what a filing
 *  is and whether something may be published; of capture and withholding, a document held, what was made of one, and
 *  one expunged; of review, newer copies; of file safety, through which alone it reads a file, its bytes; of content,
 *  how a cited part stands in a newer copy; of renditions, the copy in which a document travels. By the record's hold
 *  it asks who saw a document since removed; `team` is the team recorded, which every entry names; `whole` the context
 *  that sees everything, for what asks no caller; and by the jurisdiction a telephone number, a street address or an
 *  e-mail address is told in the words of an entry (`EntryTold`). */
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
 *    ownership again before the entry is placed, and asks again whether what the entry brings may be published. In a
 *    team's copy put back it first settles what that brought (`DOCKET_SIGNING_PACKAGE`).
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
export const startDocketSigning: (
  start: DocketSigningStart,
) => Outcome<
  DocketSigning,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startDocketSigningImpl;

// ---- what the docket owes ----

/** Something the case would have had to disclose, as the package that knows it gives it: its own key for it, the same
 *  each time; which code of that package's says what it is, with the values its words take; and since when it stands.
 *  Under one key that may be later than was given before, as of something that went and came again; an entry that
 *  answered the key answers it all the same. `of` is there where one thing may come to be told first one way and then another:
 *  it names the thing, and is the key of one way or stands before the key of each, with a space between. Then an entry
 *  answers its key only while no later one that stands answers another of the same thing, so that each way is owed again
 *  once it isn't the docket's last word. `stated` is there where it is an outcome that the edition states: the words in
 *  which it does, and whether the team doesn't stand by it any more (`over`), its record leaves it `undetermined`, or that is so
 *  since a document was `removed` for good, by which the To-do says which it is.
 *
 *  One that reads `borne_out` is the other way about: the record bears out what the edition states, an outcome or an act, as
 *  far as the call can be told. It is given whether or not the docket says anything of it, with `of`, and with `says` `null`
 *  where nothing has the words. It is owed only while the last entry known to stand on the same thing was of that
 *  edition and answered another of its ways, and never since before that entry was public. Its giver gives it only where what
 *  all of the project see bears that out too: else an owner who sees more would be told to take back what the others
 *  are owed, and each would undo the other's entry without end. What answers a key answers it for every later edition, so a
 *  key of what each edition states anew has the edition in it. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type LateDisclosure = {
  readonly key: string;
  readonly of?: string;
  readonly code: ForeignCode;
  readonly values: Readonly<Record<string, string | number | boolean | null>>;
  readonly since: Instant;
  readonly stated?:
    | { readonly says: string; readonly reads: "over" | "undetermined" | "removed" }
    | { readonly says: string | null; readonly reads: "borne_out" };
};

/** Answers, for an owner's call and a case's newest standing edition (rule: newest standing edition), what a signing
 *  today would have to disclose of it that it does not, contradictions left out, which the docket asks for itself;
 *  `null` among them for each thing of it that cannot be told, `acceptance_ended` for what isn't known of another team's
 *  finding since nobody accepts it any more, which an owner can end, and `null` alone where nothing can be told. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type LateDisclosures = (
  ctx: CallContext,
  edition: EditionRef,
) => Promise<readonly (LateDisclosure | "acceptance_ended" | null)[] | null>;

/** A reader of late disclosures is already registered. */
export type LateDisclosuresRegistered = "late_disclosures_registered";

/** Takes the handle and the reader the package that checks a case before it is signed offers
 *  (`slice/case-preparation`), and registers it; there is one. Until it is, `docketOwes` says that these were not
 *  looked for. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const registerLateDisclosures: (
  signing: DocketSigning,
  reader: LateDisclosures,
) => Outcome<true, LateDisclosuresRegistered> = registerLateDisclosuresImpl;

/** One thing the first shelf owes, each until it is done:
 *  - `numbers`: a team's copy was put back, and nobody has said whether something later was published on the case:
 *    nothing of it can be placed until an owner has (`settleCaseNumbers`). The last edition and entry held here, by
 *    number;
 *  - `filing`: a filing the docket owes, with what keeps it from being placed, as `slice/docket`'s `filingsOwed`
 *    answers it; for a response that its sender withdrew, the day they did: what is owed is then the entry that says
 *    so; and `mayBeListedAs`, the entries, by number, of which one may list it already, this filing or another, in a
 *    copy of the team put back; and `notAllNamed`, that others may that aren't among them (rule: what a copy put back
 *    can't tell). An owner compares them; once such an entry is taken back it lists nothing, and is named no more;
 *  - `new_edition`: a later edition that no entry is known to quote; and by which entries it may be quoted already, as
 *    for a filing;
 *  - `contradiction`: a conflict a signing today would have to disclose of a finding of the newest standing edition,
 *    unresolved or held irreconcilable (rule: newest standing edition), that neither the edition nor an entry
 *    discloses; and how it stands, which the disclosure says. `candidate` is `null` where the owner may not see its
 *    other side, and one entry then answers every conflict of that finding whose other side its signer could not see as
 *    they signed, for every owner alike, and no other: one they could see is answered by its own id, and one that could
 *    not be read then stays owed. A disclosure of the edition counts for a conflict only where it can be told that it
 *    is of that one, and, where it states no other side, that this stood as the edition was signed, not as it was
 *    published. Where it can't, as where it may be of another in the same words, one settled, purged or
 *    expunged since among them, each that it may be of is owed, and `mayBeDisclosed` says so; so too, of what was
 *    acknowledged before a copy of the team was put back, where it may be of one that the copy doesn't tell of; and of
 *    what an entry of the case, on whichever edition, may disclose of which such a copy doesn't tell what it answered
 *    (rule: what a copy put back can't tell). One that answered several whose other side its signer couldn't see says
 *    nothing of those before it, since its signer was told of all together, and not of each.
 *    `mayBeDisclosed` goes by what the owner may be told: of a conflict whose other side they may not see, or that was
 *    settled or went, only that it is there. So one may be owed to them
 *    that an owner who sees more is not told of. For those whose other side they may not see it is `true` where it is so
 *    of all. `otherLimited`: the owner sees the other side and not every member may, so that the entry says that the
 *    finding rests on a side in conflict with a record not shown, and nothing of what that is or whose. `readInPart`:
 *    more stands at a side the owner may see than was read, or may, so that the words of the disclosure claim no more.
 *    The sides are read at their candidate (`slice/contradiction`);
 *  - `late`: what `LateDisclosures` gave, that no entry is known to disclose; and `mayBeDisclosed`, that such an entry
 *    may. It is so of every one while there is such an entry, whatever its `since`, which may be later than it was when
 *    the entry answered it, but for one before the last that is known to have answered it and was taken back. `entry` is
 *    there of one that reads `borne_out` alone: the entry that says otherwise. An owner takes that one back, or adds one
 *    that answers this.
 *
 *  An entry since taken back lists, quotes and discloses nothing: what it answered is owed again.
 *
 *  A withdrawal owes nothing: it is an entry itself. What came of a case, as an entry says it, is never owed; that an
 *  outcome which the edition states is over is, as `late`. */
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
      readonly mayBeListedAs: readonly number[];
      readonly notAllNamed: boolean;
    }
  | {
      readonly owes: "new_edition";
      readonly newer: number;
      readonly mayBeListedAs: readonly number[];
      readonly notAllNamed: boolean;
    }
  | {
      readonly owes: "contradiction";
      readonly edition: number;
      readonly finding: Id<"INQ">;
      readonly candidate: CandidateId | null;
      readonly standing: ToDisclose["standing"];
      readonly otherLimited: boolean;
      readonly readInPart: boolean;
      readonly mayBeDisclosed: boolean;
    }
  | {
      readonly owes: "late";
      readonly edition: number;
      readonly late: LateDisclosure;
      readonly entry?: number;
      readonly mayBeDisclosed: boolean;
    }
);

/** Takes a case or `null` for every one, a position (or `null`) and a limit, and answers what the public docket still
 *  owes, for the cases the caller owns the project of and no other, with `untold`: what could not be looked for, never
 *  read as nothing owed; `taken_back` is that an entry which a copy put back lacks may have taken back an earlier one
 *  (rule: what a copy put back can't tell). A project that is a counsel matter owes all the same, and its entries wait
 *  (`CounselMatter`). Admitted to a member's session. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
export const docketOwes: Op<
  { readonly case: string | null; readonly after: string | null; readonly limit: number },
  DocketPageOf<Owed> & { readonly untold: readonly ("contradictions" | "other_disclosures" | "taken_back")[] },
  ArgumentsMalformed | NotASession | CaseUnknown | NotAnOwner | PositionMalformed,
  "look"
> = docketOwesImpl;

/** Takes the handle, a published edition, a finding of it and a position or `null`, and returns the conflicts,
 *  unresolved or held irreconcilable, that a signing today would have to disclose of the finding and that neither the
 *  edition nor an entry of its docket discloses, each since when, one that a disclosure of the edition may be of among
 *  them where that can't be told, which `mayBeDisclosed` says (`Owed`); and `whole`, `false` where any of this page
 *  could not be read, and then none is said to be disclosed for it. It goes by all that the record holds, and
 *  `docketOwes` by the same, as far as its owner may be told of it. Any edition may be asked of. Internal: it applies no sight, and names a conflict that a reader may not see: whoever tells of one asks
 *  `slice/contradiction` in the reader's own call. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const undisclosedOf: (
  signing: DocketSigning,
  edition: EditionRef,
  finding: Id<"INQ">,
  after: string | null,
) => Promise<{
  readonly conflicts: readonly {
    readonly candidate: CandidateId;
    readonly since: Instant;
    readonly mayBeDisclosed: boolean;
  }[];
  readonly next: string | null;
  readonly whole: boolean;
}> = undisclosedOfImpl;

// ---- an entry prepared ----

/** Which editions of a case an act concerns: one; or every one from the first `through` the newest, stated by its
 *  number, so that nobody acts on an edition they were not shown. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
export type EditionsNamed = number | { readonly through: number };

/** An entry of the public docket that lists something, as an owner asks for it:
 *  - `filing`: a filing, whole, on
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
 *    or `null`, and, left out until something is said, why each thing a machine found in it that reads as a street
 *    address or a telephone number is no person's (`looked`), which is published nowhere; and what it answers in
 *    `docketOwes`, or `null`;
 *  - `standing_granted` and `standing_withdrawn`;
 *  - `take_back`: an earlier entry taken back. What it listed or answered is owed again where the docket owed it. It may
 *    be one that a copy put back lacks, once its numbers were compared and within what was found (rule: what a copy put
 *    back can't tell); the entry that takes it back is then on the newest edition, since on which that one is isn't
 *    known here. */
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
        readonly looked?: readonly ContactOwned[];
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

/** What is deleted, each by an entry of its own:
 *  - a document in an edition, named by the fingerprint that edition states of it, or, where none of them states it, by
 *    the digest of an archive carried there that holds it, from that edition or from every one through the newest: it
 *    alone goes, in whichever form each carries it, with every file made of it and each archive known to hold it. The
 *    edition stays, with its number, its fingerprints and its conclusions, and a note of what was done and why;
 *  - the captured copy that an entry of the case's docket carries, by that entry's number. An entry itself is never
 *    deleted: its text, its number, its place and the stamps it put all stand.
 *
 *  An edition is never deleted whole. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletedWhat = { readonly material: string; readonly from: EditionsNamed } | { readonly copyOf: number };

/** A deletion for cause: what, on what ground, and the reason published, which never repeats what is deleted. There is
 *  one ground and no other (`DeletionGround` of `slice/public-docket`): that it is unlawful to possess. The signed
 *  entry names what goes by its fingerprint or its entry, and never says what was in it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletionAsked = {
  readonly place: "deletion";
  readonly case: string;
  readonly what: DeletedWhat;
  readonly ground: AsData<DeletionGround>;
  readonly reason: string;
};

/** Whatever an owner signs here. */
export type EntryAsked = ListingAsked | WithdrawalAsked | DeletionAsked;

/** The case's project is a counsel matter: nothing more of it is listed in public. A withdrawal, a deletion and a
 *  taking back go on, since each says or shows less. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type CounselMatter = "counsel_matter";

/** The filing cannot be placed as things stand: one of the bars that `readFiling` gives holds it (`slice/docket`'s
 *  `PlacingBar`). */
// canon:yz1ber — There are no confidential docket entries
export type FilingBarred = "filing_barred";

/** What the entry rests on, a document of the owner's own, cannot be published as things stand: one of the bars that
 *  are about a document the team adds holds it (`slice/docket`'s `PlacingBar`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type DocumentBarred = "document_barred";

/** A receipt is for a filing that names a private person, whose `HomeDetails` are not to be shown, or in whose document a
 *  whole copy of a standard is whose text isn't known to be free (`receiptFits` of `slice/docket`), and this one is said
 *  to do neither and isn't known to hold one. Where that can't be told until a member has looked, the fact `bar` says so
 *  (`standard_not_looked_for` of its `PlacingBar`). */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export type ReceiptNotFitting = "receipt_not_fitting";

/** What the entry is to answer is not owed, or no longer. */
export type NothingOwed = "nothing_owed";

/** The entry carries no copy to delete. */
export type NothingCarried = "nothing_carried";

/** The entry would be longer than an entry of the docket may be (`DOCKET_ENTRY_MAX` of `slice/public-docket`): a new
 *  edition's statement of what changed is too long to quote. Nothing is ever cut. */
export type EntryTooLong = "entry_too_long";

/** Another placing on that docket still goes on. Said of a listing alone (rule: what never waits). */
export type PlacingGoesOn = "placing_goes_on";

/** What the team wrote for the entry says that somebody broke or followed a rule, or calls a person or an office corrupt,
 *  a liar or the like (rule: words that accuse); facts name the text (`field`) and each such words in it
 *  (`forbidden_word`). What stands in a filing is changed there, as it is restated. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
export type WordsAccuse = "words_accuse";

/** Why an entry cannot be prepared: what the owner states, or what stands on the docket. */
export type PrepareRefused =
  | CaseUnknown
  | TeamDiffers
  | EntryRefusal
  | FilingUnknown
  | FilingSettled
  | FilingBarred
  | DocumentUnknown
  | DocumentBarred
  | ReceiptNotFitting
  | NothingOwed
  | CounselMatter
  | NothingCarried
  | EntryTooLong
  | PlacingGoesOn
  | DayMalformed
  | TextMalformed
  | WordsAccuse;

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
 *  - `holds`: of a document a member supplied that goes cleaned, or held nothing to clean, the document and the digest of
 *    the copy, by which the owner is shown what it holds and no page of it shows (`copyHolds` of `slice/renditions`);
 *    `null` of any other;
 *  - `publicBy`: who said that anybody can get the original of what goes, and where: the entry says where, and not who;
 *    of the owner's own the owner who signs; `null` where the record shows that it was public, or nobody said so;
 *  - `printed`: what is said of anyone's home in it, and beside a member's word that anybody can get it too, for a document
 *    of the team's own; `null` for a response and a
 *    statement, of which the filing says it (`HomeDetails`);
 *  - `unread`: what of it no machine could look through for a home address or a telephone number, `all` or a `part`, as
 *    a scan: whoever signs looks there; `null` for none, and of what isn't looked through (`MayPublish`). */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
export type CarriedCopyTold = {
  readonly signedIn: boolean;
  readonly supplied: boolean;
  readonly cleaned: EntryCopy["as"] | null;
  readonly holds: { readonly document: Id<string>; readonly copy: Sha256Hex } | null;
  readonly publicBy: PublicBySaid | null;
  readonly printed: HomeDetailsPrinted | null;
  readonly unread: "all" | "part" | null;
};

/** A stretch of an entry's words that reads as a telephone number, a street address or an e-mail address: which, in which of
 *  its texts, `name` being whom it is from and `original` where anybody can get the original, and the words themselves. */
export type ContactTold = {
  readonly is: DetailPlace["is"];
  readonly in: "says" | "reason" | "summary" | "holder" | "name" | "origin" | "original";
  readonly words: string;
};

/** What an owner is told of an entry before they sign it. None of it refuses anything:
 *  - `stamps`: the editions it stamps;
 *  - `otherForms`: for a document's deletion, each other fingerprint under which the document stands, as `foreseeEntry`
 *    of `slice/public-docket` answers them; empty for any other entry. Once such an entry is placed, anyone can see by
 *    its stamps that the two fingerprints are of one document;
 *  - `final`: whether it can never be taken back, as a listing can and a withdrawal, a deletion and standing given
 *    cannot;
 *  - `lacksTarget`: whether it takes back an entry that a copy put back lacks and that nothing here names which the owner
 *    may see, so that it can't be told that this one may be taken back, as none that is `final` may: the owner looks at
 *    it on the public docket first;
 *  - `otherLimited`: whether it answers a conflict whose other side not every member may see, so that nothing of that
 *    side belongs in its words, which nothing here can judge;
 *  - `senderUntold`: whether it lists a response, or that one was received, of which it can't be told whether its
 *    sender withdrew it, since nobody has said who gave it to the team (`slice/docket`'s `mayPublish`): a member can
 *    say so, or ask them, before it is public;
 *  - `withdrawnOnce`: whether it lists a response, or that one was received, whose very document was sent as a response
 *    to the same case before and withdrawn (`slice/docket`'s `mayPublish`). It is told whatever `senderUntold` says;
 *  - `messages`: of an entry that lists a response, or that one was received, the items in the inbox, sent by people with
 *    no account, that give the number its sender was given for it, as far as the owner may see them (`messagesNaming` of
 *    `intake/inbox`), given for it or for what it was cut from: any of them may take it back. The owner reads them first, and a member records a taking back, by
 *    which alone it is held; none found doesn't say that nobody took it back;
 *  - `mayBeListedAs`, `notAllNamed`: for a filing and a new edition, the entries of which one may list it already, as
 *    `Owed` has them, so that nobody lists it twice unawares; and one that a copy put back lacks and that is known to;
 *  - `before`: for a filing, the last entry held here that listed it and was taken back, and whether that one said that it
 *    contests its edition, where this one says otherwise of that; `null` where it says the same, or there is none;
 *  - `persons`, `truncated`: the persons in no public role whom the team's own words in it may name, whoever of the team
 *    wrote them, as a filing's summary, whom it is from or where it came from, and whether more were possible than were
 *    looked for. Whether what a sender wrote names one, the member who files it says (`slice/docket`), and it is barred;
 *  - `contacts`: where its words, but those quoted from an edition, read as a telephone number, a street address or an e-mail address, by
 *    `found/jurisdictions`' `detailFinder`, and whether streets could be looked for. Words don't say whose they are,
 *    and the owner judges, since an office's may stand and no person's number, home address or e-mail address may. The address that a
 *    document was captured at, where nobody said otherwise where it came from, and that of its copy in a public
 *    archive are stated without what one stands in, unless it was public there (`addressKept` of `slice/renditions`),
 *    and aren't among them;
 *  - `copy`: what is told of the copy it carries, or `null` for none;
 *  - `pointsToOriginal`: whether where its document came from, or its copy in a public archive, as the entry gives
 *    them, may show the original, though the entry carries a copy in which something may be left out, a redacted copy
 *    or a file cut from one too (`HomeDetailsPrinted` of `slice/docket-documents`, `covered`): the owner may say where it came
 *    from in other words, for a filing by `restateFiling`. Of a file cut from a redacted archive it stays so once the
 *    original is expunged, but where a document still held shows that the original held the same file; and once the
 *    redacted archive is, it is `true` of every such file, since which archive was the original isn't known then. Where
 *    a redacted archive was made from another, the original is the one that the first was made from, and it is `true`
 *    too once any copy between is expunged. An archive expunged that wasn't the team's own copy alone, since it had
 *    come in another way too, leaves nothing to tell that by, and gives no warning. Of a file cut from an archive the
 *    owner may not see it is always `true`, so that it tells nothing of that archive. It is `false` where the address
 *    it gives is the very one at which a member said that anybody can get the original (`publicBy`), and of a response, which
 *    goes as it was sent; of a statement too, but for one fetched signed in, or of which that can't be told, since only
 *    such a one may be a copy the team made (`slice/docket`'s `CopyNotFitting`); of a reaction, whose entry links the
 *    original always; and where no document is stated. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type EntryTold = {
  readonly stamps: readonly EditionRef[];
  readonly final: boolean;
  readonly lacksTarget: boolean;
  readonly otherLimited: boolean;
  readonly senderUntold: boolean;
  readonly withdrawnOnce: boolean;
  readonly messages: readonly InboxId[];
  readonly mayBeListedAs: readonly number[];
  readonly notAllNamed: boolean;
  readonly before: { readonly entry: number; readonly contests: boolean } | null;
  readonly persons: readonly PersonNamed[];
  readonly truncated: boolean;
  readonly contacts: { readonly found: readonly ContactTold[]; readonly readsStreets: ContactFinder["readsStreets"] };
  readonly copy: CarriedCopyTold | null;
  readonly pointsToOriginal: boolean;
  readonly otherForms: readonly OtherForm[];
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
 *  withdrawn gives the day as it stands now. The reason of a receipt, a grant of standing or its end, a taking back, a
 *  withdrawal or a deletion is public for good, so one that begins with a web address is refused (`TextMalformed`).
 *  What brings a document that was deleted from a published case as unlawful to hold is refused as `MaterialUnlawful`,
 *  in whichever form, until an owner lets it in again (`letMaterialIn`). It writes nothing, save that a document whose
 *  fingerprint is to be sealed is given its secret the first time (`originalSeal` of `slice/renditions`). The same
 *  asked again on the same day gives the same text while nothing is placed between. Admitted to an owner of the case's
 *  project, in their own session. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const prepareEntry: Op<
  EntryAsked,
  EntryPrepared,
  ArgumentsMalformed | NotASession | NotAnOwner | PrepareRefused,
  "look"
> = prepareEntryImpl;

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
 *  altered, or another copy of the document it carries would go now than was signed; or what goes would go by another
 *  word that anybody can get it than its signer was told of. It is prepared and signed again. */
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
export type PlacedAtOnce = Extract<Placed, { readonly state: "placed" }>;

/** Takes a listing an owner signed, with whose word they were told of that anybody can get what goes (`publicBy` of
 *  `CarriedCopyTold`), which is left out or `null` where they were told of none: no text says it, so where another holds
 *  by now the listing is refused (`EntryDiffers`). It places it on the case's public docket, answering it. The signer is the caller,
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
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export const placeEntry: Op<
  Signed<ListingAsked> & { readonly publicBy?: PublicBySaid | null },
  Placed,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
> = placeEntryImpl;

/** Takes a withdrawal an owner signed, and places it: each edition it names is stamped, stays readable, and is never
 *  stood behind again. An edition published later is not withdrawn by it. What rests on a withdrawn edition is raised
 *  for re-evaluation by whoever holds it, from the published record's moves. As `placeEntry` in all else. Rung:
 *  attested, and never undone. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:47afa3 — A withdrawal is not a correction
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export const withdrawEditions: Op<
  Signed<WithdrawalAsked>,
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
> = withdrawEditionsImpl;

/** A placing as members see it: the case and entry; what kind of thing was signed; who signed it and when; the session
 *  it was delivered by being the signer's own always; and how it stands: going on; placed; or stopped, with why, when
 *  it is prepared and signed again. For a deletion, `destroyed` is when the last of what it removes was gone from the
 *  team's store, `null` until it is. `drafted` is the mark of what the owner said of a disclosure, where it began as a
 *  machine's draft, and `null` for anything else; a filing keeps its own. `printed` is what the owner said that the
 *  document of their own disclosure prints of anyone's home, or `public`, that anybody can get it, where being told
 *  before they sign and not kept; and `null` for anything else, and for one that stopped.
 *  `filing` is `null` too where the caller may not see it. `letIn` is, for a deletion of what was unlawful to hold,
 *  that an owner has since let it in again (`letMaterialIn`): why, `null` once that was expunged, who and when; it is
 *  `null` where none has, and for anything else. */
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
  readonly printed: { readonly is: HomeDetailsPrinted["is"] } | null;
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
export const placings: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<PlacingShown>,
  ArgumentsMalformed | NotASession | CaseUnknown | PositionMalformed,
  "look"
> = placingsImpl;

// ---- deleting for cause ----

/** What `beforeDeletion` told, opaque: given back with the deletion, so that nobody deletes what they were not told of.
 *  */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionSeen = Branded<string, "DeletionSeen">;

/** What an owner is told before a deletion:
 *  - `document`: for a document, each edition it goes from, by number, the fingerprint that one states of it, and the
 *    findings there that rest on it, whose conclusions are not changed; `rules`, those of which an outcome stated there
 *    was worked out from it, each as the text cites it, once however many acts it is set beside: the outcome stays as it was
 *    signed, without its ground; whether that edition's own signed words still quote it, cite it or say what it held,
 *    in any part of the text, which is `readable`, or `untold`, where none does by its fingerprint and words that
 *    somebody wrote of it can't be told; and `titled`, whether its title stands there. Those words stay in the signed
 *    text. Then each
 *    other fingerprint it stands under (`OtherForm`); and `neverWhole`, always `true`: none of these editions can ever
 *    again be checked whole. It is `null` for anything else;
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
 *  - `elsewhere`, always `true`: what others copied, brought in or refer to is not reached;
 *  - `host`, always `true`: the hosting provider may be able, for a time, to restore what was deleted.
 *
 *  A deletion waits for no litigation hold, and nothing here tells of one: each removal is recorded with it, and whoever
 *  placed any is told (`publishedRemovedUnderHold` of `slice/publication`). */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type DeletionTold = {
  readonly document: {
    readonly from: readonly {
      readonly edition: number;
      readonly material: Sha256Hex;
      readonly findings: readonly Id<"INQ">[];
      readonly rules: readonly { readonly citedAs: string; readonly portion: string | null }[];
      readonly ownWords: "readable" | "untold";
      readonly titled: boolean;
    }[];
    readonly otherForms: readonly OtherForm[];
    readonly neverWhole: true;
  } | null;
  readonly goes: number;
  readonly stays: readonly {
    readonly file: Sha256Hex;
    readonly at: readonly AsData<FilePlace>[];
    readonly cause: boolean;
  }[];
  readonly held: readonly InformationId[];
  readonly elsewhere: true;
  readonly host: true;
  readonly seen: DeletionSeen;
};

/** Takes a deletion as it would be asked, and answers what the owner is told before they act, writing nothing. Admitted
 *  to an owner of the case's project, in their own session. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const beforeDeletion: Op<
  DeletionAsked,
  DeletionTold,
  ArgumentsMalformed | NotASession | NotAnOwner | PrepareRefused,
  "look"
> = beforeDeletionImpl;

/** What `beforeDeletion` told has changed since. It is read again. */
export type DeletionMoved = "deletion_moved";

/** Takes a deletion an owner signed and what they were told, and deletes: from the commit of its entry nobody is shown
 *  what it names, and its files are then destroyed, again until they are gone. A document goes alone: its edition stays
 *  readable and says what was done and why, its conclusions stand, and what rests on the edition counts as before. An
 *  entry whose copy goes stays whole but for that copy. What was deleted is refused when it is brought again, until an
 *  owner lets it in (`letMaterialIn`). Whoever may act on what else still holds the material is told
 *  (`DOCKET_SIGNING_ITEMS`). As `placeEntry` in all else. Rung: attested, and never undone, since it is public and
 *  takes the member's key, and publishes nothing. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:17htym — Publication is one-way
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const deleteForCause: Op<
  Signed<DeletionAsked> & { readonly seen: string },
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused | DeletionMoved,
  "authored"
> = deleteForCauseImpl;

/** Takes what was deleted as unlawful to hold, by the entry that deleted it, or by a document that an edition or a
 *  docket entry may not bring for it (`MaterialUnlawful`), and why it may be held and published after all; and lets the
 *  document that entry deleted be brought in public again (`letInAgain` of `slice/public-docket`). The reason is kept
 *  first, where every member reads it (`PlacingShown`): after a stop between, the same again goes on. It brings back
 *  nothing that was deleted, and lifts no other deletion's refusal, though it is of the same document: of a document it
 *  lets in what the earliest of these deleted, and the answer names its entry. Admitted to an owner of the project
 *  whose case that entry is on. Rung: reasoned. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:xx89t3 — Every authored act is attributed
export const letMaterialIn: Op<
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
> = letMaterialInImpl;

/** No deletion as unlawful to hold keeps that document from being brought in public: none stands of it, nor of another
 *  of the same bytes. */
export type NotRefused = "not_refused";

// ---- the numbers of a case in a team's copy put back ----

/** Takes a case with its project; the last edition and entry of it that the owner knows to have been published, by
 *  number and the digest of the text, `null` for none; and how they know; and settles how the case's numbers stand in a
 *  team's copy put back (`settleNumbers` of `slice/public-docket`), answering that. It is the owner's word, from what
 *  the team's old public address, another team's copy or a reader's shows, and no check here can tell. It is kept
 *  first, where every member reads it (`numbersSaid`): after a stop between, the same again goes on. It may be said
 *  again as something later comes to light. It can't be less than what is known here: an entry that a row here names,
 *  or by which a filing the owner may see stands listed, was public, and a last one before it is refused, naming it. A
 *  withdrawal or a deletion that the copy lacks is then placed again, by an entry of its own. Admitted to an owner of
 *  the project. Rung: reasoned. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:xx89t3 — Every authored act is attributed
export const settleCaseNumbers: Op<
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
> = settleCaseNumbersImpl;

/** Takes a finding with its project, every version of it that the owner knows to have been published and this copy
 *  lacks, by its number and the digest of its signed text, oldest first; and how they know; and settles that finding's
 *  numbers, which run through every case (`settleFinding` of `slice/publication`). As `settleCaseNumbers` in all else.
 *  Rung: reasoned. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:6cn64k — A finding serves many cases, and a project may span several
// canon:xx89t3 — Every authored act is attributed
export const settleFindingNumbers: Op<
  {
    readonly finding: string;
    readonly project: string;
    readonly later: readonly { readonly edition: number; readonly sha256: string }[];
    readonly why: string;
  },
  { readonly said: NumbersSaid["said"] },
  ArgumentsMalformed | NotASession | NotAnOwner | NumbersUnsure | TextMalformed,
  "authored"
> = settleFindingNumbersImpl;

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
export const numbersSaid: Op<
  { readonly after: string | null; readonly limit: number },
  DocketPageOf<NumbersSaid>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = numbersSaidImpl;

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
 *  passage can't be compared and no newer copy is listed, never read as nothing moved. `laterLost` says that a later
 *  edition was published than a team's copy put back holds (`numbersOf` of `slice/public-docket`): which passages that
 *  one quotes nobody can look at here, and none of an older one's is answered in their place. The edition is neither
 *  marked nor altered by it. Admitted to their session. */
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:17htym — Publication is one-way
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:8ghvb1 — Undetermined is a first-class answer
export const citationsMoved: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<CitationMoved> & {
    readonly untold: readonly { readonly document: Id<string>; readonly why: CitedUntold }[];
    readonly laterLost: boolean;
    readonly of: "copies_you_may_see";
  },
  ArgumentsMalformed | NotASession | CaseUnknown | NotAnOwner | PositionMalformed,
  "look"
> = citationsMovedImpl;

// ---- what members are told ----

/** What an item about the public docket says is to be done: say whether something later was published than a team's
 *  copy put back holds; list a response, a statement, a newer edition or a disclosure the docket owes; say that a
 *  response was withdrawn, or, of one the docket doesn't owe, decline it; disclose a contradiction, one that the edition
 *  or an entry may disclose already among them, where nobody can tell, or something else found since, the same
 *  (`late_unsure`), of which an outcome that the edition states is named in its words, each `outcome_*` by how
 *  `LateDisclosure` reads; take back an entry, or add one, where the record bears out again what that says isn't so
 *  (`outcome_borne_out`, or `stated_borne_out` where nothing has the words); decide on an outcome, or on something a member
 *  chose for the public docket; or, of any filing or newer edition that may be listed already (`mayBeListedAs` of
 *  `Owed`), compare it with those entries first (`listing_unsure`, `edition_unsure`), or, where not all are named, and of
 *  what is borne out again, with all that was published (`listing_unsure_more`). `not_looked_for` says that not all could
 *  be looked for, so that more may have to be disclosed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export type DocketOwesCode =
  | "numbers_to_compare"
  | "response_owed"
  | "response_withdrawn"
  | "statement_owed"
  | "edition_owed"
  | "edition_unsure"
  | "disclosure_owed"
  | "contradiction_found"
  | "contradiction_unsure"
  | "late_disclosure"
  | "late_unsure"
  | "outcome_over"
  | "outcome_undetermined"
  | "outcome_removed"
  | "outcome_borne_out"
  | "stated_borne_out"
  | "listing_chosen"
  | "listing_unsure"
  | "listing_unsure_more"
  | "not_looked_for";

/** What an item about an entry that a copy put back lacks says: that it may have taken back an earlier one. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type EntryMissingCode = "taken_back_unsure";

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

/** What an item about published material says: that it was removed from the team's record, as unlawful to hold, by a
 *  court's order or on a lawful demand, or deleted from another edition or entry as unlawful to hold, and that a
 *  published edition or entry carries it still. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type StillPublishedCode = "unlawful_still_published" | "ordered_still_published" | "demanded_still_published";

/** What an item about a document of the record says: that a file it holds was deleted from what the team has published,
 *  as unlawful to hold. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type StillHeldCode = "unlawful_still_held";

/** What an item about a withdrawal says: that another owner withdrew one edition, or every one through the newest, with
 *  `by`, `edition` and the `entry`; and the reason it published, which goes with one of them and is never said alone. */
export type CaseWithdrawnCode = "edition_withdrawn" | "editions_withdrawn" | "withdrawal_reason";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each addressed
 *  to owners goes to the owners of the case's project as they stand when it is read, and is seen by them alone. No item
 *  of any kind names a project, a document or a filing that its reader may not see.
 *
 *  An item about a case gives as its subject's title the newest edition's.
 *
 *  A To-do for each thing `docketOwes` answers, and for each filing a member chose to have in public that is not owed,
 *  to the owners. It leaves by `placeEntry`, `settleCaseNumbers` or `declineFiling`, as fits, and by
 *  itself once it is no longer owed. For a response that its sender withdrew it says so, and offers `placeEntry` alone,
 *  for the entry that one was withdrawn; for one the docket doesn't owe, `declineFiling` alone. Of one that may be
 *  listed already it says that first, with the entries, and what is to be done of it in its detail.
 *
 *  Of the same kind, one To-do for each case, to the owners, while the record couldn't be looked through for what
 *  contradicts its newest standing edition, or nothing could be told of what else it would have to disclose
 *  (`LateDisclosures` answered `null` alone), or an acceptance that it rests on ended; raised as of when that edition was published. That one thing among the rest
 *  can't be told, `docketOwes` alone says, in `untold`, and the case's page with it: that is what this owner may not see,
 *  and a To-do on it would stand as long as the edition does, whatever they or another owner did. It leads to
 *  `placeEntry`, for a disclosure an owner knows of all the same, and leaves by itself alone, once all is looked for.
 *
 *  A To-do for each case, to the owners, while `untold` has `taken_back` and the case's numbers were compared (rule: what
 *  a copy put back can't tell). It offers `placeEntry`, to take back here too what was taken back, and leaves by the
 *  general "resolve", once an owner has looked, or by itself, once `untold` no longer has it. It is raised again where
 *  another copy is put back, or the last entry said to be public is another.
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
 *  same case too, to the owners of that case's project, naming the ground and the day, as days are counted where the
 *  team is, and nothing else of what was removed: not the document, the other case, or who acted. It offers
 *  `beforeDeletion` of the document or the copy for what is unlawful to hold alone, since neither a court's order nor a
 *  lawful demand is a ground to delete what is published; it leaves by `deleteForCause` or by the general "resolve",
 *  since the document may rightly stay. Each removal raises its own, one of the same ground too and though an earlier
 *  one was resolved, and none for a place deleted since. On the confidential ground nothing is said: what was published
 *  is public. A place that carries an archive the record learns only later to hold what was removed raises its own, as
 *  the record learns of it. What the record gave up counts as carried where its own bytes were carried as it was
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
 *  once the document is gone.
 *
 *  A Status for each withdrawal, to the owners but the one who signed it: who withdrew which editions, when, and the
 *  reason published. It asks for nothing and leads to the docket (`placings`); it leaves once a later edition is
 *  published. Of an entry of which a copy put back doesn't tell who signed it there is none. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:ngdkqw — What has already crossed stays crossed
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const DOCKET_SIGNING_ITEMS: readonly [
  ItemKind<DocketOwesCode>,
  ItemKind<PlacingStoppedCode>,
  ItemKind<PublishedCitationCode>,
  ItemKind<StillPublishedCode>,
  ItemKind<StillHeldCode>,
  ItemKind<EntryMissingCode>,
  ItemKind<CaseWithdrawnCode>,
] = DOCKET_SIGNING_ITEMSImpl;

// ---- removing what may not be held ----

/** Words held here that may be expunged: why a document was let in again (`letMaterialIn`), by the
 *  deletion's entry; or why an owner said what they did of a case's or a finding's numbers, by that statement
 *  (`NumbersSaid`). What a filing states is `slice/docket`'s to expunge. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ReasonPlace =
  | { readonly at: "let_in"; readonly case: string; readonly entry: number }
  | { readonly at: "numbers"; readonly said: string };

/** Takes what is to go, the ground and why, and removes it for good, with every plain digest over it, by which it could
 *  be found by trying, leaving that it was done, on what ground, why, by whom and when. Why is kept for good and
 *  travels with an export, so it never holds what is removed, and one that begins with a web address is refused
 *  (`TextMalformed`). What was let in stays let in, and numbers settled stay settled.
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
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const expungeReasons: Op<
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
> = expungeReasonsImpl;

// ---- for the packages above ----

/** A position in a feed of this package's. Positions only increase. */
export type SigningPosition = Branded<number, "SigningPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold covered it or could not be asked, in order, for the package that keeps the holds: the
 *  deletion's entry of which why its document was let in again went; or the statement of numbers whose reason did.
 *  `over` is what the hold was asked of, by which its placers are found, `null` for the whole store. What was deleted
 *  from the published record is told by `publishedRemovedUnderHold` of `slice/publication` alone. Internal: it applies
 *  no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const signingExpungedUnderHold: (
  signing: DocketSigning,
  after: SigningPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: SigningPosition;
    readonly what: { readonly letIn: EntryRef } | { readonly numbers: NumbersSaid["said"] };
    readonly project: Id<string>;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: SigningPosition | null;
} = signingExpungedUnderHoldImpl;

/** Takes the handle, and returns the published lane of the timeline (`registerTimelineSource`, under the name
 *  `published`), in "what we did": each edition published of a case with a finding whose question, which the call may
 *  see, is about something asked for; and each entry on such a case's public docket, on its day and, for one that lists
 *  a response, on the day that came. That a response was withdrawn is the entry on its day alone, and never when that
 *  response came or was withdrawn. It gives nothing of the team's own shelf, and no item is evidence.
 *  An edition or an entry has no id of its own, so an item's `id` is none that anything else answers to: it is the
 *  case's with the number after it (`CASE-…#edition-2`, `CASE-…#entry-4`). What has two days is two items of the same
 *  `id`. Their kinds are `edition_published`, `entry_` with the entry's kind and
 *  `response_received`. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
// canon:3f6drk — A docket entry never makes anything evidence
export const publishedLane: (signing: DocketSigning) => TimelineSource = publishedLaneImpl;
