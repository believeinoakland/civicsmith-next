// The tables. No statement applies a call's sight, so every read does. Each names the document its rows go with in a
// purge. What a key holds stays in a tombstone, so none holds words, a name, an address or a digest; and a row about
// one document holds another's id and never its digest, but for what an archive holds yet of what was removed.
import type { FormatKey, UnreadFormat } from "@civicsmith/found-formats";
import type { LinkRecord } from "@civicsmith/found-html-capture";
import type {
  ArchiveSaveChoice,
  BrowserDown,
  BrowserFull,
  HandOver,
  Observed,
  OrderCode,
  Rendered,
  RenderLoad,
  SourcePlace,
  Through,
  Validators,
  Visit,
} from "@civicsmith/intake-fetch";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { Id, Sha256Hex, Sha256Snapshot } from "@civicsmith/kernel-grammar";
import type { RunId } from "@civicsmith/kernel-ops";
import type { DirectingAct, EvidenceClass, Fetch, RemovalNumber } from "@civicsmith/kernel-provenance";
import type { Actor, ExpungeGround, FileUpload, TableDeclaration } from "@civicsmith/kernel-store";
import type { LookedBy, LookGiven, UnderAct } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import type { FileKind, Packed } from "./kinds.ts";
import {
  digests,
  flags,
  type Guarded,
  instants,
  json,
  type NewRow,
  numbered,
  orNone,
  primary,
  type RowOf,
  table,
  unique,
  whole,
  words,
} from "./rows.ts";

const documents = () => words<C.InformationId>();
const actors = () => words<Actor>();
const ids = () => words<Id<string>>();
const exported = { exportClass: "exported" } as const;
const never = { exportClass: "never" } as const;
const administrators = { exportClass: "administrators_only" } as const;
const onDocument = { bundle: "document" } as const;

// ---- documents, and how each came ----

const document = {
  n: numbered(),
  document: unique(documents()),
  /** Nothing for a source cited and not captured, with its size, and `uncaptured` says why. */
  capture: orNone(digests()),
  bytes: orNone(whole()),
  format: orNone(words<FormatKey>()),
  unread: orNone(words<UnreadFormat>()),
  packed: orNone(words<Packed>()),
  page: flags(),
  shell: flags(),
  rendered: orNone(words<NonNullable<C.Completeness["rendered"]>>()),
  name: orNone(words()),
  /** The name was taken from the address, and goes when that is cut back. */
  name_from_address: flags(),
  media_type: orNone(words()),
  uncaptured: orNone(words()),
  /** What a citation names where there is no address. */
  cited_words: orNone(words()),
  entered: instants(),
  /** Who brought it in, by whom homes, receipts and lists go. */
  received_by: orNone(actors()),
  /** Who holds it now, by whom opening and handing on go. */
  holder: orNone(actors()),
  /** An index of what is limited now. The record's word is the truth, asked at each use. */
  limited: flags(),
  source_status: orNone(words<C.SourceStatus["status"]>()),
  source_at: orNone(instants()),
  hash_of: orNone(words<C.ContentHash["of"]>()),
  hash_digest: orNone(digests()),
};
export const DOCUMENT = table("document", document, {
  ...exported,
  ...onDocument,
  key: ["n"],
  by: [["capture"], ["received_by"], ["holder", "limited"]],
});
export type DocRow = RowOf<typeof document>;

const arrival = {
  n: numbered(),
  /** Its name, given as it is filed and never again. */
  arrival: unique(words<C.ArrivalId>()),
  document: documents(),
  /** When it came, unique within its document: its receipt's instant, or the next that no other arrival has. */
  at: instants(),
  /** The instant provenance knows its receipt by, which no other receipt of the document has; nothing where it has none. */
  receipt_at: orNone(instants()),
  first: flags(),
  /** The member who brought it, or whom the fetch presented as; nobody for one no member stood behind. */
  by_actor: orNone(actors()),
  /** Whose call took it in, as its receipt has it; nothing where it has none. An index alone, by which a member's list
   *  of captures finds what they took in for another. */
  taken_by: orNone(actors()),
  came: words<C.Arrived["came"]>(),
  /** By which route it is told of; nothing for a citation. */
  route: orNone(words<C.ObservationNoted["route"]>()),
  from_document: orNone(documents()),
  address: orNone(words()),
  address_norm: orNone(words()),
  cut: flags(),
  /** It was fetched, or is said to have been published, or what it was made from was: such a document is never limited.
   *  Kept for good, whatever is cut or removed later. */
  published: flags(),
  /** Nothing where it can't be told. */
  signed_in: orNone(flags()),
  /** Where a fetch was signed in, which a part of it that is made a document states again. */
  signed_at: orNone(json<SourcePlace>()),
  unprotected: flags(),
  evidence: words<EvidenceClass>(),
  letter: orNone(words<C.ReceivedLetter>()),
  letter_by: orNone(actors()),
  letter_rests: orNone(words<C.GradeBasis>()),
  /** The note of what this was made from, as it stood then. */
  grade_kept: orNone(json<C.GradeNote>()),
  /** Of a file cut from an archive: whether that was a redacted copy of the team's, as was last judged while the archive
   *  was held (`fromCopy`); nothing for the rest. */
  from_copy: orNone(flags()),
  confirmed: orNone(words<C.AlreadyHeld["confirmed"]>()),
  note: orNone(words()),
  /** The sealed mark of what was stated as it was brought, which its receipt alone keeps; nothing where nobody stated
   *  anything. */
  stated: orNone(digests()),
  /** When it was asked for, for a member's own act, which is dated so. */
  asked: orNone(instants()),
  own_act: flags(),
  /** When the source, or the archive, had it. */
  served_at: orNone(instants()),
  served_by: orNone(words<Exclude<C.AddressVersion["by"], "no_address">>()),
  transport: orNone(json<C.Transport>()),
  validators: orNone(json<Validators>()),
  /** The arrival of what this was made from that it came by: of a part of a page, the page's; of a file cut from an
   *  archive, the outermost archive's own that has an address. */
  through_arrival: orNone(words<C.ArrivalId>()),
  /** Of a file cut from an archive: what is known of that arrival, by which a cut of its address reaches the file still
   *  once the archive is gone. */
  through_address: orNone(words()),
  through_norm: orNone(words()),
  through_by: orNone(actors()),
  through_signed: orNone(flags()),
};
export const ARRIVAL = table("arrival", arrival, {
  ...exported,
  ...onDocument,
  // A copy put back never gives an id again that stands in a table's key.
  key: ["arrival"],
  also: "UNIQUE (document, at)",
  by: [["address_norm"], ["through_norm"], ["from_document"], ["by_actor", "document"]],
});
export type ArrivalRow = RowOf<typeof arrival>;
export type NewArrival = NewRow<typeof arrival>;

const purpose = {
  document: documents(),
  question: orNone(ids()),
  project: orNone(ids()),
  asker: actors(),
  at: instants(),
};
export const PURPOSE = table("purpose", purpose, {
  ...never,
  ...onDocument,
  by: [["document"], ["question"], ["project"], ["asker"]],
});
export type PurposeRow = RowOf<typeof purpose>;

/** What each act of a member's on a document says beside its reason. */
export type ActDetails = {
  readonly weighed: C.Weighing;
  readonly set_aside: null;
  readonly restored: null;
  /** The state is the record's, which answers it under a call's sight alone. These two rows, each written with its
   *  change of state and by nothing else, are what is read where there is no call (`stateOf`). `alike` is what the member
   *  said they sampled, of a document released with others. */
  readonly released: { readonly alike: string | null };
  readonly retired: null;
  readonly origin: { readonly system: string };
  readonly matched: { readonly posted: C.InformationId };
  readonly limited: null;
  readonly opened: null;
  readonly handed_over: { readonly from: Actor; readonly to: Actor };
  readonly flagged_link: { readonly index: number; readonly written: string; readonly furniture: boolean };
  readonly passed_over: { readonly candidates: readonly number[] };
  readonly approved: { readonly redaction: C.RedactionId };
};
export type ActKind = keyof ActDetails;
const act = {
  n: numbered(),
  document: documents(),
  act: words<ActKind>(),
  by_actor: orNone(actors()),
  at: instants(),
  reason: orNone(words()),
  detail: orNone(json<ActDetails[ActKind]>()),
};
/** The latest of a kind governs, and none is changed. */
// canon:nnapet — The store is accretive
export const ACT = table("act", act, { ...exported, ...onDocument, key: ["n"], by: [["document", "act"]] });
export type ActRow = RowOf<typeof act>;

const account = {
  n: numbered(),
  document: documents(),
  by_actor: actors(),
  at: instants(),
  words: words(),
  signature: words(),
  key_json: json<SigningKey>(),
};
export const ACCOUNT = table("account", account, { ...exported, ...onDocument, key: ["n"], by: [["document"]] });

// ---- requests ----

/** What a request is being done, in order; `parts` is all that its document still waits for. */
type RequestStep = "fetch" | "keep" | "render" | "file" | "parts";
/** What fetch answered, kept until it is filed: the bytes are in the store, named here by their digest or spool. */
export type ServedKept =
  | {
      readonly answer: "served";
      readonly through: Through;
      readonly observed: Observed;
      readonly made: Fetch;
      readonly validators: Validators;
      /** Nothing while its body is still coming, into the spool. */
      readonly digest: Sha256Hex | null;
      readonly bytes: number;
      readonly spool: string | null;
      /** The page as a browser showed it, which is then the document. */
      readonly rendered?: RenderedKept;
      /** All that was served is only an application's shell. */
      readonly shell?: boolean;
      /** The attempt that fetched it, where that asked the source nothing: an archive served it in the source's place. */
      readonly attempt?: UntoldLook;
    }
  | {
      readonly answer: "unchanged";
      readonly observed: Observed;
      readonly made: Fetch;
      readonly document: C.InformationId;
    };
type RenderedKept = Omit<Rendered, "document" | "asksPassword" | "engine" | "viewport" | "locale" | "timeZone"> & {
  readonly digest: Sha256Hex;
  readonly bytes: number;
};
/** A look that the log has not been given, and in whose name it is. */
export type UntoldLook = {
  readonly look: LookGiven;
  readonly who: LookedBy;
  /** It asked the source nothing: it was held back before that, though an archive may have been asked in its place. */
  readonly held?: true;
};
const request = {
  n: numbered(),
  request: unique(words<C.CaptureRequestId>()),
  address: words(),
  address_norm: words(),
  asked_by: words<C.AskedBy["by"]>(),
  /** Whose it is now, for a member's; whoever takes it over takes this place. */
  member: orNone(actors()),
  first_member: orNone(actors()),
  run: orNone(words<RunId>()),
  /** The project the run is over, whose run is shown to no one else. */
  run_project: orNone(ids()),
  act_kind: orNone(words<DirectingAct["kind"]>()),
  act: orNone(ids()),
  /** Asked for there and then (`captureAddress`), and not for its turn: its look says so. */
  there: orNone(flags()),
  asked: instants(),
  page_as: words<C.PageAs>(),
  question: orNone(ids()),
  project: orNone(ids()),
  weighing: orNone(json<C.Weighing>()),
  archive_save: words<ArchiveSaveChoice>(),
  formats: orNone(json<readonly FormatKey[]>()),
  archives: orNone(words<C.StandingOrder["archives"]>()),
  look: orNone(json<UnderAct>()),
  /** `paused` is never here: it is judged at each reading, by whether the member is active. */
  state: words<Exclude<C.RequestState, "paused">>(),
  step: words<RequestStep>(),
  until_at: orNone(instants()),
  browser: orNone(words<BrowserDown | BrowserFull>()),
  document: orNone(documents()),
  /** The instant of the arrival by which its document came, or was found held; that document's own. */
  arrived: orNone(instants()),
  refusal: orNone(json<C.NotCaptured | OrderCode>()),
  expires: orNone(instants()),
  /** Its place in the feed of ends, for one that is no member's. */
  end_n: orNone(whole<C.CaptureFeedPosition>()),
  /** What that end was, where the request has gone on since: whoever reads the feed later is still told of it. */
  end_was: orNone(words<Exclude<C.RequestState, "paused">>()),
  ended_at: orNone(instants()),
  /** It came to where it stands in no call of its member's, who is then told. */
  ended_unattended: flags(),
  cut: flags(),
  claim_mark: orNone(words()),
  claim_until: orNone(instants()),
  /** The look of the call that has the claim, as it is told if the request ends while that call is at it. */
  trying: orNone(json<UntoldLook>()),
  /** The look of the last attempt that nothing was told of, while there is to be another: told where the request ends
   *  before it brings anything in. Which that is, `attemptToTell` says (`life.ts`). */
  untold: orNone(json<UntoldLook>()),
  /** How often each kind of work was begun, or failed, by its name. */
  tries: orNone(json<Readonly<Record<string, number>>>()),
  /** Where it is signed in, and whose sign-in: never the secret or the opening. */
  sign_place: orNone(json<SourcePlace>()),
  /** Its document came publicly, or signed in; nothing while it has none. */
  public_only: orNone(flags()),
  visit: orNone(words<Visit>()),
  served: orNone(json<ServedKept>()),
};
const requests = table("request", request, {
  ...never,
  ...onDocument,
  by: [["state", "until_at"], ["address_norm"], ["document"], ["end_n"], ["act_kind", "act"], ["run"], ["member"]],
});
/** Its rows are written by `settle.ts` alone, as the table in `life.ts` says. */
export const REQUEST = requests as RequestTable & Guarded;
export type RequestTable = typeof requests;
export type RequestRow = RowOf<typeof request>;
export type NewRequest = NewRow<typeof request>;

const load = {
  request: words<C.CaptureRequestId>(),
  seq: whole(),
  address: words(),
  address_sha256: orNone(digests()),
  kind: words(),
  outcome: words<RenderLoad["outcome"]>(),
  status: orNone(whole()),
  capture: orNone(digests()),
  bytes: orNone(whole()),
  media_type: orNone(words()),
};
/** What a page loaded as it was rendered, until the page is filed. */
export const LOAD = table("load", load, { ...never, also: "PRIMARY KEY (request, seq)", by: [["capture"]] });
export type LoadRow = RowOf<typeof load>;

const look_owed = {
  n: numbered(),
  look: json<LookGiven>(),
  by_actor: actors(),
  by_class: words<LookedBy["class"]>(),
  run: orNone(ids()),
};
/** Looks to be recorded in the name of whoever tried, by a call that is none of theirs. */
export const LOOK_OWED = table("look_owed", look_owed, never);

// ---- a page's parts ----

const part = {
  document: documents(),
  seq: whole(),
  address: words(),
  address_norm: orNone(words()),
  kind: words<C.PagePart["kind"]>(),
  /** Nothing, and no `why` either, while it is still to come: or for good, where the page's plan is gone or closed. */
  capture: orNone(digests()),
  bytes: orNone(whole()),
  media_type: orNone(words()),
  why: orNone(words<C.PartNotHeld>()),
  reused: flags(),
  filed_as: orNone(documents()),
  unprotected: flags(),
  signed_in: flags(),
  status: orNone(whole()),
  fetched_at: orNone(instants()),
  fetched_by: orNone(json<{ readonly through: Through; readonly observed: Observed; readonly made: Fetch }>()),
  /** The instant of the page's arrival that a held one came with: a page may come again while its parts are coming. */
  came_with: orNone(instants()),
};
export const PART = table("part", part, {
  ...exported,
  ...onDocument,
  key: ["seq"],
  also: "PRIMARY KEY (document, seq)",
  by: [["address_norm"], ["capture"], ["filed_as"]],
});
export type PartRow = RowOf<typeof part>;
export type NewPart = NewRow<typeof part>;

const page_over = { document: primary(documents()), code: words<C.PartNotHeld>(), size: whole() };
/** A page that names more than a page is read for, or can't be read, so that none of its parts was taken up. */
export const PAGE_OVER = table("page_over", page_over, { ...exported, ...onDocument });

const plan = {
  document: documents(),
  idx: whole(),
  /** Its text, in as many rows as it takes: one of a page that names thousands of parts is more than a row holds. */
  plan: words(),
  open: flags(),
};
/** What a page's capture has asked for and what became of each, read and written whole (`planHeld`, `keepPlan`); `open`
 *  while parts may still come. */
export const PLAN = table("plan", plan, {
  ...exported,
  ...onDocument,
  also: "PRIMARY KEY (document, idx)",
  derivedFrom: ["document", "part"],
});

const part_at = {
  document: primary(documents()),
  /** Which of the page's parts it is: what is said here is said of that one, and of no other. */
  seq: whole(),
  /** The claim of the call that is at it, which ends as that call's own does. */
  claim_mark: orNone(words()),
  claim_until: orNone(instants()),
  /** How often each thing went wrong with it, by its name. */
  tries: orNone(json<Readonly<Record<string, number>>>()),
};
const partsAt = table("part_at", part_at, { ...never, ...onDocument, by: [["claim_mark"]] });
/** The next part of a page whose plan is open, the same for all of its requests: who is at it, and what is counted of
 *  it. There is a row while anything of that is to be said. `plan.ts` alone writes it, as the table in `part-life.ts`
 *  says. */
export const PART_AT = partsAt as PartAtTable & Guarded;
export type PartAtTable = typeof partsAt;
export type PartAtRow = RowOf<typeof part_at>;

// ---- archives ----

const archive = {
  document: primary(documents()),
  format: words<Packed>(),
  tar: flags(),
  depth: whole(),
  opening: words(),
  since: instants(),
  state: words<"not_opened" | "listed" | "refused">(),
  /** Its compression needs more memory than there is here, so the archive worker alone reads it. */
  by_worker: flags(),
  why: orNone(words<C.ArchiveRefused>()),
  limit_n: orNone(whole()),
  count_n: orNone(whole()),
  /** The mark of the run that is at it, whose claim ends at `next_at`. */
  claim_mark: orNone(words()),
  /** When it next wants to be listed or cut; nothing for one that is done, refused, or can't go on. */
  next_at: orNone(instants()),
  /** Runs in a row that settled nothing: after a few, it is tried once a day. */
  idle_runs: whole(),
};
export const ARCHIVE = table("archive", archive, { ...exported, ...onDocument, by: [["next_at"]] });
export type ArchiveRow = RowOf<typeof archive>;

const entry = {
  document: documents(),
  idx: whole(),
  /** Empty for a compressed file that states none: it is then read from the archive's own name, which may be cut. */
  name: words(),
  bytes: whole(),
  state: words<C.EntryState["entry"]>(),
  /** The document it is held as, or a second sighting of. */
  filed_as: orNone(documents()),
  /** Why it is not filed, or what it is that holds no file. */
  why: orNone(words()),
  limit_n: orNone(whole()),
  /** It is held already, and is to be cut again: an archive inside one that has come less deep than before, which needs
   *  a receipt of that way to be opened by. */
  again: orNone(flags()),
  /** The archive reader's own row, while the file is still to be cut. */
  row_json: orNone(json<unknown>()),
};
export const ENTRY = table("entry", entry, {
  ...exported,
  ...onDocument,
  key: ["idx"],
  also: "PRIMARY KEY (document, idx)",
  by: [["document", "state", "idx"], ["filed_as"]],
});
export type EntryRow = RowOf<typeof entry>;

const arrival_untold = {
  /** The open document that held the bytes already. */
  document: documents(),
  /** The limited one they came from. It is named still once that is expunged. */
  from_document: documents(),
};
const whichUntold = {
  ...onDocument,
  also: "PRIMARY KEY (document, from_document)",
  by: [["from_document"]],
} as const;
/** What came of a limited document and is open already, where no arrival is kept, since that would tell the open one's
 *  readers of the limited one. For administrators only, for the same reason. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const ARRIVAL_UNTOLD = table("arrival_untold", arrival_untold, { ...administrators, ...whichUntold });
/** Those of a limited one that was removed as confidential, which no copy may tell of. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const ARRIVAL_UNTOLD_APART = table("arrival_untold_apart", arrival_untold, { ...never, ...whichUntold });

const entry_gone = { document: documents(), digest: digests() };
const whichOfEntries = { ...onDocument, also: "PRIMARY KEY (document, digest)", by: [["digest"]] } as const;
/** The files that an archive holds yet, and no entry leads to by a document any more, since that was removed, or the
 *  archive between them was. The one place where a row about a document has the digest of another's bytes: they are in
 *  the archive's own. `document` is the archive, with which each row goes. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const ENTRY_GONE = table("entry_gone", entry_gone, { ...administrators, ...whichOfEntries });
/** Those removed as confidential, which no copy may tell of. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const ENTRY_GONE_APART = table("entry_gone_apart", entry_gone, { ...never, ...whichOfEntries });

const opening = { opening: primary(words()), files: whole(), unpacked: whole() };
/** What one outermost archive and all inside it came to, by an id that names no document. */
export const OPENING = table("opening", opening, exported);

// ---- the files, and what is known of each ----

/** Which of the package's two stores a file is in: what was captured, or what was made from it. */
export type StoreWord = "captured" | "derived";
/** `arriving`: named before its bytes are put. `pieces`: held as the parts it came in. `assembling`: being made one of
 *  them. `whole`: held, and known to be its digest's bytes. `unsound`: held, and not. `clearing`: being removed. */
type FileState = "arriving" | "pieces" | "assembling" | "whole" | "unsound" | "clearing";
const file = {
  digest: digests(),
  store: words<StoreWord>(),
  bytes: orNone(whole()),
  state: words<FileState>(),
  /** The pieces it is still read from, kept until its whole was read back and found to be them. */
  spool: orNone(words()),
  /** Its putting in the store as one: the upload while that is open, and none once the whole is being read back. */
  upload_json: orNone(json<FileUpload>()),
  /** How far that is: the pieces put, then the bytes read back, with the hash of these so far. */
  done: whole(),
  hash: orNone(json<Sha256Snapshot>()),
  /** How often the whole was found to be other bytes than its pieces. */
  tries: whole(),
  touched: instants(),
  /** From when it may be removed, if no row names it by then. */
  loose: orNone(instants()),
};
/** Every file put in a store: neither can list what it holds, and a purge tells nobody, so this outlives one. */
export const FILE = table("file", file, {
  ...never,
  purge: "exempt",
  also: "PRIMARY KEY (digest, store)",
  by: [["state", "touched"], ["loose"], ["spool"]],
});
export type FileRow = RowOf<typeof file>;

const intent = { n: numbered(), digest: digests(), store: words<StoreWord>(), until_at: instants() };
/** That a file is about to be named by a row, so that it isn't cleared meanwhile. */
export const INTENT = table("intent", intent, { ...never, purge: "exempt", by: [["digest"], ["until_at"]] });

const spool = {
  spool: primary(words()),
  /** What it is for: a request's or an upload's id. */
  owner: words(),
  /** The whole's digest, once it ended. */
  digest: orNone(digests()),
  bytes: whole(),
  hash: json<Sha256Snapshot>(),
  /** How long it stands after each piece, in milliseconds, and until when; nothing once its owner has let go of it, and
   *  the file alone still needs its pieces. */
  term: whole(),
  until_at: orNone(instants()),
};
export const SPOOL = table("spool", spool, { ...never, by: [["owner"], ["digest"], ["until_at"]] });
export type SpoolRow = RowOf<typeof spool>;
const piece = { spool: words(), idx: whole(), digest: digests(), bytes: whole() };
export const PIECE = table("piece", piece, { ...never, also: "PRIMARY KEY (spool, idx)", by: [["digest"]] });
export type PieceRow = RowOf<typeof piece>;

const file_given = {
  /** Given when the file is ready to be told of, and nothing until then. */
  position: orNone(unique(whole<C.CaptureFeedPosition>())),
  at: instants(),
  capture: digests(),
  bytes: whole(),
  is_what: words<C.FileArrived["is"]>(),
  document: documents(),
  name: orNone(words()),
  media_type: orNone(words()),
  fetched: flags(),
  sound: flags(),
  ready: flags(),
};
export const FILE_GIVEN = table("file_given", file_given, {
  ...never,
  ...onDocument,
  by: [["capture"], ["document"]],
});
export type FileGivenRow = RowOf<typeof file_given>;

const upload = {
  n: numbered(),
  upload: unique(words<C.UploadId>()),
  member: actors(),
  stated: json<C.FileStated>(),
  /** What fetch answered of a hand-over, whose ticket is spent. */
  handed: orNone(json<HandOver>()),
  spool: words(),
  parts: whole(),
  until_at: instants(),
};
export const UPLOAD = table("upload", upload, { ...never, by: [["member"], ["until_at"]] });
export type UploadRow = RowOf<typeof upload>;

const waiting = {
  digest: primary(digests()),
  bytes: whole(),
  kind: json<FileKind>(),
  at: instants(),
};
/** The files that wait outside the record, for the package that keeps the inbox. No purge takes the inbox, so none takes
 *  these, or what is kept of a page among them. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const WAITING = table("waiting_file", waiting, { ...never, purge: "exempt" });
export type WaitingRow = RowOf<typeof waiting>;
const waiting_page = { digest: digests(), idx: whole(), page: words() };
/** Of a page that waits: what it is read for as it is pulled, when nothing can be awaited; its text, in as many rows as
 *  it takes. */
export const WAITING_PAGE = table("waiting_page", waiting_page, {
  ...never,
  purge: "exempt",
  also: "PRIMARY KEY (digest, idx)",
});

// ---- what is made of a document ----

const link = {
  document: documents(),
  idx: whole(),
  written: words(),
  address: orNone(words()),
  /** Only for one that leads out of its page to an address that is carried. */
  address_norm: orNone(words()),
  partition: words<C.PageLink["partition"]>(),
  refused: orNone(words<NonNullable<LinkRecord["reason"]>>()),
  /** It stands in the site's furniture on the page. */
  chrome: flags(),
  /** Its page's number and host, so that who carries an address is found in the order the pages came in. */
  page_n: whole(),
  host: orNone(words()),
};
export const LINK = table("link", link, {
  ...exported,
  ...onDocument,
  derivedFrom: ["document"],
  also: "PRIMARY KEY (document, idx)",
  by: [
    ["address_norm", "page_n"],
    ["host", "address_norm", "page_n"],
  ],
});
export type LinkRow = RowOf<typeof link>;

const digest = {
  document: primary(documents()),
  identity: digests(),
  rendition: digests(),
  evidentiary: digests(),
  normalized: json<C.DocumentDigests["normalized"]>(),
  method: words(),
  /** The element that holds the document wasn't found where its stack has it, so nothing was set aside by it. */
  missed: flags(),
};
export const DIGEST = table("digest", digest, {
  ...exported,
  ...onDocument,
  derivedFrom: ["document"],
  by: [["method", "rendition"]],
});
export type DigestRow = RowOf<typeof digest>;

const companion = {
  document: primary(documents()),
  of_capture: digests(),
  digest: digests(),
  made: instants(),
  /** Parts were still to come as it was made, so it is made again once they have. */
  open: flags(),
};
export const COMPANION = table("companion", companion, {
  ...exported,
  ...onDocument,
  derivedFrom: ["document", "part"],
  by: [["digest"], ["open"]],
});
export type CompanionRow = RowOf<typeof companion>;

/** What may be due of a document, each made by itself; a page's links and its companion are made together, as `links`.
 *  `linked`: what other pages have of it, as it came in or changed: their edges to it, and their verdicts. */
export type SweepWhat = "digests" | "links" | "companion" | "edges" | "verdicts" | "linked" | "folder";
const sweep = {
  document: documents(),
  what: words<SweepWhat>(),
  /** From when it can be made; nothing while its document is out of use, until that is judged anew. */
  due: orNone(instants()),
  /** How often its making was begun and never ended. */
  tries: whole(),
  /** It ended the work each time it was tried, or can't be read at all, and isn't tried again. */
  given_up: flags(),
  /** The instant a companion under way carries, the same when it is made again. */
  pinned: orNone(instants()),
};
export const SWEEP = table("sweep", sweep, {
  ...never,
  ...onDocument,
  also: "PRIMARY KEY (document, what)",
  by: [["due"]],
});
export type SweepRow = RowOf<typeof sweep>;

const verdict = {
  n: numbered(),
  document: documents(),
  idx: whole(),
  written: words(),
  verdict: words<C.LinkVerdict>(),
  basis: orNone(words<C.VerdictBasis>()),
  /** The documents it rests on; their digests are looked up as it is read. */
  rests: json<readonly C.InformationId[]>(),
  /** The document held for the link that it was given of. Who may not see it is told of no verdict. */
  target: documents(),
  at: instants(),
};
// canon:59fezs — Verdicts are dated and appended, never overwritten
export const VERDICT = table("verdict", verdict, { ...exported, ...onDocument, key: ["n"], by: [["document", "idx"]] });
export type VerdictRow = RowOf<typeof verdict>;

const folder = {
  folder: numbered(),
  folder_norm: unique(words()),
  /** The instant the archive's index is read up to, the same until the folder was read whole. */
  up_to: instants(),
  whole: flags(),
  /** When it is read, or read on; nothing where it is whole, or where no act that stands covers it. */
  due: orNone(instants()),
  /** How often it was read in a row with nothing new. */
  tries: whole(),
};
export const FOLDER = table("folder", folder, { ...exported, key: ["folder"], by: [["due"]] });
export type FolderRow = RowOf<typeof folder>;
const beside = { folder: whole(), address: words(), address_norm: words() };
export const BESIDE = table("beside", beside, {
  ...exported,
  key: ["folder"],
  also: "PRIMARY KEY (folder, address_norm)",
  by: [["address_norm"]],
});
/** `n`: the document's own number, by which the first of a folder is found. */
const in_folder = { document: primary(documents()), folder: whole(), n: whole() };
export const IN_FOLDER = table("in_folder", in_folder, { ...exported, ...onDocument, by: [["folder", "n"]] });

// ---- suggestions ----

const suggestion = {
  n: numbered(),
  suggestion: unique(words<C.SuggestionId>()),
  document: documents(),
  question: ids(),
  reason: words(),
  connects: json<readonly string[]>(),
  at: instants(),
  /** The project the run was over, whose thinking the reason is. */
  run_project: orNone(ids()),
  state: words<"standing" | "taken" | "dismissed">(),
};
export const SUGGESTION = table("suggestion", suggestion, {
  ...never,
  ...onDocument,
  by: [["question", "state"], ["document"]],
});
export type SuggestionRow = RowOf<typeof suggestion>;
const suggestion_count = { ended: primary(words<"taken" | "dismissed">()), count_n: whole() };
/** How many were taken up and dismissed, by no name. */
export const SUGGESTION_COUNT = table("suggestion_count", suggestion_count, never);
const unwanted = { member: primary(actors()) };
/** The members who want no suggestions. */
export const UNWANTED = table("unwanted", unwanted, exported);

// ---- redactions ----

const candidate = {
  n: numbered(),
  document: documents(),
  place: json<C.RemovalPlace>(),
  class: words<C.RemovalClass>(),
  reason: words(),
  by_assistant: flags(),
  state: words<"standing" | "taken_up" | "passed_over">(),
};
export const CANDIDATE = table("candidate", candidate, { ...exported, ...onDocument, key: ["n"], by: [["document"]] });
export type CandidateRow = RowOf<typeof candidate>;

const redaction = {
  n: numbered(),
  redaction: unique(words<C.RedactionId>()),
  /** The original. */
  document: documents(),
  removals: json<readonly C.Removal[]>(),
  made: words<C.Redaction["made"]>(),
  told: orNone(json<C.CopyTold>()),
  /** The copy while it waits; once approved it is the capture of `approved_as`, and stands here no more. */
  copy: orNone(digests()),
  bytes: orNone(whole()),
  media_type: orNone(words()),
  by_actor: actors(),
  at: instants(),
  approved_by: orNone(actors()),
  approved_at: orNone(instants()),
  approved_as: orNone(documents()),
};
export const REDACTION = table("redaction", redaction, {
  ...exported,
  ...onDocument,
  key: ["n"],
  by: [["document"], ["copy"], ["approved_as"]],
});
export type RedactionRow = RowOf<typeof redaction>;

const copy_refused = { document: documents(), by_actor: actors(), refusal: json<C.CopyRefused>() };
/** Why a member's last try to have a copy made was refused, for that member. */
export const COPY_REFUSED = table("copy_refused", copy_refused, {
  ...never,
  ...onDocument,
  also: "PRIMARY KEY (document, by_actor)",
});

const copy_told = {
  document: primary(documents()),
  withheld: json<readonly Pick<C.Removal, "class" | "reason">[]>(),
  made: words<C.Redaction["made"]>(),
  left_out: json<C.CopyTold["leftOut"]>(),
  from_document: documents(),
};
/** What the readers of a redacted copy are told of it. */
export const COPY_TOLD = table("copy_told", copy_told, { ...exported, ...onDocument, by: [["from_document"]] });

// ---- what was removed ----

const gone = {
  position: numbered<C.CaptureFeedPosition>(),
  document: unique(documents()),
  ground: json<ExpungeGround>(),
  by_actor: actors(),
  at: instants(),
  /** What the hold's check found, where it wasn't that none stood. */
  hold: orNone(words<"in_place" | "unknown">()),
};
/** No purge of the document takes this with it: that it was removed is all that is left. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const GONE = table("gone", gone, administrators);
export type GoneRow = RowOf<typeof gone>;

const arrival_gone = { arrival: primary(words<C.ArrivalId>()), document: documents() };
/** The names of the arrivals of what was removed, which are kept by packages above and answer still. Only a purge of
 *  everything takes them. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:dcw5xt — An id carries no count and is never issued again
export const ARRIVAL_GONE = table("arrival_gone", arrival_gone, { ...administrators, key: ["arrival"] });

const still_held = { gone: primary(whole<C.CaptureFeedPosition>()), numbers: json<readonly RemovalNumber[]>() };
/** What still holds the bytes of one removed: provenance's numbers of the homes. A removal on the confidential ground
 *  is never here, since these travel; it stands in `GONE_APART` whole. */
export const STILL_HELD = table("still_held", still_held, administrators);
/** A document that holds bytes and is no home of them: whether it holds them for as long as it stands, as an archive by a
 *  file of it or a page by a part; and the numbers of its redacted copies that wait and are those bytes, each of which
 *  holds them for it until the copy is approved, and is a document of its own from then on. */
export type HolderBeside = {
  readonly document: C.InformationId;
  readonly stays: boolean;
  readonly copies: readonly number[];
};
const still_holder = {
  gone: whole<C.CaptureFeedPosition>(),
  document: documents(),
  stays: flags(),
  copies: json<HolderBeside["copies"]>(),
};
/** Those that hold them and are no homes. */
export const STILL_HOLDER = table("still_holder", still_holder, {
  ...administrators,
  ...onDocument,
  key: ["gone"],
  also: "PRIMARY KEY (gone, document)",
});
const gone_published = { gone: primary(whole<C.CaptureFeedPosition>()), places: json<readonly C.PublishedPlace[]>() };
/** Where in public the bytes of one removed stood then, where they did. It names no file of an edition; an entry has one
 *  copy, which it so names. No digest is kept for it.
 *  A removal on the confidential ground is never here, not even as one of which nothing was asked, since these travel. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const GONE_PUBLISHED = table("gone_published", gone_published, administrators);
const gone_apart = {
  gone: primary(whole<C.CaptureFeedPosition>()),
  limited_to: orNone(json<readonly Id<string>[]>()),
  waits: orNone(digests()),
  /** Both for the confidential ground alone. */
  numbers: orNone(json<readonly RemovalNumber[]>()),
  holders: orNone(json<readonly HolderBeside[]>()),
};
/** What no copy may carry of a removal, kept while something holds the bytes. */
export const GONE_APART = table("gone_apart", gone_apart, { ...never, by: [["waits"]] });
export type GoneApartRow = RowOf<typeof gone_apart>;

// ---- the package's own ----

const changed = { document: primary(documents()), position: unique(whole<C.CaptureFeedPosition>()) };
/** The documents of which something changed by no write to their bundle, each once, at its last change. */
export const CHANGED = table("changed", changed, { ...exported, ...onDocument });

/** The tables whose rows are numbered here, and the feed of ended requests. */
export type Numbered =
  | "document"
  | "arrival"
  | "act"
  | "account"
  | "request"
  | "request_end"
  | "look_owed"
  | "intent"
  | "file_given"
  | "upload"
  | "verdict"
  | "folder"
  | "suggestion"
  | "candidate"
  | "redaction"
  | "gone"
  | "changed";
const last_number = { name: primary(words<Numbered>()), n: whole() };
/** The last number given in each. A purge spares it, so that no position is ever given twice. */
export const LAST_NUMBER = table("last_number", last_number, { ...administrators, purge: "exempt" });

const kept = { name: primary(words()), value: words() };
/** The secret that positions are sealed under, and what the alarm's steps put off. */
export const KEPT = table("kept", kept, never);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DOCUMENT,
  ARRIVAL,
  PURPOSE,
  ACT,
  ACCOUNT,
  REQUEST,
  LOAD,
  LOOK_OWED,
  PART,
  PAGE_OVER,
  PLAN,
  PART_AT,
  ARCHIVE,
  ENTRY,
  ARRIVAL_UNTOLD,
  ARRIVAL_UNTOLD_APART,
  ENTRY_GONE,
  ENTRY_GONE_APART,
  OPENING,
  FILE,
  INTENT,
  SPOOL,
  PIECE,
  FILE_GIVEN,
  UPLOAD,
  WAITING,
  WAITING_PAGE,
  LINK,
  DIGEST,
  COMPANION,
  SWEEP,
  VERDICT,
  FOLDER,
  BESIDE,
  IN_FOLDER,
  SUGGESTION,
  SUGGESTION_COUNT,
  UNWANTED,
  CANDIDATE,
  REDACTION,
  COPY_REFUSED,
  COPY_TOLD,
  GONE,
  ARRIVAL_GONE,
  STILL_HELD,
  STILL_HOLDER,
  GONE_PUBLISHED,
  GONE_APART,
  CHANGED,
  LAST_NUMBER,
  KEPT,
]);
