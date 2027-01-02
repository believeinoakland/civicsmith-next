// The contract of `kernel/provenance`: the register (which documents are the homes of each captured byte sequence),
// receipts (each arrival of a capture, with the chain of hops the system builds), and the authority of a captured
// document. It adds the register check to the gate and the audit through the record's seam.
// Every write joins the caller's open transaction with provenance's own handle, beside the promotion of the document it
// concerns, and so is made only in provenance's scope.

import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  AuthoredNature,
  CallContext,
  CallerClass,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { Edge, RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerLocked,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Transaction,
} from "@civicsmith/kernel-store";
import {
  beginsWithAddress as beginsWithAddressImpl,
  isCutBack as isCutBackImpl,
  isSameAddress as isSameAddressImpl,
} from "./src/address.ts";
import {
  authoritiesDetermined as authoritiesDeterminedImpl,
  authoritiesHeld as authoritiesHeldImpl,
  authoritiesRecorded as authoritiesRecordedImpl,
} from "./src/authorities.ts";
import {
  isCopyStated as isCopyStatedImpl,
  isOfficeName as isOfficeNameImpl,
  observationSound as observationSoundImpl,
} from "./src/chain.ts";
import { captureUnstated as captureUnstatedImpl } from "./src/checks.ts";
import { cutReceiptAddress as cutReceiptAddressImpl } from "./src/cut.ts";
import {
  determineAuthority as determineAuthorityImpl,
  registerTaskJudge as registerTaskJudgeImpl,
} from "./src/determine.ts";
import { registerActReader as registerActReaderImpl } from "./src/direction.ts";
import { expungeDocument as expungeDocumentImpl } from "./src/expunge.ts";
import { coverFile as coverFileImpl, forgetFile as forgetFileImpl } from "./src/forget-file.ts";
import { isTeamsCopy as isTeamsCopyImpl } from "./src/holding.ts";
import { provenanceLocked as provenanceLockedImpl } from "./src/locked.ts";
import { PROVENANCE_READINGS as PROVENANCE_READINGSImpl } from "./src/readings.ts";
import {
  arrivalStated as arrivalStatedImpl,
  awaitingDetermination as awaitingDeterminationImpl,
  receiptsAt as receiptsAtImpl,
  receiptsOf as receiptsOfImpl,
  recordReceipt as recordReceiptImpl,
  undeterminedRaised as undeterminedRaisedImpl,
} from "./src/receipts.ts";
import {
  homesOf as homesOfImpl,
  partsHeld as partsHeldImpl,
  registerBytes as registerBytesImpl,
  registeredHomes as registeredHomesImpl,
} from "./src/register.ts";
import {
  removalHolders as removalHoldersImpl,
  removedElsewhere as removedElsewhereImpl,
  tellFileGone as tellFileGoneImpl,
} from "./src/removals.ts";
import { startProvenance as startProvenanceImpl } from "./src/start.ts";
import { PROVENANCE_PACKAGE as PROVENANCE_PACKAGEImpl } from "./src/tables.ts";
import { weightOf as weightOfImpl } from "./src/weight.ts";

// ---- the provenance handle ----

/** Provenance's handle: its own tables and its hold on the record. Made once at startup, and given by the
 *  composition root to the packages that depend on provenance. */
export type Provenance = Branded<object, "Provenance">;

/** A check could not be added to the record's catalog; the detail carries the record's code. */
export type CheckUnregistered = "check_unregistered";

/** What provenance declares to the store, to ops and to the record: its name, the corpus, its tables, and no id kind.
 *  The one table that may name whoever gave something leaves locked (`provenanceLocked`). The composition root binds
 *  it once to each, and passes the handle, the hold and the ops hold they return to `startProvenance`. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const PROVENANCE_PACKAGE: PackageDeclaration<CorpusScope> = PROVENANCE_PACKAGEImpl;

/** What provenance's rows name, for an export: a row of the register, its capture as a captured file; a list of parts,
 *  the captured files its capture's bytes are held in. Its other tables name nothing a check follows: a receipt says
 *  that a giver, what a member wrote of a record made or obtained in person, or a directing act is withheld; the first
 *  two leave only locked (`provenanceLocked`), and the acts for administrators only, as do the last numbers given to a
 *  receipt and to a removal, so that a copy put back gives none of them again, and what is told of bytes removed from
 *  another home on any ground but the confidential (`removedElsewhere`). The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const PROVENANCE_READINGS: OwnerReadings = PROVENANCE_READINGSImpl;

/** Takes provenance's own store handle, its hold on the record, its ops hold and the clock its rows are stamped by;
 *  registers the register check with the gate and with the audit, and the check that a capture is published only with
 *  its route and authority stated; provides `determineAuthority`; and returns the handle; or refuses, a refusal of
 *  ops' provision with ops' code. Called once by the composition root, at startup, before the record serves a call. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startProvenance: (
  store: PackageStore,
  record: RecordHold,
  ops: PackageOps,
  clock: Clock,
) => Outcome<
  Provenance,
  CheckUnregistered | OpNotOwned | OpNameTaken,
  { readonly recordCode?: string; readonly heldBy?: PackageName }
> = startProvenanceImpl;

// ---- locators and hops ----

/** An authoritative source address, as the capturing component read it. */
export type AddressLocator = { readonly locator: "address"; readonly address: string };
/** Material held in hand, with its chain-of-custody notes. */
export type InHandLocator = { readonly locator: "in_hand"; readonly custody: string };

/** Where a document was found: its address, or "in hand" with custody notes. */
// canon:kky4fa — Locator
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
export type Locator = AddressLocator | InHandLocator;
/** In a team's copy put back, where a document was held in hand: that it was. Its custody notes may name whoever gave
 *  it, so they are not here until a part of that copy that holds them is opened (`provenanceLocked`), and after a
 *  reduced copy never. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
export type InHandNotCarried = { readonly locator: "in_hand"; readonly custody: null };

/** The hop's assertion is cryptographically bound, such as by a signature or a TLS-served response the system
 *  recorded. */
export type BoundAssertion = "bound";
/** The hop's assertion is only stated. */
export type StatedAssertion = "stated";

/** One step in a capture's chain from the team back to the origin: who, what they assert (the bytes, the address and
 *  the time served), the evidence, and whether the assertion is bound or only stated. The hop's confidence is its
 *  evidence and its binding, recorded here; it has no scale of its own. `who` is the host or archive that served the
 *  bytes, the publishing team (the evidence's kind being `edition_claimed`, and not `published_edition`, where the
 *  edition only says that it is theirs), the member for a record made in person, for what their own browser fetched or for a
 *  redacted copy they made themselves, or the system for a file cut from a container or a copy it redacted; for
 *  material someone gave it is where that came from: the giver in the member's own words, or, for an unnamed sender,
 *  the id of the knock's receipt, which names no one; and `null` where that is not here (`GiverNotCarried`). The
 *  receipt's `source` says which. `at` is `null` where no time is asserted: for material someone gave, for a file of
 *  an imported case, and for a publisher reached through an archive that didn't say when it took the bytes, whose
 *  evidence, of the kind `archive_claim`, then gives `archived_at` as `not_told`. `sha256` is `null`, and the evidence
 *  hasn't the digest it states otherwise (`container`, `original`, `page`, or `file` of a register's file that a document
 *  holds), where that is the digest of another document than the receipt's own and the call isn't told it: the receipt's
 *  `madeFrom` says so. Built by the system, never accepted from a caller. */
// canon:8tkvq7 — Hop
// canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
// canon:fc2wc8 — Trust through an intermediary is accepted when disclosed, with the grade adjusted
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
export type Hop = {
  readonly who: string | null;
  readonly asserts: {
    readonly sha256: Sha256Hex | null;
    readonly locator: Locator | InHandNotCarried;
    readonly at: Instant | null;
  };
  readonly evidence: string;
  readonly binding: BoundAssertion | StatedAssertion;
};

// ---- on whose behalf a fetch was made, and what directed it ----

/** A member's named request for a document or a source. */
export type DirectedByRequest = "request";
/** A sweep in force. */
export type DirectedBySweep = "sweep";
/** Something followed: a member's following, or the team's watch of a policy it holds. */
export type DirectedByFollow = "follow";
/** An assistant's run. */
export type DirectedByRun = "run";
/** The bringing in of another team's published case that a member asked for, or the watch a member set on its docket. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export type DirectedByImport = "import";
/** The bringing in of a public register that a member asked for. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export type DirectedByRegister = "register";

/** What kind of act directed a fetch. Each is held by the package that keeps such acts, not by provenance. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export type DirectingActKind =
  DirectedByRequest | DirectedBySweep | DirectedByFollow | DirectedByRun | DirectedByImport | DirectedByRegister;

/** The act that directed a fetch: its kind and its id. */
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export type DirectingAct = { readonly directed: "act"; readonly kind: DirectingActKind; readonly act: Id<string> };
/** How an address was made from one a run had found: the found one, whole; and what was changed, each thing with what
 *  stood there and what stands there now. That it is a date or a short number, and few in a run, is held before the
 *  fetch by `intake/fetch` and the run's owner; provenance refuses only what says no change. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type AddressVaried = {
  readonly from: string;
  readonly changed: readonly { readonly was: string; readonly now: string }[];
};
/** An assistant's run directed the fetch, of an address it had not found but made from one it had. */
export type DirectedByVariation = DirectingAct & { readonly kind: DirectedByRun; readonly varied: AddressVaried };
/** No such act directed the fetch: the member it was made for asked for it there and then, in this very call. */
export type DirectedByNone = { readonly directed: "none" };
/** The team's standing intent, which a sweep in force carries out. */
export type StandingIntent = "standing_intent";
/** An act directed the fetch, and the caller may not see which. Of a sweep it says that the document came under
 *  standing intent (`under`), and never which sweep; of any other kind it names neither the act nor its kind, `under`
 *  being `null`. The receipt's other facts stand beside it, and may tell the kind: a fetch signed in and recorded in a
 *  call of the scheduler's class can only be a run's, since that it was signed in is never withheld. Which act it was,
 *  and so whose project, is then still withheld. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export type ActWithheld = { readonly directed: "withheld"; readonly under: StandingIntent | null };

/** Answers whether the call may see the act of that id, read when asked. It answers `false` for an act it does not
 *  hold and for one it cannot read. */
export type ActReader = (ctx: CallContext, act: Id<string>) => boolean;

/** A reader is already registered for acts of that kind. */
export type ActReaderRegistered = "act_reader_registered";

/** Takes provenance's handle, a kind of directing act and the reader the package that keeps such acts offers, and
 *  registers it; there is one for each kind. Called by the composition root, at startup, so provenance reads who may
 *  see an act without importing the package that keeps it. While none is registered for a kind, every act of that kind
 *  is withheld from every caller, whatever its sight; anything a reader answers but `true` withholds it too, and so
 *  does a reader that throws, whose error goes no further: the receipt is recorded and read all the same. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const registerActReader: (
  provenance: Provenance,
  kind: DirectingActKind,
  reader: ActReader,
) => Outcome<true, ActReaderRegistered> = registerActReaderImpl;

/** The fetch was made signed in under the member's own account at the source, by that member's own act: theirs, or an
 *  assistant's run's at their direction, within their session. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type SignedInAsMember = "member";
/** The fetch was made signed in under the team's account at the source, by a member's own act, as `SignedInAsMember`
 *  says. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type SignedInAsTeam = "team";

/** How one fetch was made. `retrievedFrom` is the address actually fetched, beside the document's own address, which is
 *  the observation's locator: an archive's replay, an export address, where a redirect ended, or the same address.
 *  `onBehalfOf` is the member the fetch presented as: every fetch has one, an unattended one too. Provenance holds no
 *  list of members, so it refuses only a name it can tell is none (a package's, or a caller's of another class than the
 *  interface's); that it names a member of the team is the capturing component's to see to. `directedBy` is the act
 *  that directed it, with how the address was made where a run varied one it had found. `signedInAs` says whose account it was signed in under, or `null` when it was not signed in; the
 *  public cannot repeat a fetch that was, and none is made unattended. One made under a run is the run's own fetch,
 *  recorded by the system: that its member told the run to use that login, in a session of theirs then live, is the
 *  capturing component's to see to, since provenance holds no run. Which kind of sign-in it was is all that is kept:
 *  neither the account nor its secret is stated, and the capturing component takes any out of the address it gives. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export type Fetch = {
  readonly retrievedFrom: string;
  readonly onBehalfOf: Actor;
  readonly directedBy: DirectingAct | DirectedByVariation | DirectedByNone;
  readonly signedInAs: SignedInAsMember | SignedInAsTeam | null;
};

/** A fetch as the caller may see it: what directed it, and how a run made its address, is answered only to a caller who
 *  may see that act. */
export type FetchSeen = Omit<Fetch, "directedBy"> & {
  readonly directedBy: Fetch["directedBy"] | ActWithheld;
};

// ---- where received material came from ----

/** Who gave it, as the member who brought it in was asked: an office or a public body, a person, or nobody, the member
 *  having taken it from a public place themselves. */
// canon:170x29 — An upload requires the member's statement of where the file came from
export type GivenAs = "office" | "person" | "no_one";
/** The giver, as the member who brought the material in stated them: that member's words, and no evidence of their own
 *  truth. A giver to be kept unnamed is stated as the record is to show them. `gave` is who that was, where the member
 *  was asked and said: of an office the words are its name. It is absent of every receipt recorded before this was
 *  asked, and where it isn't. It names nobody, so it stays with the receipt where the words leave it. */
// canon:170x29 — An upload requires the member's statement of where the file came from
export type StatedGiver = { readonly source: "stated"; readonly giver: string; readonly gave?: GivenAs };
/** Whether words can be an office's name, as an office that gave something is stated: one line that isn't blank, of at most
 *  200 characters. */
export const isOfficeName: (words: string) => boolean = isOfficeNameImpl;
/** A sender with no name, identified by the receipt the doorbell gave their knock: its id, never a secret of the
 *  sender's or a way to reach them. */
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export type UnnamedSender = { readonly source: "unnamed_sender"; readonly receipt: string };

/** How the bytes came from the member's browser into their session: read by Civicsmith's own page, where the source
 *  lets other sites read it; a file the member saved and gave; or read by a tool installed in the browser. */
export type OwnBrowserMeans = "page" | "saved_file" | "browser_tool";

/** A copy that is the file itself: the bytes the source sent to the browser. */
export type CopyAsSent = "as_sent";
/** A copy put together in the browser from what a page was showing: one file, and never the bytes the source sent. */
export type CopyAsShown = "as_shown";
/** What a copy put together in the browser leaves out of the page: its scripts, and what shows nothing; what stood in
 *  its fields; what the page held and did not show; frames of other origins; sound and moving pictures; and pictures,
 *  styles and other parts the browser did not let be read. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export type CopyLeftOut = "scripts" | "field_entries" | "hidden" | "other_origins_frames" | "media" | "parts_unread";
/** What the browser stated of the copy it brought: its kind; when it was taken, by that device's own clock, which may be
 *  wrong and is not held to when the bytes came here; and each kind of thing left out with how many, none twice and
 *  none of a copy `as_sent`. It is that browser's word, as the address is the member's: nothing here checks it. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export type CopyStated = {
  readonly copy: CopyAsSent | CopyAsShown;
  readonly takenAt: Instant;
  readonly left: readonly { readonly what: CopyLeftOut; readonly count: number }[];
};

/** Takes what a browser stated of a copy, and answers whether it could be so, as `recordReceipt` judges it: the instant
 *  is one, each count a whole number above nought, nothing is named twice, and nothing was left out of a copy
 *  `as_sent`. It is offered so that a member's statement is judged when it is made, and not once the bytes are in. That
 *  every fact is there, each of its kind, is checked before, where the statement enters: here only what they say is. */
// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const isCopyStated: (stated: CopyStated) => boolean = isCopyStatedImpl;

/** No one gave it: the member who brought it in fetched it in their own browser, over their own network, by their own
 *  act. When they began, by what means the bytes came, and whose account at the source the browser was signed in
 *  under, as the member says (`null` for none); the public cannot repeat a fetch that was signed in. The address is the
 *  observation's locator, and `unprotected` says that it is one over http, so that anyone between the source and the
 *  member could have changed the bytes unseen; it stays said when the address is cut back. `copy` is what the browser
 *  stated of the copy, `null` where it stated nothing, as of a file saved by hand; and so of every receipt recorded
 *  before this was asked. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export type OwnBrowser = {
  readonly source: "own_browser";
  readonly began: Instant;
  readonly means: OwnBrowserMeans;
  readonly signedInAs: Fetch["signedInAs"];
  readonly unprotected: boolean;
  readonly copy: CopyStated | null;
};

/** Where received material came from. The member who brought in what someone gave is the receipt's `by`, and never
 *  its source. */
// canon:hpw9ba — The capturing member is never recorded as the source
export type ReceivedSource = StatedGiver | UnnamedSender | OwnBrowser;

/** In a team's copy put back, where material received before came from: that someone gave it, stated by the member or
 *  with no name (`was`), and `gave` as the giver stated has it. Who is not here until a part of that copy that holds it is opened (`provenanceLocked`), and
 *  after a reduced copy never; which of the two it will be can't be told. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export type GiverNotCarried = {
  readonly source: "not_carried";
  readonly was: (StatedGiver | UnnamedSender)["source"];
  readonly gave?: GivenAs;
};

// ---- what a capturing component observed ----

/** The capture was fetched directly from the source. `hostAlone` says whether the host alone supplied a rendered page's
 *  data and ran its code; `otherOrigins` names every other origin that did. */
// canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
// canon:mfgg9y — Authority follows the data, not the code that rendered it
export type FetchedDirect = {
  readonly route: "direct";
  readonly locator: AddressLocator;
  readonly fetch: Fetch;
  readonly servedBy: string;
  readonly hostAlone: boolean;
  readonly otherOrigins: readonly string[];
};
/** The capture was fetched from an archive that holds the source address: the archive and the instant it archived. */
// canon:fc2wc8 — Trust through an intermediary is accepted when disclosed, with the grade adjusted
export type FetchedViaArchive = {
  readonly route: "archive";
  readonly locator: AddressLocator;
  readonly fetch: Fetch;
  readonly archive: string;
  readonly archivedAt: Instant;
};
/** The capture was received, not fetched: a member uploaded it, and states who gave it. */
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:170x29 — An upload requires the member's statement of where the file came from
export type Uploaded = { readonly route: "upload"; readonly locator: Locator; readonly source: StatedGiver };
/** The capture was received, not fetched: a knock at the doorbell that a member pulled in. */
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export type PulledKnock = { readonly route: "doorbell"; readonly locator: Locator; readonly source: UnnamedSender };
/** The capture was received, not fetched by the system: the member whose own call this is fetched it in their own
 *  browser and handed it over. That the address served these bytes is their statement, bound by nothing. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
export type FetchedInOwnBrowser = {
  readonly route: "own_browser";
  readonly locator: AddressLocator;
  readonly source: OwnBrowser;
};
/** The capture was received, not fetched. */
export type Received = Uploaded | PulledKnock | FetchedInOwnBrowser;
/** The capture was unpacked from a container already captured: the container's digest, the document it was cut from,
 *  which is one of that digest's homes, and the inner path. How the container was fetched, or where it came from, is
 *  how its files were and where they did, so a file's receipt tells whoever may see the file the hops, custody notes
 *  and giver of that document of the container, and nothing of another document of the same bytes. A file is therefore
 *  homed at a document seen by no more callers than that one is (`ContainerRestricted`). A container may yet be limited
 *  to a project whose material is kept from a caller (`Sight.keptAway`) who sees the file: to that caller the file's
 *  receipt is absent, as it is where the container is no longer held. The digest of a container is told only to whoever
 *  may see that document of it (`SourceStated`). Opening the file's document to the team later,
 *  or sharing it with more projects, opens those facts too, to whoever sees it from then on, which its owner weighs
 *  before. */
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type Unpacked = {
  readonly route: "unpacked";
  readonly container: Sha256Hex;
  readonly containerDocument: Id<string>;
  readonly innerPath: string;
};
/** The capture is a part a page was served with, such as an image, now made a document of its own: the page's digest
 *  and its document; which arrival of the page it was served with, by the member that fetch presented as and the
 *  instant of its receipt, since the same page may have been fetched more than once; the part's own address; the
 *  address it was fetched from; the host or archive that served it and when; and, for an arrival an archive served,
 *  when the archive took the part, or `not_told` where the archive didn't say (`null` for any other arrival). For
 *  `not_told`, the part's hop to its publisher has `null` as its `at`, and its evidence, of the kind `archive_claim`,
 *  gives `archived_at` as `not_told`. The rest of the fetch, by what directed and signed in as
 *  whom, is that arrival's: provenance reads it from its receipt, and the capturing component states none of it. Where a
 *  run made the page's address from one it had found, the part's receipt names the run and not that address. The
 *  part's receipt is absent, as an unpacked file's is, to a caller from whom the page's document is kept away. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
export type ServedWithPage = {
  readonly route: "with_page";
  readonly page: Sha256Hex;
  readonly pageDocument: Id<string>;
  readonly pageArrival: { readonly by: Actor; readonly at: Instant };
  readonly locator: AddressLocator;
  readonly retrievedFrom: string;
  readonly servedBy: string;
  readonly servedAt: Instant;
  readonly archivedAt: Instant | "not_told" | null;
};
/** The capture is a redacted copy of another: the original's digest and its document; whether Civicsmith made the copy
 *  or a member did with a tool of their own; the member whose act it was, or, where the act was on another document, the
 *  package that made the copy, since no reader is told whose that was; when; and each removal's class and reason,
 *  neither of which holds what was removed. Its receipt tells whoever may see the copy these, and nothing else of the
 *  original: not its document, its address, its giver or its custody; and its digest only to whoever may see the original
 *  too (`SourceStated`). The copy may so be homed where more callers see it than see the original. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export type Redacted = {
  readonly route: "redacted";
  readonly original: Sha256Hex;
  readonly originalDocument: Id<string>;
  readonly made: "here" | "by_member";
  readonly madeBy: Actor;
  readonly madeAt: Instant;
  readonly removed: readonly { readonly class: string; readonly reason: string }[];
};
/** A record a member made or obtained in person: when, with what device or in what setting, and the member's
 *  attestation. The member is the call's caller. */
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
export type InPerson = {
  readonly route: "in_person";
  readonly locator: InHandLocator;
  readonly madeAt: Instant;
  readonly deviceOrSetting: string;
  readonly attestation: string;
};
/** A file of a case another team published, imported read-only: the publishing team as the edition names it; whether the
 *  edition was shown to be that team's (`publisherShown`), or only says so; and the edition's digest. What is inherited
 *  is the fact of publication. `fetch` is how it was had from the publisher, or `null` where the case was given as files,
 *  when `locator` is the address the signed case gives and nothing was asked of it. A receipt of such a file recorded in
 *  a call of the scheduler's class names no member: whose bringing in it finishes is the capturing component's to keep. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export type ImportedEdition = {
  readonly route: "imported";
  readonly locator: AddressLocator;
  readonly fetch: Fetch | null;
  readonly publisher: string;
  readonly publisherShown: boolean;
  readonly edition: Sha256Hex;
};

/** The capture is the part of a public register's file that was kept as the file arrived: the rows wanted, without the
 *  columns and cells that are never kept. The file itself is known by its digest and is not held by this act: `file`,
 *  taken over every byte as it passed; what it is the digest of; the file within an archive, `null` for none; when it
 *  was served or given; and the headings dropped. Where it was read at its source, `locator` is that address, `fetch`
 *  how it was had and `servedBy` the host that served it; where it was read from a document of the record, `fetch` and
 *  `servedBy` are `null`, and `fromDocument` is that document, whose own receipt says where it came from: that is never
 *  told in this one's hops, which name its digest alone, to whoever may see that document. The receipt never says by what filter the rows were chosen. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export type PartOfRegister = {
  readonly route: "register_part";
  readonly locator: AddressLocator;
  readonly fetch: Fetch | null;
  readonly servedBy: string | null;
  readonly fromDocument: Id<string> | null;
  readonly file: Sha256Hex;
  readonly fileOf: "file" | "file_in_archive" | "answer";
  readonly inside: string | null;
  readonly fileAt: Instant;
  readonly dropped: readonly string[];
};

/** What the capturing component observed of one arrival: the route and its facts. The hops are built from it. */
export type Observation =
  | FetchedDirect
  | FetchedViaArchive
  | Received
  | Unpacked
  | ServedWithPage
  | Redacted
  | InPerson
  | ImportedEdition
  | PartOfRegister;

/** A recording of an event, which is primary evidence. */
export type RecordingEvidence = "recording";
/** Notes of an event, classified as a witness account. */
export type WitnessAccount = "witness_account";
/** A document, captured or held in hand. */
export type DocumentEvidence = "document";

/** What kind of evidence a capture is. */
// canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
export type EvidenceClass = RecordingEvidence | WitnessAccount | DocumentEvidence;

// ---- authority ----

/** A content authority that was determined: the issuing body as named, who determined it (the system or a member)
 *  and when. */
export type Determined = {
  readonly status: "determined";
  readonly issuer: string;
  readonly by: Actor;
  readonly at: Instant;
};
/** A content authority that was not determined: who recorded that and when, and every origin besides the host that
 *  supplied the capture. Never guessed. */
export type Undetermined = {
  readonly status: "undetermined";
  readonly otherOrigins: readonly string[];
  readonly by: Actor;
  readonly at: Instant;
};

/** Who issued a document, determined or undetermined, with its dated basis in both cases. */
// canon:1ar7x7 — Provenance authority and content authority
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export type ContentAuthority = Determined | Undetermined;

// ---- receipts ----

/** The digest of the document that a receipt's capture was made from, as it was then. */
export type SourceDigest = { readonly said: "digest"; readonly sha256: Sha256Hex };
/** That document was removed for good, and its digest with it: on what ground, without the order or the demand, and the
 *  day, `YYYY-MM-DD` by UTC. `ground` is `null` where the document stays, and only the file went that the capture was
 *  made from (`forgetFile`, `coverFile`): on what ground is told to nobody there. */
export type SourceRemoved = {
  readonly said: "removed";
  readonly ground: ExpungeGround["ground"] | null;
  readonly on: string;
};
/** Nothing is told of that document: alike where the call may not see it, held or not, where it could not and it was
 *  removed as confidential, and where a purge took it. */
export type SourceNotTold = { readonly said: "not_told" };
/** The digest isn't held, and the record, which holds the document, tells of nothing that would have taken it: no act of
 *  this program did, so the receipt can't be relied on for it. */
export type SourceUndetermined = { readonly said: "undetermined" };

/** What a receipt says of a document that its capture was made from, for the call that reads it: the container a file
 *  was cut from, the original of a redacted copy, the page a part came with, or the document that holds the register's
 *  file of which rows were kept. The digest is that other document's, and is kept with it: it goes in the transaction that
 *  removes the document or that file, by that document's own litigation hold, and no row of the receipt is written then.
 *  So a receipt whose digest went is as sound as before, by any check of rows, in an export and in a copy put back too;
 *  and who made the copy, when, and what was covered stay. Of a document removed as confidential only whoever could see it
 *  is told; on the other three grounds, whoever sees the receipt, since what was made from it may hold the same. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:tnxf4b — The removal of cited material is never silent
// canon:8ghvb1 — Undetermined is a first-class answer
export type SourceStated = SourceDigest | SourceRemoved | SourceNotTold | SourceUndetermined;

/** One arrival of a capture, as provenance recorded it: the capture's digest, the document it belongs to and the route;
 *  whether it was fetched; how the fetch was made (`null` when it was not fetched); where received material came from
 *  (`null` when it was not received); the chain of hops the system built; the instant of receipt, which proves the
 *  bytes existed then; the actor that captured it and its class; the kind of evidence; and the content authority
 *  assigned at capture. `addressCut` says that the address the capture came at was cut back since (`cutReceiptAddress`):
 *  its locators and `retrievedFrom` then state the shorter one, which says where it came from and names no one document.
 *  `madeFrom` is what is said of each document the capture was made from, the innermost container first, and last what the
 *  outermost, or the capture itself, was redacted from, came with or was kept from; empty for one made from none, a
 *  register's part fetched at its source included, whose file's digest is a fact of that fetch.
 *  A file cut from a container has its container's `fetched`, `fetch` and `source`, and a page's
 *  part its page's fetch, but for the address the part itself was fetched from, and without the one from which a run
 *  made the page's. A record made in person has neither `fetch` nor `source`, and nor has a redacted copy, or a file
 *  of another team's case that was given as files. In a
 *  team's copy put back, a receipt recorded before says that its giver, its custody notes and the words of a member's
 *  attestation are not here, until a part that holds them is opened (`provenanceLocked`), and all else as it did.
 *  Every item that answers a receipt answers it as the call may see it: what directed its fetch is withheld as
 *  `registerActReader` says. */
// canon:pspvfz — Provenance
// canon:hpw9ba — The capturing member is never recorded as the source
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type Receipt = {
  readonly capture: Sha256Hex;
  readonly document: Id<string>;
  readonly route: Observation["route"];
  readonly fetched: boolean;
  readonly fetch: FetchSeen | null;
  readonly source: ReceivedSource | GiverNotCarried | null;
  readonly hops: readonly Hop[];
  readonly at: Instant;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly evidence: EvidenceClass;
  readonly authority: ContentAuthority;
  readonly addressCut: boolean;
  readonly madeFrom: readonly SourceStated[];
};

/** The document given for the unpacked capture's container is no home of the container, or has no receipt of it the
 *  caller may see to build the chain from. */
export type ContainerUnregistered = "container_unregistered";
/** The document given for the unpacked capture is seen by callers who may not see its container's: that one's sight is
 *  limited to projects, and the document's is not limited to those or fewer of them. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export type ContainerRestricted = "container_restricted";
/** The unpacked capture lies deeper in nested containers than the read depth allows. */
export type ContainerTooDeep = "container_too_deep";
/** The document given for the page or the original is no home of it, or has no receipt of it the caller may see; or the
 *  arrival named for a page is not one receipt the caller may see of a fetch from its source or an archive, or is
 *  several that differ in how they were made, and which of them served the part is never guessed. */
export type ParentUnregistered = "parent_unregistered";
/** The document given for a page's part is seen by callers who may not see the page's document, whose fetch the part's
 *  receipt states. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export type ParentRestricted = "parent_restricted";
/** The document is not one the caller may see, or not held. */
export type DocumentUnknown = "document_unknown";
/** The register does not home the capture at the document: it is unregistered, or only other documents are its
 *  homes. */
export type CaptureUnhomed = "capture_unhomed";
/** The observation cannot be what happened: an address or a name it gives (who served or archived the bytes, another
 *  origin, the publishing team, an inner path, the giver, a knock's receipt, the member a fetch was made for, the act
 *  that directed it) is empty or only spaces; an address, a server, an archive or an origin holds a control character,
 *  or carries a user name or a password, its own or that of an address within it; a fetch names no member it was made
 *  for, or a name that is none; a fetch no act directed was not made for the member whose own call this is; or a fetch
 *  signed in anywhere was directed by a sweep, something followed, an import or a register's bringing in, or is neither
 *  that member's own call nor one of the scheduler's class recording what a run directed; or a fetch in a member's own
 *  browser is recorded in a call that is no member's own, does not say that its connection was unprotected where its address is one over http or says so
 *  where it is not, or states a copy as `CopyStated` could not be; or a file of an imported case that was given as files
 *  is recorded in a call that is neither a member's own nor of the scheduler's class; or a page's part says that an archive took it where no archive served that arrival of the page,
 *  or does not where one did; or a redacted copy is its original's own bytes, names no removal, or one with no class or no reason.
 *  A member's own call is one of the interface's class whose caller is the member. */
export type ObservationMalformed = "observation_malformed";
/** The caller is of the assistant's class, which performs no capture. What the assistant asked for is captured by the
 *  system in a call of its own, with the run or the request as the act that directed it. */
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type AssistantCapture = "assistant_capture";
/** The giver stated, or the receipt given for an unnamed sender, is the handle of the caller, who brought the material
 *  in; an at sign before it, letter case and spaces around it are set aside. */
// canon:hpw9ba — The capturing member is never recorded as the source
export type CapturerAsSource = "capturer_as_source";

/** Takes an observation and the call's context, and answers whether `recordReceipt` would take the observation by what
 *  it states alone, so that a file can be refused before a document is written for it. What `ObservationMalformed` says
 *  of the container's, the page's or the original's own receipts and bytes is judged only as the receipt is recorded. */
// canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
export const isObservationSound: (observed: Observation, ctx: CallContext) => boolean = observationSoundImpl;

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, the call's
 *  context, the capture's digest, the document it belongs to (a home of the capture, registered by `registerBytes`
 *  before it), its evidence class and what the capturing component observed; builds the chain of hops from the
 *  observation; assigns the content authority where it can be determined mechanically (the host the document's address
 *  names, when that host alone served and supplied a direct capture, or a page's part, from an address of its own) and
 *  otherwise records it undetermined with its dated basis, naming every other origin that served or supplied it, marked
 *  for a member to determine, writing in the same transaction the row that raises its task (see `undeterminedRaised`; of a
 *  record that the member says they made or got in person too, for which the task inbox makes none);
 *  and records the receipt with the real instant, or, where the document has a receipt of that very millisecond, the next
 *  at which it has none, so that a document and an instant name one receipt; and returns it; or refuses. An unpacked
 *  capture's depth is bounded by `found/runtime-limits`' archive depth. It works only when the caller's transaction is
 *  open in provenance's scope: a transaction in any other scope cannot be joined, and passing one is a defect and
 *  throws. */
// canon:p832q6 — No transaction spans two scopes
// canon:y0cd3w — An undetermined authority raises a task
// canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
// canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
// canon:1ar7x7 — Provenance authority and content authority
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export const recordReceipt: (
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  evidence: EvidenceClass,
  observed: Observation,
) => Outcome<
  Receipt,
  | AssistantCapture
  | ObservationMalformed
  | CapturerAsSource
  | DocumentUnknown
  | CaptureUnhomed
  | ContainerUnregistered
  | ContainerRestricted
  | ContainerTooDeep
  | ParentUnregistered
  | ParentRestricted
> = recordReceiptImpl;

/** Takes provenance's handle, the call's context and a capture's digest, and returns every receipt of it the context
 *  may see, at whichever of its homes, oldest first; each names its document, and one the context may not see is not
 *  told of. */
// canon:pspvfz — Provenance
export const receiptsOf: (provenance: Provenance, ctx: CallContext, capture: Sha256Hex) => readonly Receipt[] =
  receiptsOfImpl;

/** What the member who brought an arrival in wrote of it: where it came from; the custody notes of what was held in hand;
 *  and, of a record made or obtained in person, when, with what or where, and their word; each `null` for none.
 *  `isHere` is false where any of these words are in a part of a copy put back that isn't opened. */
export type ArrivalStated = {
  readonly source: Receipt["source"];
  readonly custody: string | null;
  readonly made: { readonly at: Instant; readonly deviceOrSetting: string; readonly attestation: string } | null;
  readonly isHere: boolean;
};
/** Takes provenance's handle, a document and the instant of one arrival of it, and returns what was written of that one,
 *  as the last receipt of the document up to that instant states it, which states every arrival that said the same as
 *  the one before; `null` where there is none. Internal: it applies no sight. */
// canon:170x29 — An upload requires the member's statement of where the file came from
export const arrivalStated: (provenance: Provenance, document: Id<string>, at: Instant) => ArrivalStated | null =
  arrivalStatedImpl;

/** Takes provenance's handle, the call's context, a source address, a position to read after (0 for the start) and a
 *  limit, and returns the receipts of captures of the document at that address, whatever address each was actually
 *  fetched from, that the context may see, oldest first, with the position to read the next page after. A receipt whose
 *  address was cut back is at no address, the shorter one included: two that share it are no versions of each other.
 *  The position is opaque, and is the one given when no receipt is answered, so neither it nor its standing still tells
 *  of a receipt the context may not see.
 *
 *  Positions are made under a key the record keeps (`kernel/record`'s `positionShown`), which an export carries, so in
 *  a copy put back a position given before still names its place. Only in a copy put back from an export without the
 *  key does this answer none, though receipts are held (`receiptsOf` answers them), until the scope records its first
 *  change there, which makes a new key; and a position given before names no place in it, so a reader begins again from
 *  the start. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:m3nb22 — A count is a disclosure
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const receiptsAt: (
  provenance: Provenance,
  ctx: CallContext,
  address: string,
  after: number,
  limit: number,
) => { readonly receipts: readonly Receipt[]; readonly next: number } = receiptsAtImpl;

// ---- an address cut back ----

/** The act is not a member's own: the context's class is not the interface's. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type CutUnauthored = "cut_unauthored";

/** An address to cut back: the arrivals that came at it, and beside them those of the redacted copies in whose removals
 *  it may stand as a reason, each by its document and the instant of its receipt, the shorter address that is kept from
 *  now on, and what the litigation hold's check answered of the whole store (`kernel/store`'s `askHold`), since one act
 *  may reach several documents. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type ReceiptCut = {
  readonly arrivals: readonly { readonly document: Id<string>; readonly at: Instant }[];
  readonly kept: string;
  readonly hold: HoldAnswer;
};

/** Takes an address and a shorter one, and answers whether the shorter is that address cut back: of the same host, its
 *  path where the address' own begins, with nothing after its path, however either is spelled and over whichever scheme,
 *  one given without its scheme included; or the very address itself. Of a text that is no web address it is where that
 *  text begins, short of any `?` or `#`. Every place that cuts one address back holds to this one rule. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isCutBack: (address: string, kept: string) => boolean = isCutBackImpl;

/** Takes a text and an address, and answers whether the text is that address and nothing more, in any of the spellings
 *  that `cutReceiptAddress` names. Every place that keeps what a member said and cuts a paid result's address holds to
 *  this one rule. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isSameAddress: (text: string, address: string) => boolean = isSameAddressImpl;

/** Takes a reason as it is given, and answers whether it begins with a web address, with its scheme or without, spaces
 *  typed in the scheme, beside the dots of the host or after it included, and so might be one and nothing more: what
 *  follows can't be told from words that were searched for. A quote, a bracket, a dash or an unseen character before the
 *  address is no word before it. An act whose reason is kept where it can't be cut refuses such a one, so
 *  that no paid result's address ever stands there alone. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const beginsWithAddress: (reason: string) => boolean = beginsWithAddressImpl;

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, the context of
 *  the member's own call and a cut, and puts the shorter address in the place of the longer in each receipt given, and
 *  in each receipt of a file cut from it that was built from this arrival's receipt, at any depth, one cut back by
 *  itself before included, unless what that one was left is shorter still: in the locators of its hops, where a file's
 *  inner path still follows it, where an address that names no host stands whole as an origin's name, and as the
 *  address actually fetched, whatever that was, since where the longer led may hold the same words. What says from
 *  which address a run made the receipt's own goes too, since the two differ by a date or a number alone; and a giver
 *  stated as that address and nothing more is stated as the shorter. In the receipt of a redacted copy given beside
 *  them, and in each of a file cut from that copy, the shorter address takes the place of each removal's reason that is
 *  an address at which an arrival given came, or from which it was fetched, and nothing more; and so in each
 *  determination, whichever member made it, of a document and capture whose receipt is reached here, for an issuer or
 *  another origin that is one. A text is the address and nothing more whatever spaces stand in it or around it, over http, https
 *  or no scheme named, in whichever letter case its host is, encoding its characters are in or order its query has,
 *  with or without empty parts of the query and a slash that closes the path or a part of the query, without the
 *  address' own login or `#` part, and with a `#` part of its own that holds no space, unless the address names its
 *  page by one (`#/`, `#!`). Whatever holds more words stays, being its author's. A copy's receipt tells nobody
 *  which document its original is, so a copy that isn't given keeps its reasons: the caller gives each
 *  copy of what it cuts. A determination keeps its number too, so `authoritiesDetermined` doesn't tell it again. All
 *  else a receipt states stays, its number too; or refuses, writing nothing. Every other receipt keeps its address,
 *  another arrival of the same document or of the same bytes included: which arrivals a mark reaches is the caller's to
 *  say. One given that has no receipt, or whose receipt and determinations state none of these, is passed over, and a
 *  second cut may cut further. A file whose container is gone is given itself. The address a page's part came at is its
 *  own arrival's, never its page's. Where the shorter address is the receipt's own already, it stays at its address,
 *  and only what it was fetched from is cut and what says from which address a run made it taken out: so is an arrival
 *  given whose own address keeps its words, but was made from the one cut back.
 *
 *  The longer address is destroyed as an expunging on the confidential ground destroys, so while a hold stands, or it
 *  cannot be told whether one does, it is refused; and it is made through the store's `expunge`, so a tombstone of that
 *  ground names each receipt or determination by its number, beside the row that took its place. A shorter address that
 *  is not the receipt's own cut back (`isCutBack`) is a defect and throws, so nothing lengthens one already cut; and so
 *  is an answer asked of one bundle when a receipt of another is given.
 *  Internal: it applies no sight, and answers nothing of what it reached. It works only when the caller's transaction is
 *  open in provenance's scope: passing any other is a defect and throws. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:p832q6 — No transaction spans two scopes
export const cutReceiptAddress: (
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  cut: ReceiptCut,
) => Outcome<true, CutUnauthored | HoldInPlace | HoldUnknown> = cutReceiptAddressImpl;

// ---- what a publication must state ----

/** No receipt says how the bytes came, though the register homes them; or a receipt holds no hop. */
export type RouteUnrecorded = "route_unrecorded";
/** A hop of a receipt names no one who attests it. One whose giver a team's copy put back does not hold
 *  (`GiverNotCarried`) was attested, since nothing is received with no source stated. */
export type HopUnattested = "hop_unattested";
/** A receipt states no content authority with its dated basis; an undetermined one with its basis is stated. */
export type AuthorityUnstated = "authority_unstated";
/** What a capture's own record leaves unstated, so that it may not be published. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
export type CaptureUnstated = RouteUnrecorded | HopUnattested | AuthorityUnstated;

/** Takes provenance's handle, the call's context and a digest, and returns what the record of those bytes leaves
 *  unstated; none when they may be published by this rule. The homes open to the team now are read, those opened since
 *  they were registered included and those limited since left out, and one of them is enough whose every receipt states what it must: a home limited to
 *  projects neither holds back what the team can see nor stands in for it. Where none is open, the limited homes the
 *  call may see are read, and each must state it all, since nothing here says which of them is to be published. Among
 *  the homes so read, one whose file gave way to another (`Homed.emptied`) speaks only where none of them holds the
 *  bytes still. `null`
 *  when provenance holds nothing of the bytes that the call may see, as for a file that was never captured. The gate
 *  judges each file of a bundle written in the published scope alike, save that, knowing no caller, it reads every
 *  limited home where none is open; this is for a package that prepares a publication which is no such bundle. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export const captureUnstated: (
  provenance: Provenance,
  ctx: CallContext,
  capture: Sha256Hex,
) => readonly CaptureUnstated[] | null = captureUnstatedImpl;

// ---- the register ----

/** One part of a capture held in parts: its digest, its size in bytes and its order in the whole. */
export type Part = { readonly sha256: Sha256Hex; readonly bytes: number; readonly index: number };

/** The document was registered as a home of the bytes: their first, or their first of its sight. */
export type NewHome = { readonly registered: "home" };
/** The document is already a home of the bytes: the same document registered again, not refused, and never a new
 *  capture of an address. */
export type SameHome = { readonly registered: "revision" };

/** The bytes are already registered under another document of the same sight: both open to the team, or both limited to
 *  the same projects and brought in by the same member. The detail names it only when the caller may see it. That a
 *  document of another sight holds the bytes is never told. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:ep3cxn — Registering held bytes under a second document is refused by name
export type HomeHeld = "home_held";
/** The parts given are not numbered 0, 1, 2 and so on without a gap, or one has no bytes. */
export type PartsMalformed = "parts_malformed";

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, the call's
 *  context, a capture's digest, the document registering it, its parts (none for bytes held whole) and, where the call
 *  is not that member's own, the member who brought the bytes in; and registers the document as a home of the bytes, or
 *  answers that it already is; or refuses. The same bytes have one home open to the team and, limited to projects, one
 *  for each set of projects and each member who brought them in, so that nobody's material tells of another's; a second
 *  of one sight is refused, also where the first holds the bytes no more, its file having given way. The sight is each document's as it stands at the registration, so one opened since counts
 *  as open and one limited since as limited; homes that came to one sight by being opened, limited or
 *  shared with more projects stand side by side. To
 *  register a limited document in a call that is no member's own, naming no member, is a defect and throws.
 *
 *  The parts given at each registration by a home, when they differ from those that home last gave, are the parts read
 *  of it. Bytes whose home was purged, or its rows expunged, register afresh. A grade upgrade is an add: the new
 *  capture lands beside the old in the register, which is never replaced or regraded. It works only when the caller's
 *  transaction is open in provenance's scope: a transaction in any other scope cannot be joined, and passing one is a
 *  defect and throws. */
// canon:h8jrre — A grade upgrade in a provenance register is an accretive add
// canon:p832q6 — No transaction spans two scopes
// canon:aax7vk — Register
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:tm1shf — Registering the same document again is not refused, a purged home registers afresh, and only proven moves are repaired
export const registerBytes: (
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  parts: readonly Part[],
  broughtBy?: Actor,
) => Outcome<NewHome | SameHome, HomeHeld | DocumentUnknown | PartsMalformed, { readonly holder?: Id<string> }> =
  registerBytesImpl;

/** The bytes have homes the caller may see: those documents, the first registered first, one whose file gave way more than
 *  once from when it last did (`forgetFile`); how many more of the
 *  register's rows for the bytes could not be resolved, counted apart; and which of the documents hold the bytes no
 *  more, the file they came as having given way to another (`originalsOf` of `kernel/record`): the bytes are known as
 *  theirs still. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type Homed = {
  readonly home: "held";
  readonly documents: readonly [Id<string>, ...Id<string>[]];
  readonly unresolved: number;
  readonly emptied: readonly Id<string>[];
};
/** The register holds no row for the bytes that the caller may know of. Bytes held only where the caller may not see
 *  answer so too: a home it may not see is not told of. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type Unregistered = { readonly home: "unregistered" };
/** No home the caller may see could be resolved, and a row of the register for the bytes could not; the reason, the
 *  first such row's, is a code. Never answered as new or missing. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type HomeUndetermined = { readonly home: "undetermined"; readonly reason: HomeUnresolved | RowUnreadable };

/** The register's row names a home that cannot be resolved to a held document. */
export type HomeUnresolved = "home_unresolved";
/** The register's row for the bytes cannot be read. */
export type RowUnreadable = "row_unreadable";

/** Takes provenance's handle, the call's context and a capture's digest, and returns the bytes' homes as the context
 *  may see them. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const homesOf: (
  provenance: Provenance,
  ctx: CallContext,
  capture: Sha256Hex,
) => Homed | Unregistered | HomeUndetermined = homesOfImpl;

/** The register holds rows for the bytes and none of them can be read, so which documents are their homes is not
 *  known. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type RegisteredHomesUnread = { readonly home: "undetermined"; readonly reason: RowUnreadable };

/** Takes provenance's handle and a capture's digest, and returns every home the register names for the bytes, the first
 *  registered first, whoever may see each, with how many of its rows could not be read. It does not ask whether those
 *  documents are still held, which `kernel/record` answers. Internal: it takes no context and applies no sight, for a
 *  package that keeps a capture's homes beside a row of its own and judges their sight whenever the row is read, so its
 *  answer is never given to a caller. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const registeredHomes: (
  provenance: Provenance,
  capture: Sha256Hex,
) => Homed | Unregistered | RegisteredHomesUnread = registeredHomesImpl;

/** Every part the record names is present and verified. */
export type PartsSound = { readonly parts: "sound" };
/** Some parts are missing, named; others could not be resolved, counted apart. */
export type PartsMissing = {
  readonly parts: "missing";
  readonly missing: readonly Part[];
  readonly undetermined: number;
};
/** No part is missing, but some could not be resolved, counted apart. */
export type PartsUndetermined = { readonly parts: "undetermined"; readonly undetermined: number };

/** Bytes were read under the address. */
export type BytesRead = { readonly read: "held"; readonly bytes: Uint8Array };
/** No bytes are held under the address. */
export type BytesAbsent = { readonly read: "absent" };
/** Whether bytes are held under the address could not be told, or they could not be read within the bound. */
export type BytesUnresolved = { readonly read: "undetermined" };

/** What may read held bytes by content address, reading no more than the bound given. Given by the composition root,
 *  which holds the large-file store. */
export type PartReader = (address: Sha256Hex, maxBytes: number) => Promise<BytesRead | BytesAbsent | BytesUnresolved>;

/** Takes provenance's handle, the part reader and a capture held in parts, and returns whether its parts are held: a
 *  capture in parts is never called absent or new for want of an object under its whole hash. Each part the register
 *  names, of a home that holds the bytes, is read through the reader within `found/runtime-limits`' bound for verifying a part and verified against its
 *  digest and size: it is present when the bytes read are its own, missing when none are held or the bytes held are
 *  other bytes, and undetermined when the reader cannot tell. Homes that state different parts are each read, and the
 *  capture is sound when one's are: a part is called missing only where no home's parts could still be whole. Answers
 *  `Unregistered` when the register holds no parts for it. Internal: it applies no sight. */
// canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
export const partsHeld: (
  provenance: Provenance,
  reader: PartReader,
  capture: Sha256Hex,
) => Promise<PartsSound | PartsMissing | PartsUndetermined | Unregistered> = partsHeldImpl;

// ---- determining authority ----

/** The arguments of a member's determination: the capture, its document, and the outcome (an issuer named, or
 *  undetermined with the other origins). */
export type DetermineAuthorityArgs = {
  readonly capture: Sha256Hex;
  readonly document: Id<string>;
  readonly outcome:
    | { readonly status: "determined"; readonly issuer: string }
    | { readonly status: "undetermined"; readonly otherOrigins: readonly string[] };
};

/** No receipt of that capture belongs to that document. */
export type CaptureUnknown = "capture_unknown";
/** The arguments are not of their type, or name an empty issuer. */
export type DetermineMalformed = "determine_malformed";
/** The task that asks for the document's authority is another member's, and the caller is no administrator; the
 *  refusal's detail names whose it is. */
// canon:xpv23x — Who may forward, decide or resolve a task
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type TaskAnothers = "task_anothers";

/** Answers whose the open task is that asks for a document's authority, where the caller, who sees the document, may
 *  not decide it; or `null` where they may, or no such task is open. */
export type TaskJudge = (ctx: CallContext, document: Id<string>) => Actor | null;

/** A judge of tasks is already registered. */
export type TaskJudgeRegistered = "task_judge_registered";

/** Takes provenance's handle and the judge the package that keeps tasks offers, and registers it; there is one. Called
 *  by that package as it starts, so provenance learns whose a task is without importing it. `determineAuthority` asks
 *  it, and nothing is recorded if it throws; while none is registered, no determination is refused as another's. */
// canon:xpv23x — Who may forward, decide or resolve a task
export const registerTaskJudge: (provenance: Provenance, judge: TaskJudge) => Outcome<true, TaskJudgeRegistered> =
  registerTaskJudgeImpl;

/** A member determines the content authority of a captured document: authored, admitted only to the interface class,
 *  recorded with its author and the real instant. Where a task asks for it that is another member's, only an
 *  administrator may do so beside that member. Answers the authority recorded. The latest governs, every earlier one
 *  kept. Rung: reversible: the same act determines it again, or marks it undetermined. */
// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export const determineAuthority: Op<
  DetermineAuthorityArgs,
  { readonly status: "determined" | "undetermined"; readonly issuer: string | null; readonly at: Instant },
  CaptureUnknown | DocumentUnknown | DetermineMalformed | TaskAnothers,
  AuthoredNature
> = determineAuthorityImpl;

/** Takes provenance's handle and documents, each with the capture it holds, and returns each one's own content authority
 *  as last recorded, at its latest receipt or by a member's determination since, in the order given; `null` for one with
 *  no receipt of that capture. What another document of the same bytes is said to be is not in it. It is for the
 *  package that indexes documents by who issued them, whose sight then covers it. Internal: it applies no sight. */
// canon:421g38 — A source's address and authority are searchable
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export const authoritiesHeld: (
  provenance: Provenance,
  documents: readonly { readonly document: Id<string>; readonly capture: Sha256Hex }[],
) => readonly (ContentAuthority | null)[] = authoritiesHeldImpl;

/** Takes provenance's handle and a document with a capture it holds, and returns every content authority recorded of it,
 *  oldest first: each receipt's, and after it those that members determined before the next one. Each says who recorded
 *  it and when. It is for the package that keeps the task of determining one, which has to tell who did it even where
 *  the document came in again since. Internal: it applies no sight. */
// canon:pzk1wd — Resolution is attributed and visible, never a deletion
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export const authoritiesRecorded: (
  provenance: Provenance,
  of: { readonly document: Id<string>; readonly capture: Sha256Hex },
) => readonly ContentAuthority[] = authoritiesRecordedImpl;

/** A position in the feed of members' determinations, opaque, and read back only by `authoritiesDetermined`. */
export type DeterminedPosition = Branded<number, "DeterminedPosition">;

/** Takes provenance's handle, a position to read after (`null` for the start) and a limit, and returns the documents
 *  whose content authority a member determined since, in the order the determinations were made, with the position to
 *  read on from. An authority recorded at a receipt is told with the receipt, by whoever takes documents in. In a copy
 *  put back it answers as `receiptsAt` states. Internal: it applies no sight. */
// canon:421g38 — A source's address and authority are searchable
export const authoritiesDetermined: (
  provenance: Provenance,
  after: DeterminedPosition | null,
  limit: number,
) => { readonly documents: readonly Id<string>[]; readonly next: DeterminedPosition | null } =
  authoritiesDeterminedImpl;

/** Takes provenance's handle, the call's context, a position to read after (0 for the start) and a limit, and returns
 *  the receipts the context may see whose content authority is undetermined and awaits a member, oldest first, with
 *  the position to read the next page after, which is as `receiptsAt`'s is, in a copy put back too: none answered there
 *  is not that none awaits until the scope has recorded a change. The visible record of what is still to be
 *  followed up. */
// canon:m3nb22 — A count is a disclosure
// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
export const awaitingDetermination: (
  provenance: Provenance,
  ctx: CallContext,
  after: number,
  limit: number,
) => { readonly receipts: readonly Receipt[]; readonly next: number } = awaitingDeterminationImpl;

/** A position in provenance's feed of raised determinations, opaque: two of them tell neither how many lie between them
 *  nor which came first. It is read back only by `undeterminedRaised`, a purge or an expunging of its row past or
 *  not. */
// canon:dcw5xt — An id carries no count and is never issued again
export type RaisedPosition = Branded<number, "RaisedPosition">;

/** One undetermined authority raised for a member to determine: its position, the capture, its document, the project
 *  the document is recorded under (or `null`), which is the task's focus, and the instant it was raised. */
// canon:y0cd3w — An undetermined authority raises a task
export type AuthorityRaised = {
  readonly position: RaisedPosition;
  readonly capture: Sha256Hex;
  readonly document: Id<string>;
  readonly project: Id<string> | null;
  readonly at: Instant;
};

/** Takes provenance's handle, a position to read after (`null` for the start) and a limit, and returns, in the order
 *  they committed, the undetermined authorities raised at capture, each written in the transaction of its receipt,
 *  with the position to read the next page after. This is the queue the task inbox reads to create each task; a
 *  reader keeps its own position. In a copy put back from an export without the record's key it answers none until the
 *  scope records a change, and a position kept from before names no place there, both as `receiptsAt` states, so a
 *  reader begins again from the start. Where the task is stored and who sees it is not provenance's (`qxqtgv`, open). */
// canon:y0cd3w — An undetermined authority raises a task
export const undeterminedRaised: (
  provenance: Provenance,
  after: RaisedPosition | null,
  limit: number,
) => { readonly raised: readonly AuthorityRaised[]; readonly next: RaisedPosition | null } = undeterminedRaisedImpl;

// ---- expunging ----

/** An expunging of what provenance holds of a document asked for: the document, the ground, and what the litigation
 *  hold's check answered of that document (`kernel/store`'s `askHold`). */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type DocumentExpunging = {
  readonly document: Id<string>;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};

/** The number of one removal of one capture's bytes from a document while other documents were still their homes. It is
 *  given once, and tells how many there were, so it is never answered to a member. */
// canon:m3nb22 — A count is a disclosure
export type RemovalNumber = Branded<number, "RemovalNumber">;

/** What an expunging answers: the digests of the captures and the parts its rows named that no row left names, whose
 *  bytes the caller then removes from the store of captured files (`kernel/store`'s `deleteFile`), so that bytes
 *  another home holds yet stay, which an answer to the member says only as far as they may see that one; and the
 *  documents cut from it, directly or through a container inside it, whose receipts still state its hops and its giver,
 *  each to be expunged itself where those may not be held either. Only those the caller may see are named: one it may
 *  not see is not mentioned, so an empty list says that the caller sees none. `removals` has one number for each capture
 *  of the document that other homes hold still, whoever may see those (`removalHolders`): it is for the calling package alone. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type DocumentExpunged = {
  readonly expunged: "document";
  readonly bytes: readonly Sha256Hex[];
  readonly cutFrom: readonly Id<string>[];
  readonly removals: readonly RemovalNumber[];
};

/** The expunging is not a member's own act, in their own session. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungingUnauthored = "expunging_unauthored";
/** The document is still in the live record: its register row is what keeps its bytes from a second home of its sight,
 *  so it goes only with the document. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export type DocumentLive = "document_live";
/** Provenance holds no row of the document that the caller may see. */
export type DocumentUnheld = "document_unheld";

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, the call's
 *  context and an expunging, and removes, in that transaction, every row provenance holds of the document, which a
 *  gated deletion has already removed from the live record: its register rows, the parts they were stated in, its
 *  receipts with their givers and directing acts, its determinations and what it raised, leaving a tombstone for each
 *  table, which names the document alone; or refuses, and writes nothing. The caller's own op admits the act and asks
 *  the litigation hold of the document, inside whose answer it opens the transaction; an answer asked of another
 *  document is a defect and throws. Under a hold, or where it cannot be told whether one stands, the confidential
 *  ground is refused; the other three proceed, and each tombstone says what was answered, from which the package that
 *  keeps the holds tells those owed word of it (`kernel/store`'s `expunge`): neither this nor the caller's op does. A
 *  file cut from the document as a container is a document of its own: its receipts, which state the container's hops
 *  and giver, go only when it is expunged itself, and the answer names it. A redacted copy of the document stays too. The
 *  digest of the document that such a receipt states, or that of a page's part or of a register's rows, goes with the
 *  document, whatever hold stands on theirs (`SourceStated`). Another document of the same bytes stays with its own rows, and beside each that is a
 *  home of them it is kept that they were removed elsewhere, on what ground and when, and never from which document
 *  (`removedElsewhere`); on the confidential ground, also which projects that document was limited to. A number a removed row
 *  held is given to no later one, so a reader of the pages and the feed misses nothing. It works only when the caller's
 *  transaction is open in provenance's scope: a transaction in any other scope cannot be joined, and passing one is a
 *  defect and throws. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p832q6 — No transaction spans two scopes
export const expungeDocument: (
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  expunging: DocumentExpunging,
) => Outcome<
  DocumentExpunged,
  ExpungingUnauthored | DocumentUnheld | DocumentLive | GroundIncomplete | HoldInPlace | HoldUnknown
> = expungeDocumentImpl;

/** That bytes a document is a home of were removed from another home: the capture, the ground alone, without the order
 *  or the demand it named, and the day, by UTC, as `YYYY-MM-DD`. Nothing else of the removal or of the other home is
 *  told: not which it was, that it was limited, who brought it in or who removed it. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type RemovedElsewhere = {
  readonly capture: Sha256Hex;
  readonly ground: ExpungeGround["ground"];
  readonly on: string;
};

/** Takes provenance's handle, the call's context and a document, and returns the removals from other homes of the bytes
 *  that document was a home of then and holds still, the first first, as the context may be told of them: none of a
 *  document it may not see; on the confidential ground, only one from a document that was open to the team, or limited
 *  to projects of which the caller has joined one, and none of the latter to a call from which some project's material is
 *  kept away; on the other three grounds, each. Bytes homed after a removal are not told of it. A document that holds
 *  the bytes otherwise, as an archive holds its files, is not a home of them, and nothing is said of it here. Which of
 *  those who see the document may act on it, and so are told, is the caller's to say. A team's copy put back tells of
 *  each removal made before on the other three grounds, and of none on the confidential one: no copy carries it, since
 *  the copy would tell of the confidence. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export const removedElsewhere: (
  provenance: Provenance,
  ctx: CallContext,
  document: Id<string>,
) => readonly RemovedElsewhere[] = removedElsewhereImpl;

/** Takes provenance's handle, a document and one of its captures, and answers whether that is the team's own copy, which
 *  stands in the place of the file the document came as (`replaceOriginal` of `kernel/record`): no file that anybody
 *  sent, over which nothing is asked of a service (`intake/attestations`). Internal: it applies no sight. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const isTeamsCopy: (provenance: Provenance, document: Id<string>, capture: Sha256Hex) => boolean =
  isTeamsCopyImpl;

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, a document
 *  whose file another has just taken the place of (`replaceOriginal` of `kernel/record`), or that was just expunged
 *  itself (`expungeDocument`) after its file had given way, in this same transaction, and a capture that went from it, now
 *  or before; and keeps beside each other home that holds those bytes that they were removed elsewhere, on what ground
 *  and when, as `expungeDocument` does, for whoever may act on that one (`removedElsewhere`): never of which document, nor
 *  that one stays. The ground is that of the document's own expunging, or else of the act the last change followed, and the
 *  day is today's. On the confidential ground nothing is kept and nobody told. It answers the removal's number, for the
 *  calling package alone, or `null` where nothing is kept. Which files went before of which nobody was told is the
 *  caller's to know. A document whose file did not give way is a defect and throws. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const tellFileGone: (
  provenance: Provenance,
  tx: Transaction,
  document: Id<string>,
  capture: Sha256Hex,
) => RemovalNumber | null = tellFileGoneImpl;

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, a document whose
 *  file another has just taken the place of (`replaceOriginal` of `kernel/record`, in this same transaction), the capture
 *  that went, being itself a copy that had taken the place of an earlier file, and what the litigation hold's check
 *  answered of the document; and removes all that is kept of the document by that capture: its register row, its parts, its
 *  receipts, what was determined of it, what was told of its removal elsewhere, and its digest in the receipt of whatever
 *  was made from it (`SourceStated`); on the ground and by the member of the
 *  act the change followed, leaving tombstones, none of which states the capture. So the bytes are known as the document's
 *  no more. It is called before the capture that stands now is registered. The file that a document came as stays known
 *  (`Homed.emptied`): to name that one, or one that the document holds, is a defect and throws. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const forgetFile: (
  provenance: Provenance,
  tx: Transaction,
  document: Id<string>,
  capture: Sha256Hex,
  hold: HoldAnswer,
) => void = forgetFileImpl;

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, a document whose
 *  file gave way before (`replaceOriginal` of `kernel/record`), the capture it came as with what is to stand in its place,
 *  and what the litigation hold's check answered of the document; and puts the stand-in, which is the digest of no file,
 *  wherever that capture is kept: in the document's register row, its receipts and what was determined of it. The
 *  receipts of what was cut or made from that file, or say that a copy in its place was, state its digest no more, nor
 *  the stand-in, and that the file went, by the same hold (`SourceRemoved`); so does one recorded later that names the
 *  stand-in. So the document stays a home by the stand-in alone, every receipt says all else that it said, and the bytes
 *  themselves are known here no more.
 *  The list of that file's parts goes. It is on the ground and by the member of the act the last change followed, leaving
 *  tombstones, none of which states the capture. What was told of its removal to another home stays while that one holds
 *  the bytes. A capture that the document holds, or didn't come as, is a defect and throws. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const coverFile: (
  provenance: Provenance,
  tx: Transaction,
  document: Id<string>,
  covered: { readonly capture: Sha256Hex; readonly standIn: Sha256Hex },
  hold: HoldAnswer,
) => void = coverFileImpl;

/** Takes provenance's handle and the number of a removal, and returns the documents that were homes of its bytes then
 *  and hold them still; none once each was purged or expunged, when nothing of the removal is kept here any more, so that
 *  what a caller keeps beside it can go too. In a team's copy put back it answers the same of each removal made before,
 *  but for one made as confidential, of which no copy carries anything (`removedElsewhere`): of that it answers none,
 *  so what a caller keeps beside such a number is not to travel either. Internal: it applies no sight. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const removalHolders: (provenance: Provenance, removal: RemovalNumber) => readonly Id<string>[] =
  removalHoldersImpl;

// ---- what leaves locked ----

/** Takes provenance's handle, and returns what provenance offers of its table that leaves locked, for the composition
 *  root to register with `intake/source-parts`: of each receipt that the member may see, the giver or the knock's
 *  receipt, the custody notes, and what a member wrote of a record made or obtained in person. Whoever sees a receipt
 *  reads all of these, so every part that holds one holds the same of it. A row names its receipt by the document and
 *  the instant, since its number alone may be another receipt's where the copy is put back; and it says whether the
 *  giver is the address the capture came at, and never that address, which may be cut before the copy is completed. It
 *  answers nothing in a call that is neither a member's own nor for one who is away.
 *
 *  Put back, they stand with their receipt again, for whoever sees it here; and with that of each file cut from it here
 *  meanwhile, which had no giver to repeat, also where the archive itself was removed since. What is held here already
 *  stays as it is. A row that has neither here, since its document was removed or came in after the copy's tables were
 *  taken, is passed over, and is not counted as one that couldn't be read. A giver that is the address the capture came
 *  at and nothing more comes back cut where that address was cut here since (`cutReceiptAddress`). */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const provenanceLocked: (provenance: Provenance) => OwnerLocked<CallContext> = provenanceLockedImpl;

// ---- weight ----

/** One receipt's chain, as its integrity is read: the document whose arrival it is, which tells the bytes' homes apart;
 *  the route, whether it was fetched, whose account the fetch was signed
 *  in under, one made in the member's own browser included (`null` when it was not signed in, or was neither), its
 *  hops, how many hops it has and how many of them are only stated. The public cannot repeat a fetch that was signed
 *  in. Facts of the chain, on no scale of their own. */
// canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export type ChainIntegrity = {
  readonly document: Id<string>;
  readonly route: Observation["route"];
  readonly fetched: boolean;
  readonly signedInAs: Fetch["signedInAs"];
  readonly hops: readonly Hop[];
  readonly length: number;
  readonly stated: number;
};

/** An edge the caller reads as corroborating the capture's document: the record at its other end, and the edge as
 *  held. Which kinds corroborate is the caller's; provenance does not hold the record's edges. */
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export type CorroboratingEdge = { readonly record: Id<string>; readonly edge: Edge };

/** The corroboration read from the edges given: the confirmed edges, each as what it is; the distinct content and the
 *  distinct determined authorities of the records at their other ends; and how many of those records provenance could
 *  not read a capture or a determined authority for, counted apart. Proposed and severed edges are not counted, nor a
 *  record that is the capture's own document or holds its content, nor the capture's own issuer as an authority. */
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
// canon:djefh7 — A count of corroboration is over distinct content and distinct authorities
// canon:v4jmhb — No single confidence score, no ranking by density of connections, and a proposed connection is never presented as a connection
// canon:75741y — Severing an edge discharges support, never connection
export type Corroboration = {
  readonly edges: readonly CorroboratingEdge[];
  readonly distinctContent: number;
  readonly distinctAuthorities: number;
  readonly unresolved: number;
};

/** A capture's weight: its source authority (its content authority as last recorded, at a receipt or by a member's
 *  determination; where several documents the call sees hold the bytes, each one's own, and among them the last that
 *  was determined), the integrity of each of its receipts' chains, oldest first, and its corroboration, side by side.
 *  There is no combined level. */
// canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
// canon:tx0bf8 — No dimension invents or composes a scale of its own
export type Weight = {
  readonly sourceAuthority: ContentAuthority;
  readonly chainIntegrity: readonly ChainIntegrity[];
  readonly corroboration: Corroboration;
};

/** The caller may see no receipt of that capture. */
export type CaptureUnseen = "capture_unseen";

/** Takes provenance's handle, the call's context, a capture's digest and the edges the caller reads as corroborating
 *  its document, and returns the capture's weight from the receipts the context may see and those edges; or refuses. It
 *  is the one function that reads weight: computed when read, never stored. */
// canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
export const weightOf: (
  provenance: Provenance,
  ctx: CallContext,
  capture: Sha256Hex,
  corroborating: readonly CorroboratingEdge[],
) => Outcome<Weight, CaptureUnseen> = weightOfImpl;
