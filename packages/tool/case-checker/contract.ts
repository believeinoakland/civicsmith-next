// The contract of `tool/case-checker`: the one checker of a published case. It opens a case file, recreates each
// finding from what the file carries and nothing else, says what is missing and what differs, and weighs the case again
// under another lens. Civicsmith runs it when a team imports a case, and a stranger runs the same code as a program on
// their own computer, with no trust in the team that published. Pure: no storage, no clock, no network; it reads what
// it is given, writes nothing and follows no address a case names. It answers codes; its program is given its words.

import type { EvaluationRefusalCode, MethodVersion } from "@civicsmith/found-calc";
import type {
  ArchiveRefusal,
  CorruptDetail,
  RowVerdict,
  Source,
  SourceUnreadableCode,
} from "@civicsmith/found-formats-container";
import type { ListForm, ListPart, OutcomeKind, OutcomeMethod } from "@civicsmith/found-rule-questions";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Branded, Id, Instant, Outcome, Refused, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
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
  CaseFormat,
  CaseFormatUnknown,
  CaseMalformed,
  CasePageDiffers,
  CaseTooLarge,
  ChecksVersion,
  FindingRole,
  JudgedRef,
  LensStatement,
} from "@civicsmith/slice-case-document";
import type { CitedEdition, WhyNoneStated } from "@civicsmith/slice-case-facts";
import type {
  CaseFileEntry,
  CheckFault,
  DocumentCheck,
  ExtractedTextMalformed,
  Manifest,
  ManifestFault,
  ManifestFaultCode,
  ManifestMalformed,
  PassageAddressDiffers,
  PassageNotFound,
  PassageTextNotCarried,
  RecordCheck,
  StatedCheck,
  StatedFault,
} from "@civicsmith/slice-case-judging";
import type {
  Opening,
  OpeningFault,
  OpeningFormatUnknown,
  OpeningMalformed,
  SealedWork,
  SealWeek,
} from "@civicsmith/slice-seal-format";
import { sameActs as sameActsImpl } from "./src/acts.ts";
import { checkCaseFile as checkCaseFileImpl } from "./src/check.ts";
import { readPublishedKeys as readPublishedKeysImpl } from "./src/keys.ts";
import { openCaseFile as openCaseFileImpl } from "./src/open.ts";
import { runProgram as runProgramImpl } from "./src/program.ts";
import { readLens as readLensImpl } from "./src/reader-lens.ts";
import { reweigh as reweighImpl } from "./src/reweigh.ts";
import { checkSeals as checkSealsImpl } from "./src/seals.ts";
import { caseFileSpecification as caseFileSpecificationImpl } from "./src/specification.ts";
import { CHECKER_VERSIONS as CHECKER_VERSIONSImpl } from "./src/versions.ts";

// ---- the versions it holds ----

/** The checker's own version, raised by every change that could change an answer once a first case is signed. Until
 *  then version 1 is open, as version 1 of the publication checks and of the case file's format is. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export type CheckerVersion = "civicsmith-checker/1";

/** The checker's own version, and every version it holds: of the case file's format, the grading method, the
 *  publication checks, the method of calculations, the method of outcomes and the form of a list. A case is checked under the versions it names, never under a
 *  later one, so a version once published stays here. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:pmnrez — An older case document is read in the form it was signed in
export type CheckerVersions = {
  readonly checker: CheckerVersion;
  readonly formats: readonly CaseFormat[];
  readonly gradings: readonly GradingVersion[];
  readonly checks: readonly ChecksVersion[];
  readonly calculations: readonly MethodVersion[];
  readonly outcomes: readonly OutcomeMethod[];
  readonly lists: readonly ListForm[];
};

/** The versions this checker holds. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKER_VERSIONS: CheckerVersions = CHECKER_VERSIONSImpl;

// ---- opening a case file ----

/** Why one file of an archive could not be read out of it. */
export type EntryUnreadable = Exclude<RowVerdict, "ok"> | CorruptDetail | SourceUnreadableCode;

/** The archive holds two entries of one name, so two tools could take two different files from it, and nothing of it is
 *  read. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export type PathRepeated = "path_repeated";

/** One archive given as a part, by its place among those given, from zero: read, with the entries in it the manifest
 *  does not list, which are named, never read and change no result, and the files that were found on opening not to be
 *  readable out of it; or not read at all, with why, and then as if it had not been given. While no manifest is read, no entry can be told to
 *  be beside it, and none is named. A file is read on opening only where opening needs it, so one found damaged later,
 *  by its checksum say, is not here: whoever reads it, `OpenCaseFile.file` or `Missing`, says which archive it is in. An
 *  entry's name is `null` where it is not valid text, and `raw` is its bytes in
 *  hexadecimal. */
export type PartGiven = { readonly given: number } & (
  | {
      readonly state: "read";
      readonly extra: readonly { readonly name: string | null; readonly raw: string }[];
      readonly unreadable: readonly { readonly path: string; readonly why: EntryUnreadable }[];
    }
  | { readonly state: "unreadable"; readonly why: ArchiveRefusal["code"] | PathRepeated }
);

/** A file supplied beside the parts that is not used, by its place among those supplied, from zero: its bytes are
 *  nothing the case names, or it could not be read, which says nothing of what it is. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type UnusedFile = { readonly given: number; readonly why: "matches_nothing" | SourceUnreadableCode };

/** No file of that path is listed in the manifest. */
export type FileNotListed = "file_not_listed";
/** The file is listed, and nothing given holds it. */
export type FileMissing = "file_missing";
/** What is given at that path is not the file the manifest lists, and nothing else given is. */
export type FileAltered = "file_altered";
/** The file is in a part given and could not be read out of it: it is damaged, or past what the archive reader reads,
 *  which is no fault of the case. */
export type FileUnreadable = "file_unreadable";

/** A case file opened: its manifest and that text's digest; its case document, with the digest of the bytes given,
 *  which are the manifest's or not; the archives given; the digest of each file supplied beside them that could be
 *  read, and those that are not used; `given`, a digest of what was given, taken over every archive's listing and every
 *  supplied file's digest in the order given, by which a paused check is known to go on over the same files; and a
 *  reader of any file by its path.
 *
 *  `file` yields a listed file's bytes once, in order, and `done` settles at their end. It takes a copy that is the
 *  file the manifest lists wherever one is given, and names by its archive every other copy given that is not. Where
 *  none is, it yields the first and refuses, with the digest of what it yielded; on any refusal whatever was yielded is
 *  not the file and must be dropped. A copy that could not be read is named by the archive it is in, from zero, or
 *  `null` for a supplied one. `done` settles too where `chunks` is closed before its end, or before its first bytes are
 *  asked for: the rest is read and not yielded. One exception: a photo's carried copy is verified by its picture, which only
 *  `checkCaseFile` judges, so a caller may keep the bytes of one that the check names in `photo_bytes_differ` with that
 *  digest, and in neither `picture_differs` nor `not_checked_here`. `done` never rejects. */
// canon:fdjans — A published rendering that is an image is verified by its pixels
export type OpenCaseFile = {
  readonly manifest: Manifest;
  readonly manifestSha256: Sha256Hex;
  readonly document: CaseDocument;
  readonly documentSha256: Sha256Hex;
  readonly parts: readonly PartGiven[];
  readonly supplied: readonly Sha256Hex[];
  readonly unused: readonly UnusedFile[];
  readonly given: Sha256Hex;
  readonly file: (path: string) => {
    readonly chunks: AsyncIterable<Uint8Array>;
    readonly done: Promise<
      | Outcome<
          { readonly sha256: Sha256Hex; readonly bytes: number; readonly otherCopies: readonly number[] },
          FileNotListed | FileMissing
        >
      | Refused<FileAltered, { readonly sha256: Sha256Hex }>
      | Refused<FileUnreadable, { readonly why: EntryUnreadable; readonly given: number | null }>
    >;
  };
};

/** None of the archives given holds a manifest that can be read out of it, so none is a part of a case file that can be
 *  read. */
export type NotACaseFile = "not_a_case_file";
/** The archives given hold different manifests: they are parts of more than one case file, or of more than one edition.
 */
export type SeveralCaseFiles = "several_case_files";
/** The case document is in no part given, or could not be read out of the one it is in, which `parts` then says;
 *  `wanted` is its digest, and `part` the part that holds it. */
export type DocumentMissing = "document_missing";
/** The case document names a version this checker does not hold, of the grading method, the publication checks, the
 *  method of calculations or the method of outcomes. It says nothing about the case, which a later checker reads; the detail is what it names. A
 *  format not held is `CaseFormatUnknown`. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type VersionNotHeld = "version_not_held";

/** Why a case file could not be opened: its code, what it is of where that may be either, and what each code needs
 *  beside it. `altered`, on every refusal of the case document, says that the text given is not the one the manifest
 *  lists: the refusal is then of the altered text and says nothing of the case's own, and another copy of the part may
 *  open. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type OpenRefused = { readonly ok: false; readonly parts: readonly PartGiven[] } & (
  | { readonly code: NotACaseFile | SeveralCaseFiles }
  | { readonly code: DocumentMissing; readonly wanted: Sha256Hex; readonly part: number }
  | { readonly code: ManifestMalformed; readonly at: string | null }
  | { readonly code: CaseFormatUnknown; readonly of: "manifest"; readonly names: string | null }
  | { readonly code: CaseTooLarge; readonly of: "manifest" }
  | {
      readonly code: CaseFormatUnknown | VersionNotHeld;
      readonly of: "document";
      readonly names: string | null;
      readonly altered: boolean;
    }
  | { readonly code: CaseTooLarge; readonly of: "document"; readonly altered: boolean }
  | {
      readonly code: CaseMalformed | CasePageDiffers;
      readonly of: "document";
      readonly at: string | null;
      readonly altered: boolean;
    }
);

/** Takes a case file's parts, in any order, and any files supplied beside them, and opens it, or refuses. A part is a
 *  ZIP archive that holds the manifest at `MANIFEST_PATH` and each of its files at that file's path. A part, or a file
 *  in one, that is left out or damaged does not keep the rest from opening, so long as one part holds the manifest and
 *  the case document is given.
 *
 *  A supplied file is known by its bytes alone, whatever it is called: it is any file the manifest lists, or the
 *  original of something the case names by its fingerprint. A manifest that lists no case document is malformed, at
 *  `files`. Each is read to its end here.
 *  Where several copies of a listed file are given, one that matches the manifest is taken, so a fresh copy mends a
 *  damaged part, and the others are named. Every byte is another's, taken as hostile: names, counts, sizes and nesting
 *  are bounded before they are read, by `CASE_LIMITS` and the archive reader's own, and nothing of it is ever used as a
 *  path or an address. A file past the archive reader's bounds is unreadable with that reason, never altered or
 *  missing. Never throws. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const openCaseFile: (
  parts: readonly Source[],
  supplied: readonly Source[],
) => Promise<{ readonly ok: true; readonly value: OpenCaseFile } | OpenRefused> = openCaseFileImpl;

// ---- what is given to the check ----

/** One of the publishing team's public signing keys as its public page lists it, and whether the team has since revoked
 *  it. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export type PublishedKey = { readonly key: SshPublicKey; readonly revoked: boolean };

/** The text is not a list of published keys; the detail is the first line, from one, that is not of the form, or `null`
 *  where it holds no key at all. */
export type PublishedKeysMalformed = "published_keys_malformed";

/** Takes the text of a team's published keys and returns them, or refuses it whole, so that a page saved by mistake or
 *  a damaged list never counts against a case. The form is one key a line, of either kind, bare or as a whole key line, with `revoked`
 *  and a space before one since revoked; an empty line, or one that opens with `#`, is passed over. Never throws. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export const readPublishedKeys: (
  text: string,
) => Outcome<readonly PublishedKey[], PublishedKeysMalformed, { readonly line: number | null }> = readPublishedKeysImpl;

/** The publishing team's keys as a reader took them from its public page, and whether they took them after the edition
 *  was published. The page lists every key that signed something published there, so a list taken since lacks no key of
 *  a sound case; an older one, or one whose age the reader cannot tell, may. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export type KeysTaken = { readonly keys: readonly PublishedKey[]; readonly afterPublication: boolean };

/** How the check is run. `publishedKeys` are the publishing team's, taken from its public page and never from the case
 *  file, or `null` where nobody looked. `heldBytes` is the largest file the caller lets it hold whole. Some must be: an
 *  extracted text, a calculation's input, a photo, a workbook, a timestamp's token and a signature; every other file is
 *  read as a stream. `resume` takes up a check that paused. `pause` is asked before each step, never inside
 *  one, and once it answers true the check stops there: a step reads one listed file, or the files one calculation is
 *  made again from, together. */
export type CheckOptions = {
  readonly publishedKeys: KeysTaken | null;
  readonly heldBytes: number;
  readonly resume: CheckProgress | null;
  readonly pause: () => boolean;
};

/** A paused check, as text its caller stores and gives back. It holds digests and codes, never a file's content. It is
 *  trusted as the caller's own: what it says was found is taken as found, so its caller keeps it where nobody else
 *  writes, and never takes it from the case file or whoever gave that. */
export type CheckProgress = Branded<string, "CheckProgress">;

/** The progress given is not of the form this checker writes, or belongs to another check: another case file, other
 *  parts or supplied files (`OpenCaseFile.given`), other published keys, another `heldBytes` or another version of the
 *  checker. Start the check again. */
export type ProgressOther = "progress_other";

// ---- what the check answers ----

/** What came of recreating a finding. It shows the case intact and consistent with itself, never true, and endorses
 *  nothing. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:renb8p — Recreating is not endorsing
export type FindingResult = "recreated" | "recreated_in_part" | "did_not_recreate";

/** What a signature in the case file is over: the case document; a finding of the chain, by its key, whether the case's
 *  own or one it rests on; a document or observation, by its fingerprint as the case states it; or a member's own words
 *  that one is what it is, by that fingerprint and the attestation's place. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export type SignedThing =
  | { readonly signs: "case_document" }
  | { readonly signs: "finding"; readonly finding: string }
  | { readonly signs: "material"; readonly material: Sha256Hex }
  | { readonly signs: "attestation"; readonly material: Sha256Hex; readonly attestation: number };

/** Why a signature does not hold. */
export type SignatureFault =
  /** It is not a signature that can be read. */
  | "malformed"
  /** It was made for another purpose than this one. */
  | "other_purpose"
  /** It is over a finding, or over a document or observation, and by another key than the case document's, while one
   *  owner signs all of these with one key. */
  // canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
  | "other_key"
  /** The key that made it is not among the manifest's. */
  | "key_not_in_file"
  /** It does not verify over what it is said to sign. */
  | "does_not_verify";

/** One signature the case calls for: what it is over; the key that made it, `null` where none can be read; how that key
 *  stands to the team's published keys; and whether it holds, fails, or was not checked, which is never said as
 *  holding. It is not checked where this computer cannot verify signatures, or where its file, or the finding's text it
 *  is over, is not held as the case lists it, which `differs` or `missing` names. With `not_asked`, a signature that
 *  holds shows only that whoever made the file held the key. A key since revoked faults nothing: the file cannot show
 *  whether it signed before or after. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type SignatureCheck = {
  readonly over: SignedThing;
  readonly key: SshPublicKey | null;
  readonly published: "published" | "revoked" | "not_published" | "not_asked";
} & (
  | { readonly state: "holds" }
  | { readonly state: "fails"; readonly fault: SignatureFault }
  | { readonly state: "not_checked"; readonly why: "signatures_not_available" | "file_not_held" }
);

/** Where a calculation, made again, parts from what the case states: an input, or the readings of an identifier space,
 *  by its name, is not of the form the format gives it; the engine refuses it; the key its result is kept under is
 *  another; its results are, with the first place they part, as a path in `CaseCalculation.results`, or as the sheet
 *  and cell, `Paid!B9`, that a workbook does not hold as stated; or a workbook's bound cells are not their source's,
 *  with the first cell. */
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export type CalculationParts =
  | { readonly on: "input"; readonly input: string }
  | { readonly on: "engine"; readonly refused: Exclude<EvaluationRefusalCode, "work_over_bound"> }
  | { readonly on: "result_key" }
  | { readonly on: "results"; readonly at: string }
  // canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
  | { readonly on: "binding"; readonly sheet: string; readonly range: string; readonly cell: string };

/** Why a timestamp does not hold: it cannot be read; it is for other bytes than the document's or, where the case says that
 *  it is over the container that travels with it, than that one's; it gives another time than the case states;
 *  or it is of an unnamed source's material and its own time falls on the first day that came in, or an earlier one,
 *  whatever day the case states for it, and so could tell the hour, which the case tells no one. That day is the
 *  earliest of the source's receipts, of the project's record of the material and, of an account, of its author's own
 *  word; where there is none, the earliest of the hops of custody whose maker is withheld; and where those state no day
 *  either, this is not judged here. A timestamp not faulted so may still tell an hour: one of a later day may be the
 *  first that was asked, answered late, or be of a later handing over, and its file does not say. What the case itself
 *  states that tells the hour is `hour_told`, a publication check. */
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
// canon:bas156 — Published case
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type TimestampFault = "malformed" | "other_bytes" | "other_time" | "tells_hour";

/** Something of the case that is not as it is said to be. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type Difference =
  /** A file given is not the one the manifest lists, and no other copy given is. Never said of a photo's carried copy,
   *  which its picture judges: `photo_bytes_differ` says its bytes are others. */
  | { readonly code: FileAltered; readonly path: string; readonly wanted: Sha256Hex }
  /** The manifest departs from the case it is for. */
  | { readonly code: "manifest_departs"; readonly fault: ManifestFault }
  /** A signature does not hold. One that the manifest does not list at all is a departure of the manifest. */
  | { readonly code: "signature_fails"; readonly over: SignedThing; readonly fault: SignatureFault }
  /** The key that signed the case document, a finding, or a document or observation is not among the team's published
   *  keys, taken after the edition was published, when a sound case's key would be. */
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  | { readonly code: "key_not_published"; readonly over: SignedThing; readonly key: SshPublicKey }
  /** The manifest lists a key by which no signature in the case file is made. Nothing signs the manifest, and the
   *  complete edition prints its keys as the case's, so such a key would be vouched for by nobody. Asked only where
   *  every signature's key could be read. */
  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  | { readonly code: "key_signs_nothing"; readonly key: SshPublicKey }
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
  /** What the case states of a rule, or a member's words in it, does not hold (`StatedCheck`). Never of `list_not_ours`,
   *  which is `rule_list_not_known`, since this checker may be the older. */
  // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
  | { readonly code: "stated_fails"; readonly fault: StatedFault }
  /** A photo's carried copy is a picture other than the one the case states, or is no picture that can be read. */
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  | { readonly code: "picture_differs"; readonly material: Sha256Hex; readonly why: "other_pixels" | "not_a_picture" }
  /** A timestamp does not hold, and why. */
  // canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | {
      readonly code: "timestamp_differs";
      readonly material: Sha256Hex;
      readonly attestation: number;
      readonly why: TimestampFault;
    }
  /** A calculation does not recompute as the case states it. The case may state (`CaseCalculation.recomputed`) that it
   *  `differs`, which covers its results, the engine's refusal of it, or a binding that is itself stated not to agree;
   *  or is `unbound`, which covers an input the recipe names and the case lists no source for, and nothing else. Those
   *  are `calculation_differs_as_stated`, disclosed in words or not, and a publication check,
   *  `calculation_not_borne_out`, counts them against the findings on them. Everything else is here, and so is
   *  `stated_otherwise`: a recipe the case states as differing or unbound that recomputes the same, and a workbook whose
   *  bindings, or a binding, are stated not to agree when they do. */
  // canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
  // canon:v9cwcd — A calculation that differs or is tied to no source isn't published, disclosed or not
  | {
      readonly code: "calculation_differs";
      readonly calculation: Id<"CALC">;
      readonly why: CalculationParts | { readonly on: "stated_otherwise" };
    }
  /** What the case calls the act of this determination, by its place, is not what its details make (`actCalled` of
   *  `slice/case-facts`), or the office is told by two names: a reader would then be told of one act, and a copy that
   *  goes by the details, of another. */
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  | { readonly code: "act_words_differ"; readonly determination: number }
  /** The complete edition carried is not the page the signed case document gives. */
  // canon:hps4gm — No case file is "import-only": it always carries the complete edition
  | { readonly code: "complete_edition_differs" };

/** Something needed to confirm a finding that was not given, or that could not be confirmed here. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type Missing =
  /** A file the manifest lists is in nothing given. */
  | {
      readonly code: FileMissing;
      readonly path: string;
      readonly entry: CaseFileEntry;
      readonly wanted: Sha256Hex;
      readonly part: number;
    }
  /** A file the manifest lists is in an archive given and could not be read out of it, and why. `given` is that archive's
   *  place among those given, from zero, or `null` where a supplied copy could not be read again. */
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  | {
      readonly code: FileUnreadable;
      readonly path: string;
      readonly entry: CaseFileEntry;
      readonly wanted: Sha256Hex;
      readonly part: number;
      readonly given: number | null;
      readonly why: EntryUnreadable;
    }
  /** The case names a document or observation by its fingerprint, or states only the passages relied on of a standard
   *  whose text is not free, and does not include it. Its original, supplied, fills
   *  this; the origin and the archived copy are where the case says to find it. */
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | {
      readonly code: "not_included";
      readonly wanted: Sha256Hex;
      readonly origin: string | null;
      readonly archivedCopy: string | null;
    }
  /** A file could not be checked here, which is no fault of the case: it is larger than the caller lets the checker
   *  hold, a picture is of a kind or size it does not decode, or so many passages are cited at so many places of so long
   *  a text that not all of them were looked for. */
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  | {
      readonly code: "not_checked_here";
      readonly path: string;
      readonly why: "file_too_large" | "picture_not_decoded" | "passages_too_many";
    }
  /** This computer cannot verify signatures, so this one was not checked. */
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  | { readonly code: "signature_not_checked"; readonly over: SignedThing }
  /** The key that signed the case document, a finding, or a document or observation is not among the published keys
   *  given, which may be older than the edition, so the signature is not shown to be the team's. Keys taken since say
   *  that it differs. */
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  | { readonly code: "key_not_published"; readonly over: SignedThing; readonly key: SshPublicKey }
  /** The list by which a rule was worked out is none that this checker knows: it was changed by somebody, or shipped after
   *  this checker was made. Until a newer checker knows it, nobody should take the outcome for Civicsmith's. */
  // canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
  | { readonly code: "rule_list_not_known"; readonly at: JudgedRef; readonly list: string; readonly version: number }
  /** A rule could not be worked out here: its list or its place's profile is in a form this checker doesn't read. */
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  | { readonly code: "rule_not_worked_out"; readonly at: JudgedRef; readonly why: "list_not_read" | "place_not_read" }
  /** By the calendar that this checker ships the rule reads otherwise than by the one in the case file: that one was
   *  changed by somebody, or a release has corrected it since, or before, where this checker is the older; or this checker ships none of that place. */
  // canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
  | { readonly code: "rule_calendar_differs"; readonly at: JudgedRef; readonly place: string };

/** Something this check does not show. It lowers no finding's result, and is said at the finding, so that a result
 *  never claims more than was checked. */
// canon:renb8p — Recreating is not endorsing
export type Unconfirmed =
  /** A passage is of something that travels as a copy whose text the case does not carry, or as its fingerprint, so there
   *  is no text to find it in. Its
   *  address was judged; its words were not. Of a register's row its words are held to its extract instead. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | {
      readonly code: PassageTextNotCarried;
      readonly finding: string;
      readonly leg: number;
      readonly passage: number;
    }
  /** The passages of a document were found in the extracted text the publisher carried. That this text is what the
   *  document itself says was not compared: whoever opens the original, or the covered copy, whichever the case carries,
   *  can read it there. That a covered copy is of the original its fingerprint is sealed for, only the publisher can
   *  show. */
  | { readonly code: "text_not_compared"; readonly material: Sha256Hex }
  /** A document travels as extracts of a public register's rows. What the case quotes of it was held to each extract's
   *  cells; that the register's file has that row was not checked, since the file is not in the case. `file` is its
   *  digest, by which whoever gets it from its source knows it, `null` where the case doesn't state it, and `line` the line
   *  the row stood on. */
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  | {
      readonly code: "register_file_not_compared";
      readonly material: Sha256Hex;
      readonly file: Sha256Hex | null;
      readonly line: number;
    }
  /** What a leg states of a standard, an occurrence or a connection, a standard's quoted words included, was not
   *  compared with the documents it is said to be held in. */
  | { readonly code: "stated_not_compared"; readonly finding: string; readonly leg: number }
  /** What an input of a calculation holds was not compared with the documents it is said to be read from. */
  | { readonly code: "input_not_compared"; readonly calculation: Id<"CALC">; readonly input: string }
  /** A document is said to have been taken from a container, which was not opened to see. */
  | { readonly code: "container_not_opened"; readonly material: Sha256Hex; readonly container: Sha256Hex }
  /** The carried copy of a photo whose pixels are stated is not, byte for byte, the file the case lists, so it was written again since, and may hold
   *  camera details or other data the case's own copy did not. Its picture is judged apart, by its pixels. `wanted` is
   *  the digest the case lists and `given` that of the copy given. */
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | {
      readonly code: "photo_bytes_differ";
      readonly material: Sha256Hex;
      readonly wanted: Sha256Hex;
      readonly given: Sha256Hex;
    }
  /** Nothing outside the case file was shown to hold the key a signature is by: no published keys were given, or it is
   *  a member's own signed words, by a key that is not among the owners' the team's page lists. */
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  | { readonly code: "key_not_compared"; readonly over: SignedThing }
  /** A signature is by a key the team has since revoked, and the file cannot show whether it signed before or after. */
  | { readonly code: "key_revoked"; readonly over: SignedThing }
  /** A leg takes its strength from another published edition, of which nothing was checked: `CaseCheck.restsOn` says
   *  which. */
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  | { readonly code: "edition_not_checked"; readonly finding: string; readonly leg: number }
  /** A determination rests on a finding of another published edition, of which nothing was checked: `CaseCheck.restsOn`
   *  says which. No finding rests on a determination, so it is said of the case as a whole. */
  // canon:zx7qjw — A determination rests on published, held or accepted findings
  | { readonly code: "determined_edition_not_checked"; readonly determination: number; readonly on: number }
  /** A calculation was not recomputed: one of its inputs may not travel; its engine is a workbook, whose formulas are not
   *  run here, though its bindings are compared all the same; or its recipe would read and make more cells than this
   *  checker does for one, which says nothing against it. */
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  | {
      readonly code: "calculation_not_recomputed";
      readonly calculation: Id<"CALC">;
      readonly why: "input_not_carried" | "workbook" | "work_over_bound";
    }
  /** A binding of a workbook was not compared, since the table or figure it is tied to may not travel, or the
   *  workbook's cells could not be read here, or are more than are compared for one workbook. */
  // canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
  | {
      readonly code: "binding_not_compared";
      readonly calculation: Id<"CALC">;
      readonly sheet: string;
      readonly range: string;
    }
  /** A calculation does not recompute, as the case itself states, and where. */
  // canon:v9cwcd — A calculation that differs or is tied to no source isn't published, disclosed or not
  | {
      readonly code: "calculation_differs_as_stated";
      readonly calculation: Id<"CALC">;
      readonly why: Extract<CalculationParts, { on: "engine" | "results" | "binding" }>;
    }
  /** A timestamp is over the bytes and gives the time stated; that its authority signed it was not checked, and
   *  `openssl ts -verify` checks it. */
  // canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
  | {
      readonly code: "timestamp_authority_not_checked";
      readonly material: Sha256Hex;
      readonly attestation: number;
    }
  /** The case says that the team holds an earlier timestamp of an unnamed source's material, and leaves it out because it
   *  would tell the hour that came in. It is the team's word: nothing in the file shows it, and nor does anything show
   *  that a timestamp the case carries was asked for after that day and not at the material's arrival late in it. */
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | { readonly code: "earlier_timestamp_left_out"; readonly material: Sha256Hex }
  /** A public archive is said to hold a copy, at an address the checker does not visit. */
  | { readonly code: "archive_not_visited"; readonly material: Sha256Hex; readonly attestation: number }
  /** The words that a rule gives of a document were not looked for, the case carrying no text of it; or not all of it was
   *  searched for what else it says, a part being covered or the text too long. */
  | {
      readonly code: "answer_text_not_searched";
      readonly material: Sha256Hex;
      readonly why: "not_carried" | "in_part";
    };

/** A leg, or a determination, that rests on another published edition: which leg and what it rests on, or which
 *  determination and which of the things it `rests` on, each by its place from zero; and what the case states of that
 *  edition. The checker stops there and says nothing of it. Whoever wants to confirm it checks that edition's own
 *  case file, whose `manifest` digest and finding's strength must be these. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
// canon:zx7qjw — A determination rests on published, held or accepted findings
export type RestsOnEdition = { readonly edition: CitedEdition } & (
  | {
      readonly finding: string;
      readonly leg: number;
      readonly target: Extract<LegTarget, { kind: "published_case" | "imported_finding" }>;
    }
  | { readonly determination: number; readonly on: number }
);

/** What came of one finding. Its role, or `beneath` for one the case only rests on; its strength as recomputed here;
 *  how a relied-on finding stands to the case's bar, and `null` for any other, which is not asked; what differs and
 *  what is missing of its own; what this check does not show of it; and each finding one of its legs rests on that is
 *  not recreated, or of which, or of what lies beneath which, something is not shown. That finding's own entry says
 *  what, and what it rests on in turn.
 *
 *  Its own are the faults that name it or one of its legs, and those of the documents, observations and calculations
 *  its own legs rest on. The case's are the rest: whatever belongs to no finding, or to one that has no entry here,
 *  such as a finding of the case its chain does not hold, and every departure of the manifest. What is not shown of the
 *  case as a whole, its signature's key above all, is said at every finding. What differs, is missing or isn't shown of
 *  a rule stands at every finding of this case that its determination rests on, since they carry what is stated; where
 *  it rests on none, it is the case's. A member's words that accuse stand at the finding whose text they are, and else
 *  are the case's.
 *
 *  It did not recreate where anything of its own or the case's differs, or a finding beneath it did not. Failing that,
 *  it recreated in part where anything of its own or the case's is missing, or a finding beneath it recreated in part.
 *  Otherwise it recreated. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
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
  readonly beneath: readonly {
    readonly finding: string;
    readonly result: FindingResult;
    readonly unconfirmed: boolean;
  }[];
};

/** What came of one calculation, by itself: what differs, what is missing and what is not shown of it and its inputs,
 *  which the findings that rest on it list too. It did not recreate where anything of it or of the case as a whole
 *  differs, or it differs as the case states. Failing that, it recreated in part where anything of it or the case's is
 *  missing, or it or a binding of it was not recomputed or compared. Otherwise it recreated. So it may stand lower than
 *  a finding on it, which a difference the case itself states does not lower. */
// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export type CalculationCheck = {
  readonly calculation: Id<"CALC">;
  readonly result: FindingResult;
  readonly differs: readonly Difference[];
  readonly missing: readonly Missing[];
  readonly unconfirmed: readonly Unconfirmed[];
};

/** What no answer about a rule shows, whatever agrees, always every one: these are the team's word.
 *  - `rule_stood`: that the office belonged that day to the body whose records the list asks for; whether the rule was in force, bound the office or was overridden, the office's level, and the days for
 *    which the team corrects the calendar;
 *  - `about_the_act`: that each document laid is about this act and of the kind said, and each left out as such about
 *    another, of another kind, or saying nothing;
 *  - `days_as_read`: that a day found in the words shown is the one meant, of the act, of the document or of the thing
 *    done; that a document held for a day of a record is that day's; that a list of a record's days has no more, where
 *    the case carries no text of it; and that a sum of money said to be another one than what was asked is that;
 *  - `read_through`: how far each document was read, and that a member checked words that a machine read;
 *  - `had_as_said`: that a copy was had from the body itself, or was handed to the team by it, and that an unnamed source's document is genuine by what is
 *    said to show it, where either is said;
 *  - `nothing_else_held`: that the team holds nothing else by which a question would read otherwise. It never says that
 *    the team holds nothing else: what the copy itself found to say nothing isn't told (`LeftOutTold`). */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export type RuleLimits = readonly [
  "rule_stood",
  "about_the_act",
  "days_as_read",
  "read_through",
  "had_as_said",
  "nothing_else_held",
];
/** How a list stands to those this checker ships: the newest; corrected since, by which version, what each correction says,
 *  and whether one may touch this outcome, which is no only where each thing changed is a question or an exception of the
 *  case's version that the outcome doesn't rest on; or not known. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
export type ListStands =
  | { readonly is: "current" | "not_known" }
  | {
      readonly is: "corrected";
      readonly by: number;
      readonly corrections: readonly {
        readonly version: number;
        readonly why: string;
        readonly changed: readonly string[];
      }[];
      readonly touches: boolean;
    };
/** What came of one rule: that the case states no outcome of it, and why as the case has it, with nothing more, though a
 *  list may be known here; or what it reads as worked out here, `null` where it couldn't be, and on which `part` of the
 *  rule, `null` for all of it and where it couldn't be, whether that and the
 *  sentences are what the case states, how its list stands, and the limits. A corrected list lowers no result. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type RuleCheck = { readonly at: JudgedRef } & (
  | { readonly none: WhyNoneStated }
  | {
      readonly reads: OutcomeKind | null;
      readonly part: ListPart | null;
      readonly agrees: boolean | null;
      readonly list: ListStands;
      readonly limits: RuleLimits;
    }
);

/** What came of checking a case file: by which checker; which case, edition and signed text, and the manifest's digest;
 *  every signature; what differs and what is missing of the case as a whole, which count against every finding; each
 *  finding of the chain, each calculation and each rule set beside an act, in the document's order; every copy given of a listed file that is not
 *  that file, by its path and archive, where a good one was given and used, which lowers no result; the other editions
 *  it or a determination it states rests on; and the publication checks that need the team's record, which nobody can
 *  run from the file.
 *
 *  `document` is the digest of the text given. Where that is not the manifest's, every strength, result and signature
 *  here is of the altered text given, not of the one listed, and `differs` says so.
 *
 *  It is plain data, and holds nothing the case file does not. It gives no verdict on the case and no strength for it.
 *  It cannot say that this is the latest edition, or that the case has not been withdrawn: the team's docket says. A
 *  document may have been destroyed alone, with the edition kept: a case file got from the team after that lacks its
 *  file, which is then missing (`file_missing`), and the docket says so. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:5ph26k — A case has no strength of its own
// canon:renb8p — Recreating is not endorsing
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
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
  readonly calculations: readonly CalculationCheck[];
  readonly rules: readonly RuleCheck[];
  readonly otherCopies: readonly { readonly path: string; readonly given: number }[];
  readonly restsOn: readonly RestsOnEdition[];
  readonly notJudged: readonly RecordCheck[];
};

/** Two determinations of two cases that judge one act, each by its place in its own case. */
export type SameAct = { readonly first: number; readonly second: number };
/** Takes two case documents, and returns each act of the first that is an act of the second, as far as the details they
 *  give settle it (`isSameAct` of `found/rule-questions`): by published numbers, and never by a name or a likeness. An act
 *  that a case calls otherwise than its details make (`act_words_differ`) is taken for none. One
 *  that isn't here isn't said to be another act. It checks neither case otherwise. Never throws. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export const sameActs: (
  first: Pick<CaseDocument, "determinations">,
  second: Pick<CaseDocument, "determinations">,
) => readonly SameAct[] = sameActsImpl;

/** A check that ended, with its answer, or one that paused, with where it stands. */
export type CheckState =
  | { readonly state: "checked"; readonly check: CaseCheck }
  | { readonly state: "paused"; readonly progress: CheckProgress };

/** Takes an open case file and how to run, and recreates each finding from what the file carries:
 *
 *  1. every listed file's bytes against its digest, and the manifest against the case document;
 *  2. the case document's signature, over `caseRatifyStatement` of the case, the edition and the digest of the text
 *     given; each finding's, over `ratifyStatement` of its question's id and its text's digest; each document's and
 *     observation's, over `ratifyStatement` of its id and its fingerprint as the case states it; and each member's signed
 *     words for a document, over `captureAccountStatement` of that fingerprint and those words; all in the ratification namespace, by a key the
 *     manifest lists, all but a member's words by one key, and no key listed that signs nothing;
 *  3. each cited passage found, word for word, where it is said to be in the extracted text carried, and its address
 *     made again; and each passage laid before a rule's question, with every other place of the text that the question
 *     or a term finds;
 *  4. each photo's copy by its pixels: where they are the ones stated, the file's own bytes only inform, and a copy
 *     whose bytes alone are other than listed is not a difference; one whose pixels aren't stated, by its bytes;
 *  5. each timestamp against the bytes and the time it is said to give;
 *  6. each recipe over its carried inputs, with the key its result is kept under, and each binding of a workbook, cell
 *     for cell, with its source, and the cells its results are read from with the values stated;
 *  7. each grade by the method the case names, the bar, and every publication check that needs no record;
 *  8. the complete edition, made again from the signed document, the manifest's keys and the display name the manifest
 *     states, and compared;
 *  9. each rule worked out again by the list and the calendar carried, with Civicsmith's sentences made anew, and by
 *     this checker's own calendar; and the words that members wrote.
 *
 *  A file that is missing is said to be, never judged as if it differed, and nothing is judged from an altered one,
 *  with two exceptions: a photo's copy, by step 4, and the case document, which is named as altered, so that no finding
 *  recreates, and is still judged by every step, as the text given. The same `given`, keys and `heldBytes` give the
 *  same answer from the same version of the checker, once that version is no longer open, however often the check
 *  paused. Never throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
// canon:fdjans — A published rendering that is an image is verified by its pixels
// canon:wft8ra — Verification is mechanical
export const checkCaseFile: (file: OpenCaseFile, options: CheckOptions) => Promise<Outcome<CheckState, ProgressOther>> =
  checkCaseFileImpl;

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
export const readLens: (value: unknown) => Outcome<Lens, LensMalformed, { readonly at: string }> = readLensImpl;

/** The lens names a statement, a finding or a leg that is not there: one it says the case prints and the case does not,
 *  one it applies and neither keeps nor holds as its own, or a place the case does not have. The detail lists each.
 *  Nothing is weighed, since a statement passed over would read as one that made no difference. */
export type LensDoesNotFit = "lens_does_not_fit";

/** Something a lens names that is not there. */
export type LensMisfit =
  | { readonly no: "statement"; readonly statement: StatementRef }
  | { readonly no: "leg"; readonly finding: string; readonly leg: number }
  | { readonly no: "finding"; readonly finding: string };

/** One application that the lens changes and that bears on a finding: the statement; whether the case's application was
 *  reversed or the reader's made; what it does; and the way from the finding down to the leg it is on, each step a
 *  finding and its leg, the first of them this finding's own and the last the leg itself. An application is listed once
 *  for a finding: where several ways reach its leg, the way is the shortest, the first by its legs' places among
 *  equals, and `otherWays` is true. A leg deeper than a reading goes (`DEPTH_BOUND`) bears on nothing. It shows where a
 *  statement bears; `LensMade` says which made the difference. */
// canon:jkcfra — How regrade and rerun work
export type LensDifference = {
  readonly by: StatementRef;
  readonly change: "reversed" | "applied";
  readonly effect: AppliedStatement["effect"];
  readonly path: readonly { readonly finding: string; readonly leg: number }[];
  readonly otherWays: boolean;
};

/** Which statements made the difference on one axis where a finding's answer is not the published one. A statement is
 *  changed with every one of its applications at once. `alone` holds each that made it by itself: changing it, all else
 *  as published, moves the published answer, or leaving it as published, all else under the lens, moves the lens's.
 *  Where none did, `together` holds a set that made it only jointly: changing them, all else as published, moves the
 *  published answer, and changing them without any one of them does not. Where several sets would do, it is the one
 *  left by dropping statements, the last in order first, for as long as one can be dropped. One of the two holds a
 *  statement, and the other is then empty; or both are, and `untold` is true: so many statements bear on so large a
 *  chain that trying them all was given up. The strengths, and the changes listed, stand all the same. */
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
export type LensMade = {
  readonly axis: Axis;
  readonly alone: readonly StatementRef[];
  readonly together: readonly StatementRef[];
  readonly untold: boolean;
};

/** What a finding is worth under each lens: its strength as published and under the lens, both worked out here from the
 *  facts the case states; how it stands to the case's own bar under each, whatever its role, though only a relied-on
 *  finding is held to it; for each axis the lens moved, the statements that made the difference, and none for an axis
 *  it did not; every change that bears on it; and what could not be weighed again: the legs, its own or beneath it as
 *  deep as a reading goes, whose strength another edition froze, and the case's statements applied to its claim or one
 *  beneath it, which changed what was written and not what it weighs. */
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:jkcfra — How regrade and rerun work
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type ReweighedFinding = {
  readonly finding: string;
  readonly role: FindingRole | "beneath";
  readonly published: FrozenStrength;
  readonly under: FrozenStrength;
  readonly bar: { readonly published: AgainstBar; readonly under: AgainstBar };
  readonly made: readonly LensMade[];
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
 *  `under` to `againstBar`. What finding the statements that made the difference may cost is bounded (`LensMade`). The
 *  same arguments give the same answer. Never throws. */
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:jkcfra — How regrade and rerun work
// canon:y1wem8 — An importing team applies its own lens to an imported case
export const reweigh: (
  document: CaseDocument,
  lens: Lens,
) => Outcome<Reweighing, LensDoesNotFit, { readonly misfits: readonly LensMisfit[] }> = reweighImpl;

// ---- opened seals ----

/** The opening is of another team, case, edition or project than the case document given beside it. */
export type OpeningOtherCase = "opening_other_case";
/** The signed case does not name the line's record; the detail numbers the line from zero. What a case names is what
 *  `slice/case-judging`'s `recordsNamed` gives, by which `slice/publication` answers and a week is opened, but for the
 *  project's own id, since no line of a seal names the project. */
export type RecordNotInCase = "record_not_in_case";

/** What no answer about an opening shows, whatever agrees, always every one of them:
 *  - `authority_not_checked`: that the authority signed the token, which `openssl ts -verify` checks. Anyone can make a
 *    token that states any instant, so until then nothing says when the list was made;
 *  - `case_and_edition_not_sealed`: that the week was opened for this case and edition. They are in no digest, so an
 *    opening of another case of the project's agrees once they are retyped; only the team's own published record says;
 *  - `work_is_the_teams_word`: that the work was done, or in that week;
 *  - `other_lists_not_shown`: that this was the week's only list;
 *  - `maker_not_shown`: who made the list, which names a team and is signed by nobody;
 *  - `cited_is_not_worked_on`: that a member worked on what a `cited` line names;
 *  - `openings_not_compared`: that two openings of one week, given together or not, come from one list, or that every
 *    part was given. Each is judged alone. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
export type SealLimits = readonly [
  "authority_not_checked",
  "case_and_edition_not_sealed",
  "work_is_the_teams_word",
  "other_lists_not_shown",
  "maker_not_shown",
  "cited_is_not_worked_on",
  "openings_not_compared",
];

/** What came of checking one opened week beside a case, by its place among those given, from zero: the week, which of
 *  its openings this is, each line it opens in its order, with whether the project worked on the record or only cited
 *  it, and the instant its timestamp states; and everything in it that does not agree, with itself or with the case.
 *  None says that the token is over a list naming this team, this week and these lines, and that the lines name what
 *  the case does. With one, the opening does not show even that. The limits, which no answer can leave out, are what is
 *  not shown either way. An opening is no part of a case file: nothing in it counts for or against a finding. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export type SealCheck = {
  readonly given: number;
  readonly week: SealWeek;
  readonly part: number;
  readonly parts: number;
  readonly lines: readonly Pick<SealedWork, "record" | "as">[];
  readonly states: Instant;
  readonly differs: readonly (
    | OpeningFault
    | { readonly fault: OpeningOtherCase }
    | { readonly fault: RecordNotInCase; readonly line: number }
  )[];
  readonly limits: SealLimits;
};

/** Takes a case document and openings `readOpening` returned, and checks each beside the case. Whether the document is
 *  what was published is `checkCaseFile`'s answer. Never throws. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export const checkSeals: (document: CaseDocument, openings: readonly Opening[]) => readonly SealCheck[] =
  checkSealsImpl;

// ---- the format's specification ----

/** Takes a format and returns its open specification: a document in plain English and Markdown that states every path,
 *  field, digest and signed statement of a case file and every publication check, in enough detail that anyone can
 *  write a checker of their own. It is published with the format and versioned with it, and says what
 *  `slice/case-document` and `slice/case-judging` do under that version. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export const caseFileSpecification: (format: CaseFormat) => string = caseFileSpecificationImpl;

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
  | `signature.state.${SignatureCheck["state"]}`
  | `signature.not_checked.${Extract<SignatureCheck, { state: "not_checked" }>["why"]}`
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
  | `refused.${OpenRefused["code"] | PublishedKeysMalformed | LensMalformed | LensDoesNotFit}`
  | `refused.${OpeningFormatUnknown | OpeningMalformed}`
  | "refused.document_altered"
  | `refused.of.${Extract<OpenRefused, { of: string }>["of"]}`
  | `misfit.${LensMisfit["no"]}`
  | `lens.${Lens["is"]}`
  | `lens.${LensDifference["change"]}`
  | `lens.statement.${StatementRef["of"]}`
  | `lens.made.${Exclude<keyof LensMade, "axis">}`
  | "lens.other_ways"
  | `lens.${Reweighing["limit"]}`
  | `lens.not_weighed.${keyof ReweighedFinding["notWeighed"]}`
  | "part.extra"
  | "part.other_copy"
  | `part.${ArchiveRefusal["code"] | PathRepeated}`
  | `entry.${EntryUnreadable}`
  | `engine.${EvaluationRefusalCode}`
  | `supplied.${UnusedFile["why"]}`
  | `stated.${StatedCheck}`
  | `stated.undone.${"determination_overstated" | "answer_words_differ"}`
  | "stated.piece.rule_words_differ"
  | "check.said.sentence_fact_not_cited"
  | `rule.reads.${OutcomeKind}`
  | "rule.none"
  | "rule.case_states"
  | "rule.agrees"
  | "rule.differs"
  | "rule.not_worked_out"
  | `rule.list.${ListStands["is"]}`
  | "rule.list.correction"
  | "rule.list.touches"
  | `rule.limit.${RuleLimits[number]}`
  | `rule_not_worked_out.${Extract<Missing, { code: "rule_not_worked_out" }>["why"]}`
  | `answer_text_not_searched.${Extract<Unconfirmed, { code: "answer_text_not_searched" }>["why"]}`
  | "acts.same"
  | "acts.none_same"
  | "seal.holds"
  | `seal.${SealCheck["differs"][number]["fault"]}`
  | `seal.line.${SealedWork["as"]}`
  | `seal.limit.${SealLimits[number]}`
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  | "keys.not_given"
  | "keys.may_be_older"
  | "keys.compared"
  | "rests_on"
  | "rests_on.determined"
  | "docket"
  | "program.usage"
  | "program.file_not_read"
  | "program.case_not_read";

/** The program's words, a sentence or a phrase for each key, `{name}` in one filled from what the code stands with: a
 *  field of it by its name, a place counted from one and nothing as a dash; `{why}`, the words of the code it gives as
 *  its reason; `{over}`, those of what is signed; and `{file}`, the file as the person named it. The
 *  edge that builds the program binds them, so a code without words does not compile, and the program carries these
 *  words and no others. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type CheckerWords = Readonly<Record<CheckerWordKey, string>>;

/** What the program does outside itself: it opens a file its user named, `null` where it cannot be read, and prints
 *  text, a line at a time with its line break. It has no other reach, and none to a network. */
export type ProgramHost = {
  readonly open: (path: string) => Promise<Source | null>;
  readonly print: (text: string) => void;
};

/** How the program ended. 0: the check ran, and the case has at least one finding, every one recreated, with nothing of
 *  the case as a whole differing or missing, and nothing in an opened seal given beside it that does not agree, which `SealLimits` bounds. 1: the
 *  check ran and that is not so; or the case document is the one the manifest lists, and the page a person reads in it
 *  is not what its facts say, which is the case's own fault. 2: it could not check, and that says nothing about the
 *  case. What a lens shows changes none of these. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type ProgramStatus = 0 | 1 | 2;

/** Takes the arguments a person typed, the host and the words, checks the case file they name, and prints what came of
 *  it:
 *
 *       <part> [<part> …] [--document <file> …] [--keys <file> [--keys-after]]
 *         [--lens removed|<file>] [--seal <file> …] [--other <case document> …] [--json]
 *
 *  `--document` supplies a missing file, and may be given again; `--keys` names a file of the team's published keys, in
 *  the form `readPublishedKeys` reads, and `--keys-after` says that they were taken after the edition was published
 *  (`KeysTaken`); `--lens` also weighs the case with bias removed, or under the reader's own lens as JSON; `--seal`
 *  names an opened seal to check beside the case, and may be given again; `--other` names the case document of another
 *  case, by which it tells which acts of the two are one (`sameActs`), and may be given again. That one isn't checked,
 *  and nothing of it changes how the program ends. Where a file it is named cannot be read, or
 *  the keys, another case, a seal or the lens are refused, a lens that does not fit the case included, it says which and why and ends
 *  with 2, having checked nothing.
 *
 *  It prints each finding's result first, then each calculation's, then what came of each rule: Civicsmith's sentences as
 *  the case has them, or, where they didn't come out the same here, the list or the calendar isn't one this program
 *  knows, the same as the case's and not as Civicsmith's; whether they came out the same; how the list stands; and after
 *  the last rule every one of `RuleLimits` once. Of a rule with no outcome it prints the format's words for that and
 *  nothing else. Then what differs, what is missing and where to find
 *  it, what the check does not show, whether each signature holds and how its key stands to the team's, the editions it
 *  rests on, and always that recreating is not endorsing, whether the keys were compared with the team's, and that the
 *  docket says whether the case still stands or was withdrawn. Under a lens it always prints the limit. For each seal it
 *  prints that it agrees or what does not, then each line it opens, and after the last seal, always, every one of
 *  `SealLimits`; and for each other case, each act that is one of its acts too, or that nothing settles that any is. `--json` prints the answers themselves instead, as canonical JSON on one line: `check`, `parts`,
 *  `unused`, `reweighing`, `seals` and `others`, or `refused`. A case's own text is printed with every character that is not seen
 *  shown by its number and never sent to the terminal, in JSON by its escape.
 *
 *  This is the whole of the program but its entry, which the edge builds: with it and the words bundled, it is one file
 *  that needs nothing installed beside its runtime. Never throws. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:renb8p — Recreating is not endorsing
export const runProgram: (args: readonly string[], host: ProgramHost, words: CheckerWords) => Promise<ProgramStatus> =
  runProgramImpl;
