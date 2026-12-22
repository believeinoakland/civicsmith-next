// The contract of `tool/case-checker`: the one checker of a published case. It opens a case file, recreates each
// finding from what the file carries and nothing else, says what is missing and what differs, and weighs the case again
// under another lens. Civicsmith runs it when a team imports a case, and a stranger runs the same code as a program on
// their own computer, with no trust in the team that published. Pure: no storage, no clock, no network; it reads what
// it is given, writes nothing and follows no address a case names. It answers codes; its program is given its words.

import type { EvaluationRefusalCode, MethodVersion } from "@civicsmith/found-calc";
import type { ArchiveRefusal, CorruptDetail, RowVerdict, Source } from "@civicsmith/found-formats-container";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Branded, Id, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type {
  AgainstBar,
  AppliedStatement,
  Axis,
  FrozenStrength,
  GradingVersion,
  LegTarget,
} from "@civicsmith/slice-basis";
import type {
  CaseDocument,
  CaseFileEntry,
  CaseFormat,
  CaseFormatUnknown,
  CaseMalformed,
  CasePageDiffers,
  CaseTooLarge,
  CheckFault,
  ChecksVersion,
  CitedEdition,
  DocumentCheck,
  ExtractedTextMalformed,
  FindingRole,
  LensStatement,
  Manifest,
  ManifestFault,
  ManifestFaultCode,
  ManifestMalformed,
  PassageAddressDiffers,
  PassageNotFound,
  PassageTextNotCarried,
  RecordCheck,
} from "@civicsmith/slice-case-document";

// ---- the versions it holds ----

/** Every version this checker holds: of the case file's format, the grading method, the publication checks and the
 *  method of calculations. A case is checked under the versions it names, never under a later one, so a version once
 *  published stays here. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:pmnrez — An older case document is read in the form it was signed in
export type CheckerVersions = {
  readonly formats: readonly CaseFormat[];
  readonly gradings: readonly GradingVersion[];
  readonly checks: readonly ChecksVersion[];
  readonly calculations: readonly MethodVersion[];
};

/** The versions this checker holds. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export declare const CHECKER_VERSIONS: CheckerVersions;

// ---- opening a case file ----

/** Why one file of an archive could not be read out of it. */
export type EntryUnreadable = Exclude<RowVerdict, "ok"> | CorruptDetail | "source-unreadable";

/** One archive given as a part, by its place among those given: read, with the paths in it the manifest does not list,
 *  which are named, never read and change no result, and the files that could not be read out of it; or not readable
 *  as an archive at all, with why, and then as if it had not been given. */
export type PartGiven = { readonly given: number } & (
  | {
      readonly state: "read";
      readonly extra: readonly string[];
      readonly unreadable: readonly { readonly path: string; readonly why: EntryUnreadable }[];
    }
  | { readonly state: "unreadable"; readonly why: ArchiveRefusal["code"] }
);

/** No file of that path is listed in the manifest. */
export type FileNotListed = "file_not_listed";
/** The file is listed, and nothing given holds it. */
export type FileMissing = "file_missing";
/** What is given at that path is not the file the manifest lists, and nothing else given is. */
export type FileAltered = "file_altered";
/** The file is in a part given and could not be read out of it. */
export type FileUnreadable = "file_unreadable";

/** A case file opened: its manifest and that text's digest; its case document, with the digest of the bytes given,
 *  which are the manifest's or not; the archives given; the files supplied beside them that match nothing the case
 *  names, by place, which are never used; and a reader of any file by its path.
 *
 *  `file` yields a listed file's bytes once, in order, from whichever archive or supplied file holds them, and `done`
 *  settles at their end: with the digest the manifest lists, or the refusal, on which whatever was yielded is not the
 *  file and must be dropped. `done` never rejects. */
export type OpenCaseFile = {
  readonly manifest: Manifest;
  readonly manifestSha256: Sha256Hex;
  readonly document: CaseDocument;
  readonly documentSha256: Sha256Hex;
  readonly parts: readonly PartGiven[];
  readonly unused: readonly number[];
  readonly file: (path: string) => {
    readonly chunks: AsyncIterable<Uint8Array>;
    readonly done: Promise<
      Outcome<
        { readonly sha256: Sha256Hex; readonly bytes: number },
        FileNotListed | FileMissing | FileAltered | FileUnreadable
      >
    >;
  };
};

/** None of the archives given holds a manifest, so none is a part of a case file that can be read. */
export type NotACaseFile = "not_a_case_file";
/** The archives given hold different manifests: they are parts of more than one case file, or of more than one edition.
 */
export type SeveralCaseFiles = "several_case_files";
/** The case document is in no part given; `wanted` is its digest, and `part` the part that holds it. */
export type DocumentMissing = "document_missing";
/** The manifest or the case document names a version this checker does not hold: of the format, the grading method, the
 *  publication checks or the method of calculations. It says nothing about the case, which a later checker reads; the
 *  detail is what it names. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type VersionNotHeld = "version_not_held";

/** Why a case file could not be opened: its code, and what each code needs beside it. `altered` says the case document
 *  given is not the bytes the manifest lists, so another copy of the part may open. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type OpenRefused = { readonly ok: false; readonly parts: readonly PartGiven[] } & (
  | { readonly code: NotACaseFile | SeveralCaseFiles }
  | { readonly code: DocumentMissing; readonly wanted: Sha256Hex; readonly part: number }
  | { readonly code: VersionNotHeld | CaseFormatUnknown; readonly names: string | null }
  | { readonly code: ManifestMalformed; readonly at: string | null }
  | { readonly code: CaseTooLarge; readonly of: "manifest" | "document" }
  | { readonly code: CaseMalformed | CasePageDiffers; readonly at: string | null; readonly altered: boolean }
);

/** Takes a case file's parts, in any order, and any files supplied beside them, and opens it, or refuses. A part is a
 *  ZIP archive that holds the manifest at `MANIFEST_PATH` and each of its files at that file's path. A part, or a file
 *  in one, that is left out or damaged does not keep the rest from opening, so long as one part holds the manifest and
 *  the case document is given.
 *
 *  A supplied file is known by its bytes alone, whatever it is called: it is any file the manifest lists, or the
 *  original or the extracted text of something the case names only by its fingerprint. Each is read to its end here.
 *  Where several copies of a listed file are given, one that matches the manifest is taken, so a fresh copy mends a
 *  damaged part. Every byte is another's, taken as hostile: names, counts, sizes and nesting are bounded before they
 *  are read, by `CASE_LIMITS` and the archive reader's own, and nothing of it is ever used as a path or an address.
 *  Never throws. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export declare function openCaseFile(
  parts: readonly Source[],
  supplied: readonly Source[],
): Promise<{ readonly ok: true; readonly value: OpenCaseFile } | OpenRefused>;

// ---- what is given to the check ----

/** One of the publishing team's public signing keys as its public page lists it: a bare key or a whole key line, and
 *  whether the team has since revoked it. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export type PublishedKey = { readonly key: string; readonly revoked: boolean };

/** How the check is run. `publishedKeys` are the publishing team's, taken from its public page and never from the case
 *  file, or `null` where nobody looked; an entry that is no key matches none. `heldBytes` is the largest file the
 *  caller lets it hold whole: an extracted text, a calculation's input or a photo; every other file is read as a
 *  stream. `resume` takes up a check that paused. `pause` is asked before each file is read, never inside one: once it
 *  answers true, the check stops there. */
export type CheckOptions = {
  readonly publishedKeys: readonly PublishedKey[] | null;
  readonly heldBytes: number;
  readonly resume: CheckProgress | null;
  readonly pause: () => boolean;
};

/** A paused check, as text its caller stores and gives back. It holds digests and codes, never a file's content. */
export type CheckProgress = Branded<string, "CheckProgress">;

/** The progress given is not one this checker wrote, or belongs to another case file or other published keys. Start the
 *  check again. */
export type ProgressOther = "progress_other";

// ---- what the check answers ----

/** What came of recreating a finding. It shows the case intact and consistent with itself, never true, and endorses
 *  nothing. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:renb8p — Recreating is not endorsing
export type FindingResult = "recreated" | "recreated_in_part" | "did_not_recreate";

/** What a signature in the case file is over: the case document; a finding, by its key; or a member's own words that a
 *  document or observation is what it is, by its digest and the attestation's place. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
export type SignedThing =
  | { readonly signs: "case_document" }
  | { readonly signs: "finding"; readonly finding: string }
  | { readonly signs: "attestation"; readonly material: Sha256Hex; readonly attestation: number };

/** Why a signature does not hold. */
export type SignatureFault =
  /** It is not a signature that can be read. */
  | "malformed"
  /** It was made for another purpose than this one. */
  | "other_purpose"
  /** The key that made it is not among the manifest's. */
  | "key_not_in_file"
  /** It does not verify over what it is said to sign. */
  | "does_not_verify"
  /** Published keys were given, and the key that signed the case document or a finding is not one of them. A member's
   *  own signed words are never faulted for this, since the team's page lists its owners' keys alone. */
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  | "key_not_published";

/** One signature the case file carries: what it is over, the key that made it (`null` where none can be read), how that
 *  key stands to the team's published keys, and its fault, or `null` where it holds. With `not_asked`, a signature
 *  that holds shows only that whoever made the file held the key. A key since revoked is said and faults nothing: the
 *  file cannot show whether it signed before or after. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type SignatureCheck = {
  readonly over: SignedThing;
  readonly key: SshPublicKey | null;
  readonly published: "published" | "revoked" | "not_published" | "not_asked";
  readonly fault: SignatureFault | null;
};

/** Something of the case that is not as it is said to be. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type Difference =
  /** A file given is not the one the manifest lists, and no other copy given is. */
  | { readonly code: FileAltered; readonly path: string; readonly wanted: Sha256Hex }
  /** The manifest departs from the case it is for. */
  | { readonly code: "manifest_departs"; readonly fault: ManifestFault }
  /** A signature does not hold. One that the manifest does not list at all is a departure of the manifest. */
  | { readonly code: "signature_fails"; readonly over: SignedThing; readonly fault: SignatureFault }
  /** A publication check finds a fault: a grade that does not recompute, a relied-on finding below the bar and every
   *  other check of the version the case names. */
  | { readonly code: "check_fails"; readonly fault: CheckFault }
  /** A passage's words are not where they are said to be, or its address is not its own. */
  | {
      readonly code: "passage_differs";
      readonly finding: string;
      readonly leg: number;
      readonly passage: number;
      readonly why: PassageAddressDiffers | PassageNotFound | ExtractedTextMalformed;
    }
  /** A photo's carried copy is a picture other than the one the case states, or is no picture that can be read. */
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  | { readonly code: "picture_differs"; readonly material: Sha256Hex; readonly why: "other_pixels" | "not_a_picture" }
  /** A timestamp is not one that can be read, is for other bytes, or gives another time than the case states. */
  // canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
  | {
      readonly code: "timestamp_differs";
      readonly material: Sha256Hex;
      readonly attestation: number;
      readonly why: "malformed" | "other_bytes" | "other_time";
    }
  /** A calculation does not recompute to what the case states, and the case does not say so: an input is not of the
   *  form the format gives it, the engine refuses it, the key its result is kept under is another, or its results
   *  are, with the first place they part. */
  // canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
  | {
      readonly code: "calculation_differs";
      readonly calculation: Id<"CALC">;
      readonly why:
        | { readonly on: "input"; readonly input: string }
        | { readonly on: "engine"; readonly refused: EvaluationRefusalCode }
        | { readonly on: "result_key" }
        | { readonly on: "results"; readonly at: string };
    }
  /** The complete edition carried is not the page the signed case document gives. */
  // canon:hps4gm — No case file is "import-only": it always carries the complete edition
  | { readonly code: "complete_edition_differs" };

/** Something needed to confirm a finding that was not given, or that could not be confirmed here. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type Missing =
  /** A file the manifest lists is in nothing given, or could not be read out of the part that holds it. */
  | {
      readonly code: FileMissing | FileUnreadable;
      readonly path: string;
      readonly entry: CaseFileEntry;
      readonly wanted: Sha256Hex;
      readonly part: number;
    }
  /** The case names a document or observation by its fingerprint and does not include it. Its original, supplied, fills
   *  this; the origin and the archived copy are where the case says to find it. */
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | {
      readonly code: "not_included";
      readonly wanted: Sha256Hex;
      readonly origin: string | null;
      readonly archivedCopy: string | null;
    }
  /** A check could not be made here, which is no fault of the case: the file is larger than the caller lets the checker
   *  hold, a picture is of a kind or size it does not decode, or this computer cannot verify signatures. */
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  | {
      readonly code: "not_checked_here";
      readonly path: string;
      readonly why: "file_too_large" | "picture_not_decoded" | "signatures_not_available";
    };

/** Something the case file cannot show by its nature. It lowers no result, and is said so that a result never claims
 *  more than was checked. */
export type Unconfirmed =
  /** A passage is of something that travels as a copy, or as its fingerprint, so there is no text to find it in. Its
   *  address was judged; its words were not. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | {
      readonly code: PassageTextNotCarried;
      readonly finding: string;
      readonly leg: number;
      readonly passage: number;
    }
  /** A calculation was not recomputed: one of its inputs may not travel, or its engine is a workbook. */
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  | {
      readonly code: "calculation_not_recomputed";
      readonly calculation: Id<"CALC">;
      readonly why: "input_not_carried" | "workbook";
    }
  /** A calculation does not recompute to what the case states, as the case itself discloses. */
  // canon:v9cwcd — Publication refuses only a load-bearing calculation that differs or is unbound and is not disclosed as such
  | { readonly code: "calculation_disclosed"; readonly calculation: Id<"CALC"> }
  /** A timestamp is over the bytes and gives the time stated; that its authority signed it was not checked, and
   *  `openssl ts -verify` checks it. */
  // canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
  | {
      readonly code: "timestamp_authority_not_checked";
      readonly material: Sha256Hex;
      readonly attestation: number;
    }
  /** A public archive is said to hold a copy, at an address the checker does not visit. */
  | { readonly code: "archive_not_visited"; readonly material: Sha256Hex; readonly attestation: number };

/** A leg that rests on another published edition: which leg, what it rests on, and what the case states of that
 *  edition. The checker stops there and says nothing of it. Whoever wants to confirm it checks that edition's own case
 *  file, whose `manifest` digest and finding's strength must be these. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export type RestsOnEdition = {
  readonly finding: string;
  readonly leg: number;
  readonly target: Extract<LegTarget, { kind: "published_case" | "imported_finding" }>;
  readonly edition: CitedEdition;
};

/** What came of one finding. Its role, or `beneath` for one the case only rests on; its strength as recomputed here;
 *  how a relied-on finding stands to the case's bar, and `null` for any other, which is not asked; what differs and
 *  what is missing of its own; what the file cannot show of it; and the findings it rests on, to any depth, that are
 *  not recreated.
 *
 *  Its own are the faults that name it or one of its legs, and those of the documents, observations and calculations
 *  its own legs rest on. Any that belongs to no finding, and every departure of the manifest, is the case's. It did not
 *  recreate where anything of its own or the case's differs, or a finding beneath it did not. Failing that, it
 *  recreated in part where anything of its own or the case's is missing, or a finding beneath it recreated in part.
 *  Otherwise it recreated. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export type FindingCheck = {
  readonly finding: string;
  readonly inquiry: Id<"INQ">;
  readonly role: FindingRole | "beneath";
  readonly result: FindingResult;
  readonly strength: FrozenStrength;
  readonly bar: AgainstBar | null;
  readonly differs: readonly Difference[];
  readonly missing: readonly Missing[];
  readonly unconfirmed: readonly Unconfirmed[];
  readonly beneath: readonly { readonly finding: string; readonly result: Exclude<FindingResult, "recreated"> }[];
};

/** What came of checking a case file: which case, edition and signed text, and the manifest's digest; every signature;
 *  what differs and what is missing of the case as a whole, which count against every finding; each finding of the
 *  chain, in the document's order; the other editions it rests on; and the publication checks that need the team's
 *  record, which nobody can run from the file.
 *
 *  It is plain data, and holds nothing the case file does not. It gives no verdict on the case and no strength for it.
 *  It cannot say that this is the latest edition, or that the case has not been withdrawn: the team's docket says. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:5ph26k — A case has no strength of its own
// canon:renb8p — Recreating is not endorsing
export type CaseCheck = {
  readonly checker: CheckerVersions;
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly signatures: readonly SignatureCheck[];
  readonly differs: readonly Difference[];
  readonly missing: readonly Missing[];
  readonly findings: readonly FindingCheck[];
  readonly restsOn: readonly RestsOnEdition[];
  readonly notJudged: readonly RecordCheck[];
};

/** A check that ended, with its answer, or one that paused, with where it stands. */
export type CheckState =
  | { readonly state: "checked"; readonly check: CaseCheck }
  | { readonly state: "paused"; readonly progress: CheckProgress };

/** Takes an open case file and how to run, and recreates each finding from what the file carries:
 *
 *  1. every listed file's bytes against its digest, and the manifest against the case document;
 *  2. the case document's signature, over `caseRatifyStatement` of the case, the edition and the digest of the text
 *     given; each finding's, over `ratifyStatement` of its question's id and its text's digest; and each member's
 *     signed words for a document, over `captureAccountStatement` of its digest and those words; all in the
 *     ratification namespace, by a key the manifest lists;
 *  3. each cited passage found, word for word, where it is said to be, and its address made again;
 *  4. each photo's copy by its pixels: where they are the ones stated, the file's own bytes only inform, and a copy
 *     whose bytes alone are other than listed is not a difference;
 *  5. each timestamp against the bytes and the time it is said to give;
 *  6. each calculation over its carried inputs, with the key its result is kept under;
 *  7. each grade by the method the case names, the bar, and every publication check that needs no record;
 *  8. the complete edition, made again from the signed document and compared.
 *
 *  A file that is missing is said to be, never judged as if it differed, and nothing is judged from an altered one. The
 *  same file, supplied files, keys and `heldBytes` give the same answer, however often the check paused. Never throws.
 */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
// canon:fdjans — A published rendering that is an image is verified by its pixels
// canon:wft8ra — Verification is mechanical
export declare function checkCaseFile(
  file: OpenCaseFile,
  options: CheckOptions,
): Promise<Outcome<CheckState, ProgressOther>>;

// ---- weighing it again under another lens ----

/** A statement named under a lens: one the case prints, or one of the reader's own, by its id there. The two are kept
 *  apart, since two teams may have given one id to different statements. */
export type StatementRef = { readonly of: "case" | "reader"; readonly statement: string };

/** One application of a statement to a leg, made by the reader: to which leg of which finding, the statement, and what
 *  it does there, which only ever weakens. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type OwnApplication = {
  readonly finding: string;
  readonly leg: number;
  readonly by: StatementRef;
  readonly effect: AppliedStatement["effect"];
};

/** The lens a case is weighed under: as published; with bias removed, every application of the case's reversed; or the
 *  reader's own: the case's statements they hold too, whose applications stand while every other is reversed, their own
 *  statements, and where they apply any of these beside. */
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:y1wem8 — An importing team applies its own lens to an imported case
export type Lens =
  | { readonly is: "as_published" }
  | { readonly is: "removed" }
  | {
      readonly is: "own";
      readonly keeps: readonly string[];
      readonly statements: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[];
      readonly applications: readonly OwnApplication[];
    };

/** The value is not a lens; the detail is the path of the first field that is not. */
export type LensMalformed = "lens_malformed";

/** Takes a value from outside, such as a reader's file, and returns it as a lens, or refuses it. Never throws. */
export declare function readLens(value: unknown): Outcome<Lens, LensMalformed, { readonly at: string }>;

/** The lens names a statement, a finding or a leg that is not there: one it says the case prints and the case does
 *  not, one of its own it does not hold, or a place the case does not have. The detail lists each. Nothing is weighed,
 *  since a statement passed over would read as one that made no difference. */
export type LensDoesNotFit = "lens_does_not_fit";

/** Something a lens names that is not there. */
export type LensMisfit =
  | { readonly no: "statement"; readonly statement: StatementRef }
  | { readonly no: "leg"; readonly finding: string; readonly leg: number }
  | { readonly no: "finding"; readonly finding: string };

/** One application that the lens changes and that bears on a finding: the statement; whether the case's application was
 *  reversed or the reader's made; what it does; the way from the finding down to the leg it is on, each step a finding
 *  and its leg, the first of them this finding's own and the last the leg itself; and the axes on which the statement
 *  made the difference. It did on an axis where changing this application alone, all else as published, moves the
 *  finding's answer there, or where leaving it alone as published, all else under the lens, does. Several may, and
 *  one that changed nothing is listed with no axis. */
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:jkcfra — How regrade and rerun work
export type LensDifference = {
  readonly by: StatementRef;
  readonly change: "reversed" | "applied";
  readonly effect: AppliedStatement["effect"];
  readonly path: readonly { readonly finding: string; readonly leg: number }[];
  readonly moved: readonly Axis[];
};

/** What a finding is worth under each lens: its strength as published and under the lens, both worked out here from
 *  the facts the case states; how a relied-on finding stands to the case's own bar under each, `null` for any other;
 *  every change that bears on it; and what could not be weighed again: the legs, its own or beneath it, whose strength
 *  another edition froze, and the case's statements applied to its claim or one beneath it, which changed what was
 *  written and not what it weighs. */
// canon:jkcfra — How regrade and rerun work
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type ReweighedFinding = {
  readonly finding: string;
  readonly role: FindingRole | "beneath";
  readonly published: FrozenStrength;
  readonly under: FrozenStrength;
  readonly bar: { readonly published: AgainstBar; readonly under: AgainstBar } | null;
  readonly differences: readonly LensDifference[];
  readonly notWeighed: {
    readonly legs: readonly { readonly finding: string; readonly leg: number }[];
    readonly claims: readonly { readonly finding: string; readonly statement: string }[];
  };
};

/** A case weighed again: the lens's name, each finding of the chain in the document's order, and the limit every report
 *  states, which its type does not let it leave out: weighing again re-weighs the analysis there is, and cannot write
 *  the analysis another lens would have written. */
// canon:jx2en8 — Regrade
// canon:9bwc6m — Every regrade report states its honest limit
export type Reweighing = {
  readonly lens: Lens["is"];
  readonly findings: readonly ReweighedFinding[];
  readonly limit: "reweighs_only_the_analysis_that_exists";
};

/** Takes a case document and a lens, and weighs each finding again by the case's own grading method, with the evidence
 *  and the analysis held as they are and only the statements applied changed. A finding that rests on another takes it
 *  under the same lens. It reads the document alone and checks nothing of it: whether the document is what was
 *  published is `checkCaseFile`'s answer, which no lens changes. To set a finding against another bar, the caller puts
 *  `under` to `againstBar`. The same arguments give the same answer. Never throws. */
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:jkcfra — How regrade and rerun work
// canon:y1wem8 — An importing team applies its own lens to an imported case
export declare function reweigh(
  document: CaseDocument,
  lens: Lens,
): Outcome<Reweighing, LensDoesNotFit, { readonly misfits: readonly LensMisfit[] }>;

// ---- the format's specification ----

/** Takes a format and returns its open specification: a document in plain English and Markdown that states every path,
 *  field, digest and signed statement of a case file and every publication check, in enough detail that anyone can
 *  write a checker of their own. It is published with the format and versioned with it, and says what
 *  `slice/case-document` does under that version. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export declare function caseFileSpecification(format: CaseFormat): string;

// ---- the program a stranger runs ----

/** The keys of the words the program prints, a closed list: every code it can meet, and its own lines. What the format
 *  itself says of a case, that recreating it is not endorsing it among them, the program takes from `fixedWords`. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type CheckerWordKey =
  | `result.${FindingResult}`
  | `role.${FindingCheck["role"]}`
  | `bar.${AgainstBar["stands"]}`
  | `differs.${Difference["code"]}`
  | `check.${DocumentCheck}`
  | `manifest.${ManifestFaultCode}`
  | `signature.${SignatureFault}`
  | `signature.over.${SignedThing["signs"]}`
  | `signature.key.${SignatureCheck["published"]}`
  | `passage.${Extract<Difference, { code: "passage_differs" }>["why"]}`
  | `picture.${Extract<Difference, { code: "picture_differs" }>["why"]}`
  | `timestamp.${Extract<Difference, { code: "timestamp_differs" }>["why"]}`
  | `calculation.${Extract<Difference, { code: "calculation_differs" }>["why"]["on"]}`
  | `missing.${Missing["code"]}`
  | `not_checked_here.${Extract<Missing, { code: "not_checked_here" }>["why"]}`
  | `unconfirmed.${Unconfirmed["code"]}`
  | `not_recomputed.${Extract<Unconfirmed, { code: "calculation_not_recomputed" }>["why"]}`
  | `not_judged.${RecordCheck}`
  | `refused.${OpenRefused["code"] | LensMalformed | LensDoesNotFit}`
  | `misfit.${LensMisfit["no"]}`
  | `lens.${Lens["is"]}`
  | `lens.${LensDifference["change"]}`
  | `lens.${Reweighing["limit"]}`
  | `lens.not_weighed.${keyof ReweighedFinding["notWeighed"]}`
  | "part.extra"
  | `part.${ArchiveRefusal["code"]}`
  | `entry.${EntryUnreadable}`
  | `engine.${EvaluationRefusalCode}`
  | "supplied.unused"
  | "rests_on"
  | "docket"
  | "program.usage"
  | "program.file_not_read";

/** The program's words, a sentence or a phrase for each key, `{name}` in one filled from what the code stands with. The
 *  edge that builds the program binds them, so a code without words does not compile, and the program carries these
 *  words and no others. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type CheckerWords = Readonly<Record<CheckerWordKey, string>>;

/** What the program does outside itself: it opens a file its user named, `null` where it cannot be read, and prints
 *  text. It has no other reach, and none to a network. */
export type ProgramHost = {
  readonly open: (path: string) => Promise<Source | null>;
  readonly print: (text: string) => void;
};

/** How the program ended: 0, every finding recreated; 1, the check ran and some finding did not, or did in part; 2, it
 *  could not check, which says nothing about the case. A lens changes none of these. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type ProgramStatus = 0 | 1 | 2;

/** Takes the arguments a person typed, the host and the words, checks the case file they name, and prints what came of
 *  it:
 *
 *       <part> [<part> …] [--document <file> …] [--keys <file>] [--lens removed|<file>] [--json]
 *
 *  `--document` supplies a missing file, and may be given again; `--keys` names a file of the team's published keys,
 *  one a line as its public page gives them; `--lens` also weighs the case with bias removed, or under the reader's own
 *  lens as JSON. It prints each finding's result first, then what differs, what is missing and where to find it, what
 *  the file cannot show, the editions it rests on, and always that recreating is not endorsing, whether the keys were
 *  compared with the team's, and that the docket says whether the case still stands. Under a lens it always prints the
 *  limit. `--json` prints the answers themselves instead, as canonical JSON. A case's own text is printed with control
 *  characters shown and never sent to the terminal.
 *
 *  This is the whole of the program but its entry, which the edge builds: with it and the words bundled, it is one file
 *  that needs nothing installed beside its runtime. Never throws. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:renb8p — Recreating is not endorsing
export declare function runProgram(
  args: readonly string[],
  host: ProgramHost,
  words: CheckerWords,
): Promise<ProgramStatus>;
