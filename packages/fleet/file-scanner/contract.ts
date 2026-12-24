// The contract of `fleet/file-scanner`: the file scanner as the main program uses it, a typed client over the binding
// the caller holds. It scans duplicates of stored files with ClamAV, makes a safe view of a document, keeps ClamAV's
// signatures mirrored in the team's file store, and reaches the outside tools a team chose from its catalog. The
// scanner is a program of its own with its own version; importing this contract brings in neither that program nor its
// containers. Every refusal is a returned code, and nothing here carries a sentence a person reads.

import * as client from "./src/client.ts";
import { workerConfiguration as workerConfigurationImpl } from "./src/configuration.ts";
import * as limits from "./src/limits.ts";
import * as verdicts from "./src/verdicts.ts";

// ---- the binding ----

/** The main program's service binding to the scanner. */
export interface ScannerBinding {
  fetch(request: Request): Promise<Response>;
}

/** Why the client has no answer of the scanner's to what was asked. */
export type Unanswered =
  /** This instance has no file scanner: the caller holds no binding to one. */
  | { readonly ok: false; readonly code: "scanner-absent" }
  /** No scanner answered: the call failed before an answer came back whole (`status` null), or the platform answered in
   *  the scanner's place, with that HTTP status, as when it ended the scanner for its memory or its time. Asking again
   *  may succeed. */
  | { readonly ok: false; readonly code: "worker-unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract, or not one to this request: a scanner of another build, most
   *  likely. Nothing of it is given. */
  | { readonly ok: false; readonly code: "answer-unreadable" }
  | RouteUnknown;

/** The scanner answers no such method and path: it and the main program are of builds whose requests differ. `build` is
 *  the one reached. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface RouteUnknown {
  readonly ok: false;
  readonly code: "route-unknown";
  readonly build: string | null;
}

/** A refusal: its code, and nothing done. */
export interface Refused<Code extends string> {
  readonly ok: false;
  readonly code: Code;
}

// ---- what is scanned ----

/** A SHA-256 digest as 64 lowercase hexadecimal characters. */
export type Sha256Hex = string;

/** One object of the team's file store: its key, as the caller's own layout names it, its size and its digest. */
export interface StoredObject {
  readonly key: string;
  readonly bytes: number;
  readonly digest: Sha256Hex;
}

/**
 * A stored file: the digest of the whole, and the objects that hold it, in order (one, or its parts). The scanner reads
 * the objects and never changes them; a file whose objects or whole do not hold to their digests is not used.
 */
// canon:w8k4kq — The file scanner reads a duplicate of the stored bytes, never changes a capture, and sends only to the tool named for the call
export interface Target {
  readonly digest: Sha256Hex;
  readonly objects: readonly StoredObject[];
}

/** Why a stored file was not read. */
export type TargetCode =
  /** The target is not a digest and its objects in the shape `Target` states. */
  | "bad-target"
  /** An object the target names is not in the file store. */
  | "file-not-found"
  /** The file store did not deliver an object it holds; a later call may succeed. */
  | "file-unreadable"
  /** An object's size or digest, or the whole's digest, is not what the target states. */
  | "digest-mismatch"
  /** The file is over the most the scanner, or the tool named, takes; nothing was read. */
  | "too-large";

/** Why the team's file store was not used. */
export type StoreCode =
  /** The scanner has no binding to it. */
  | "store-not-bound"
  /** It did not deliver or take one of the scanner's own objects; a later call may succeed. */
  | "store-unavailable";

// ---- verdicts ----

/** The versions of a ClamAV signature set: each database's, and when the newest of them was published. */
export interface SignatureVersions {
  readonly main: number | null;
  readonly daily: number | null;
  readonly bytecode: number | null;
  /** An ISO 8601 instant. */
  readonly published: string;
}

/** Why an engine that ran could not decide. */
export type UnknownCause =
  /** The scan reached the named limit, so part of the file was not looked at; the name is the engine's own. */
  | { readonly code: "limit-reached"; readonly limit: string }
  /** The file is of a type the engine cannot open, such as `rar`. */
  | { readonly code: "unopenable"; readonly type: string }
  /** The engine ran and gave no result for the file. */
  | { readonly code: "engine-error" }
  /** The outside tool finished and named no engine's result. */
  | { readonly code: "no-engine-reported" }
  /** The outside tool answered with a state that is neither a finding nor a clean result, given as it stated it. */
  | { readonly code: "tool-undecided"; readonly said: string };

/** Why a file was not scanned. */
export type NotScannedReason =
  | TargetCode
  | Exclude<CallCode, "private-mode-not-honored">
  /** The targets before it filled what one run holds, or the time it has; sent again, in another call, it is scanned. */
  | "batch-budget"
  /** No signatures are mirrored in the team's file store. */
  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  | "signatures-absent"
  /** The newest mirrored signatures were published too long before the scan. */
  | "signatures-stale"
  /** The scanning container could not be reached, or did not take the signatures or the file. */
  | "engine-unavailable";

/** What an engine said of a file. Only `clean` is clean. */
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
export type VerdictResult =
  /** The engine looked at the whole file and named nothing. */
  | { readonly result: "clean" }
  /** The engine named malware; `findings`, never empty, are its own names. */
  | { readonly result: "found"; readonly findings: readonly string[] }
  /** The tool warned without a finding; `findings`, never empty, are its own names. */
  | { readonly result: "suspicious"; readonly findings: readonly string[] }
  /** The engine could not decide. */
  | { readonly result: "unknown"; readonly cause: UnknownCause }
  /** The file, or a member inside it, needs a password; `type` is what is encrypted, such as `zip`, `office` or `pdf`. */
  | { readonly result: "encrypted"; readonly type: string }
  /** Nothing scanned the file; `status` is the HTTP status an outside tool refused with. */
  | { readonly result: "not-scanned"; readonly reason: NotScannedReason; readonly status?: number };

/** The tool a verdict is from: the built-in scanner, or an outside tool of the catalog. */
export type VerdictTool = "clamav" | OfferedToolId;

/** One engine's answer on one file. */
// canon:vnqq4n — Verdict note
export type Verdict = VerdictResult & {
  /** The digest the target stated, or the one a sandbox reported; null when neither stated one. */
  readonly digest: Sha256Hex | null;
  readonly tool: VerdictTool;
  /** The engine that answered, one of `engineFamily`. */
  readonly engine: string;
  /** Every name the engine goes by, for `differentEngines`; never empty. */
  readonly engineFamily: readonly string[];
  /** The engine's version as it stated it, or null when it stated none. */
  readonly engineVersion: string | null;
  /** The built-in scanner's signature set; null for an outside tool, and when none is mirrored. */
  readonly signatures: SignatureVersions | null;
  /** When an outside engine says its own definitions are from; null when it says nothing. */
  readonly definitionsAt: string | null;
  /** An ISO 8601 instant. */
  readonly scannedAt: string;
  readonly latencyMs: number;
  /** The outside tool's own reference for its result, never a file name. */
  readonly reference: string | null;
  /** The random name of the copy the scanner wrote to the organization's own storage and could not delete, so that an
   * administrator can; left out when no copy is left. */
  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  readonly copyLeft?: string;
};

// canon:a7gg5j — A hold is released by two different members, each with a reason
// canon:7e07pa — A deeper check
/**
 * True exactly when two verdicts come from different engines: both state a family and the families share no name. The
 * same engine reached through two tools is one engine.
 */
export const differentEngines: (a: Pick<Verdict, "engineFamily">, b: Pick<Verdict, "engineFamily">) => boolean =
  verdicts.differentEngines;

/** Verdicts, one per target in the order asked, or one per engine an outside tool reports. */
export interface Verdicts {
  readonly ok: true;
  readonly verdicts: readonly Verdict[];
}

/** Why a whole scan call was refused. */
export type ScanCode =
  | StoreCode
  /** The call names no target, or more than `scannerLimits.scanBatch`. */
  | "bad-batch";

// ---- the safe view ----

/** How a safe view is made: from a PDF, or from an office document (Word, presentation or OpenDocument text). */
export type SafeViewRoute = "pdf" | "office";

/**
 * A safe view: a new PDF whose every page is one picture of a page of the source, holding nothing else of it (no text,
 * script, link, form, attachment or metadata).
 */
// canon:mmht2j — Safe view
export interface SafeView {
  readonly ok: true;
  /** The PDF; the stream ends in an error, never short, when it cannot be delivered whole. */
  readonly pdf: ReadableStream<Uint8Array>;
  /** The PDF's own digest. */
  readonly digest: Sha256Hex;
  readonly pages: number;
  /** How many pages the source has; at least so many when `sourcePagesExact` is false. */
  readonly sourcePages: number;
  readonly sourcePagesExact: boolean;
  /** True when the source has pages the view does not show. */
  // canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
  readonly truncated: boolean;
}

/** Why a document cannot be drawn. */
export type NotRenderableCause =
  /** The route is `pdf` and the file is not a PDF. */
  | "not-a-pdf"
  /** The route is `office` and the file is no document the route draws. */
  | "not-an-office-document"
  /** The document's own directory is over the limit it is read within. */
  | "directory-over-limit"
  /** The converter made no PDF of it. */
  | "conversion-failed"
  /** It has no page that can be read. */
  | "no-pages";

/** Why drawing failed on a document that may be sound. */
export type RenderFailedCause =
  /** The rendering container could not be reached. */
  | "renderer-unavailable"
  /** The first page alone is over the most bytes a safe view holds. */
  | "first-page-over-limit"
  /** The renderer answered a view over the most bytes a safe view holds. */
  | "view-over-limit"
  /** The pages could not be drawn, or the renderer's answer could not be read. */
  | "drawing-failed";

/** The route asked for is not a `SafeViewRoute`. */
export type RouteCode = "bad-route";

/** A safe view refused. `again` says whether the same call may succeed later. */
export type SafeViewRefused =
  | Unanswered
  | Refused<StoreCode | TargetCode | RouteCode>
  /** The document needs a password. */
  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  | { readonly ok: false; readonly code: "encrypted"; readonly again: false }
  /** The document cannot be drawn. */
  | { readonly ok: false; readonly code: "not-renderable"; readonly cause: NotRenderableCause; readonly again: false }
  /** Drawing did not end in the time it has. */
  | { readonly ok: false; readonly code: "time-limit"; readonly again: true }
  /** Drawing failed on a document that may be sound. */
  | { readonly ok: false; readonly code: "render-failed"; readonly cause: RenderFailedCause; readonly again: boolean };

// ---- the signature mirror ----

/** The part of a mirror run under way: the mirrored set handed to the updater, the updater fetching what changed, the
 * new files stored, and each file's signature checked. */
export type MirrorStage = "seed" | "download" | "store" | "verify";

/** Why a mirror run failed; the last good set stays in use. */
export type MirrorErrorCode =
  /** The container that runs ClamAV's updater could not be reached, or gave no file it had fetched. */
  | "updater-unavailable"
  /** ClamAV's updater ran and fetched no complete set; `said` holds its own report. */
  | "mirror-refused"
  /** The container that checks a file's signature could not be reached. */
  | "verifier-unavailable"
  /** The named file's digital signature did not verify. */
  | "signature-invalid"
  /** No file of the set states when it was built, so its age cannot be told. */
  | "build-time-missing"
  /** The run broke off for a reason of the scanner's own. */
  | "run-failed";

/** A failed run's error: its code, the signature file it is about, and what the updater reported. */
export interface MirrorError {
  readonly code: MirrorErrorCode;
  readonly file?: string;
  readonly said?: string;
}

/** The mirror as it stands. Instants are ISO 8601. */
export interface MirrorState {
  /** The set in use; null when none is mirrored. */
  readonly versions: SignatureVersions | null;
  /** When the set in use was last confirmed current. */
  readonly mirroredAt: string | null;
  readonly lastAttempt: string | null;
  /** The last run's error; null when it succeeded or is under way. */
  readonly lastError: MirrorError | null;
  /** The run under way and since when it is in its stage; null when there is none. */
  readonly running: { readonly stage: MirrorStage; readonly since: string } | null;
  /** When a run was asked for that has not ended yet. */
  readonly requestedAt: string | null;
}

// ---- which build answers ----

/** The most the scanner takes and how long it works, each in the unit its name states. */
export interface ScannerLimits {
  /** Targets in one scan call. */
  readonly scanBatch: number;
  /** Bytes of one file, and of the files one run holds together. */
  readonly scanBytes: number;
  /** How old, at the scan, the newest signature set may be. */
  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  readonly signaturesMaxAgeMs: number;
  /** What ClamAV is told it may open, every figure stated to it. */
  readonly clamav: ClamavLimits;
  readonly safeViewDpi: number;
  // canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
  readonly safeViewPages: number;
  readonly safeViewBytes: number;
  readonly renderMs: number;
  /** One call to an outside tool, polling included. */
  readonly toolCallMs: number;
  /** A sandbox's run, from its submission. */
  readonly sandboxMs: number;
  /** How old a web-reputation list may be when an address is looked up in it. */
  readonly listMaxAgeMs: number;
}

/** The limits a ClamAV run is given: bytes for sizes, milliseconds for `scanMs`, counts for the rest. */
export interface ClamavLimits {
  readonly fileBytes: number;
  readonly totalBytes: number;
  readonly files: number;
  readonly depth: number;
  readonly scanMs: number;
  readonly embeddedPeBytes: number;
  readonly htmlBytes: number;
  readonly scriptBytes: number;
  readonly zipTypeBytes: number;
  readonly partitions: number;
  readonly icons: number;
  readonly directoryBytes: number;
}

/** This build's limits; `version` states those of the scanner that answers, which may be another build. */
export const scannerLimits: ScannerLimits = limits.scannerLimits;

/** A web-reputation tool's list as the file store holds it. */
export interface ListState {
  /** The team's id for the tool, as its calls state it. */
  readonly id: string;
  readonly version: string | null;
  readonly fetchedAt: string | null;
  readonly lastError: ListError | null;
}

/** What answered: the scanner's build, the engines its containers carry, its signatures, its catalog and its limits. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface ScannerVersion {
  readonly ok: true;
  readonly worker: "file-scanner";
  /** The build that answered, as it was installed; null when it was installed with none stated. */
  readonly build: string | null;
  /** The versions the container images are built with. Asking wakes no container: what ran is stated in each verdict. */
  readonly clamav: string;
  readonly libreoffice: string;
  readonly poppler: string;
  readonly signatures: MirrorState;
  readonly lists: readonly ListState[];
  /** The day the catalog's statements were read from their makers, as `YYYY-MM-DD`. */
  readonly catalogReadOn: string;
  readonly offered: readonly OfferedToolId[];
  readonly refused: readonly RefusedToolId[];
  readonly held: readonly (HeldToolId | OfferedToolId)[];
  readonly limits: ScannerLimits;
}

// ---- the catalog ----

/** The five kinds of outside tool: scanners, tools that rebuild a file without its active parts, sandboxes, web
 * reputation and log forwarding. */
// canon:yb6yrq — The built-in scanner, the renderer and the catalog
export type ToolKind = "scan" | "rebuild" | "sandbox" | "web-reputation" | "log";

/** The tools this scanner can call. Each is offered once its maker's statement of sample sharing is recorded, and is
 * held back until then. `icap`, `syslog-tls` and `https-webhook` are generic: any server that speaks the protocol. */
export type OfferedToolId =
  | "scanii"
  | "metadefender-cloud"
  | "metadefender-core"
  | "icap"
  | "defender-storage"
  | "sophos-intelix"
  | "opswat-deep-cdr"
  | "glasswall-halo"
  | "joe-sandbox"
  | "vmray"
  | "falcon-sandbox"
  | "wildfire"
  | "cloudflare-intel"
  | "google-web-risk"
  | "splunk-hec"
  | "sentinel"
  | "google-secops"
  | "elastic"
  | "syslog-tls"
  | "https-webhook";

/** The tools refused by name. */
export type RefusedToolId =
  | "virustotal-upload"
  | "jotti"
  | "hybrid-analysis"
  | "joe-sandbox-basic"
  | "urlscan-io"
  | "any-run"
  | "virustotal-url-submit"
  | "google-web-risk-lookup"
  | "sophos-intelix-url"
  | "metadefender-url"
  | "cloudflare-url-scanner"
  | "cloudflare-logpush";

/** Why a tool is refused. */
export type RefusedToolReason =
  /** It shares what it is sent with third parties or the public. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  | "shares-samples"
  /** Its maker's terms do not hold submissions confidential. */
  // canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
  | "not-confidential"
  /** The whole address would be sent to someone new. */
  // canon:b9ywkf — An address check never sends the full address to anyone new
  | "address-would-leave"
  /** It visits the address it is asked about. */
  | "visits-the-address"
  /** Its records say who asked for which file. */
  // canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
  | "names-requests";

/** The tools held back that this scanner has no adapter for yet. */
export type HeldToolId = "trend-vision-one" | "votiro" | "checkpoint-threat-extraction";

/** How a tool is reached: over HTTPS, over ICAP (RFC 3507), by syslog over TLS (RFC 5424), or through a storage
 * container of the organization's own. */
export type ToolTransport = "https" | "icap" | "syslog-tls" | "azure-blob";

/** What a tool may be sent. */
export type Sent = "file-bytes" | "address" | "hash-prefix" | "counts";

/** What no tool is ever sent. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
export type NeverSent = "file-name" | "member-identity" | "ip-address";

/** What a tool does with the samples it is sent, beyond answering, where that is stated. */
export type StatedSharing =
  /** Nothing: they are shared with no one. */
  | "none"
  /** Its maker keeps those it judges malicious, for its own research. */
  | "maker-research"
  | "third-parties"
  | "public";

/** What is known of a tool's sample sharing. Silence is a value of its own, never read as `none`. */
export type SampleSharing =
  | StatedSharing
  /** The tool is sent counts and never a file, so it has no sample to share. It says nothing of what the maker does with
   * the counts. */
  | "no-sample-sent"
  /** No statement of the maker's own is recorded: it makes none, or its page was not read. */
  | "not-stated";

/** A maker's own words, and where and when they were read. */
export interface MakerWords {
  readonly page: string;
  /** The day the page was read, as `YYYY-MM-DD`. */
  readonly readOn: string;
  /** The words as the page has them, quoted and never summed up. */
  readonly words: string;
}

/** A catalog entry's sample sharing: what its maker states, with its words; that it states nothing; or, for a tool sent
 * only counts, that no sample is sent, which needs no maker's words. A tool that shares with third parties or the
 * public has no entry: it is refused by name. */
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
export type SharingStatement =
  | { readonly value: Exclude<StatedSharing, "third-parties" | "public">; readonly said: MakerWords }
  | { readonly value: "no-sample-sent" }
  | { readonly value: "not-stated" };

/** Who receives what is sent. */
export type RecipientCode =
  /** The company named. */
  | "company"
  /** The company named, in the team's or the organization's own account with it. */
  | "company-own-account"
  /** A server the organization runs itself. */
  | "own-server"
  /** A deployment the organization runs or subscribes to. */
  | "own-deployment"
  /** The company named for its cloud service, or the organization's own server, by the region chosen. */
  | "company-or-own-server";

/** One part of a handling statement, as the tool's maker states it. */
export type StatementCode =
  /** The maker does not say. */
  | "not-stated"
  /** As the organization configures its own server. */
  | "own-configuration"
  /** On the organization's own servers. */
  | "own-servers"
  /** Where the organization runs it. */
  | "where-it-runs"
  /** No file is sent. */
  | "no-file-sent"
  /** As the organization keeps its own logs. */
  | "own-log-retention"
  /** In the region the team chooses, which the content never leaves. */
  | "scanii-region"
  /** Deleted when the analysis completes. */
  | "scanii-files"
  /** Up to 400 days, in the region chosen. */
  | "scanii-results"
  /** In private mode: neither stored nor shared, and permanently removed. */
  | "metadefender-files"
  /** Kept in the maker's database, for the submitter alone. */
  | "metadefender-results"
  /** In the storage account's region, where the content is read. */
  | "defender-region"
  /** Not kept by the service; the scanner deletes the copy it wrote once the result is read, and names one it could
   * not delete in the verdict. */
  | "defender-files"
  /** In the copy's index tag, deleted with it, and in alerts as the organization keeps them. */
  | "defender-results"
  /** In the region chosen, though dynamic analysis may be routed to another, and malicious files go to the maker's
   * laboratory in the United Kingdom. */
  | "intelix-region"
  /** Clean files up to 30 days; malicious files indefinitely, in the maker's laboratory in the United Kingdom. */
  | "intelix-files"
  /** Metadata up to 6 months, for research. */
  | "intelix-results"
  /** Not stated for the cloud service; the organization's own servers otherwise. */
  | "deep-cdr-region"
  /** For the cloud service: not stored in private mode, the rebuilt copy deleted after 24 hours. */
  | "deep-cdr-files"
  /** For the cloud service: scan results kept, for the submitter alone. */
  | "deep-cdr-results"
  /** Removed by the deployment's own retention policy. */
  | "halo-files"
  /** The analysis report, as the deployment keeps it. */
  | "halo-results"
  /** In the maker's data centers in Europe. */
  | "joe-region"
  /** For as long as the customer sets, 1 to 30 days; securely deleted sooner where the customer asks. */
  | "joe-files"
  /** For as long as the customer sets, 1 to 30 days, or until the customer deletes it. */
  | "joe-results"
  /** In the United States or Germany, as the account is hosted. */
  | "vmray-region"
  /** As the customer sets: deleted as soon as it is processed, or kept for as long as the customer needs it. */
  | "vmray-files"
  /** Kept in the account. */
  | "vmray-results"
  /** In the maker's cloud the team chooses. */
  | "falcon-region"
  /** Stored in the maker's platform, for a period it does not state. */
  | "falcon-files"
  /** Kept in the maker's platform. */
  | "falcon-results"
  /** In the regional cloud chosen; some metadata is shared across regional clouds. */
  | "wildfire-region"
  /** Benign files 14 days; malicious files 10 years. */
  | "wildfire-files"
  /** Signatures and reports kept indefinitely. */
  | "wildfire-results"
  /** On Cloudflare's network. */
  | "cloudflare-region"
  /** No file is sent; the maker sees a hash prefix, and only when it matches the local list. */
  | "web-risk-files"
  /** In the region of the organization's own workspace or instance. */
  | "own-workspace-region";

/** A part of a statement: the maker's, as a code, or an administrator's, for a generic tool, in the words typed. */
export type Statement = StatementCode | { readonly said: string };

/** A tool's statement of how it handles what it is sent. */
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
export interface Handling {
  /** True when it runs on the organization's own servers or in its own account. */
  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  readonly ownServers: boolean;
  readonly sends: readonly Sent[];
  readonly neverSends: readonly NeverSent[];
  /** The company is null when none receives it; for a generic tool, `said` is what its administrator typed. */
  readonly recipient: { readonly code: RecipientCode; readonly company: string | null } | { readonly said: string };
  /** The companies the maker names as working for it; `not-stated` where no page of its is recorded as naming any or as
   * saying that there are none. */
  readonly subProcessors: readonly string[] | "not-stated";
  readonly region: Statement;
  readonly fileRetention: Statement;
  readonly resultRetention: Statement;
  readonly sharing: SharingStatement;
}

/** A mode of a tool in which what it is sent stays private, required and confirmed on every call. */
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
export type PrivateMode =
  /** Samples not shared and processed privately, under a paid license; the key's license is asked before each send. */
  | "metadefender-private"
  /** An edition of Light or above, whose analyses are private; the account's edition is asked before each send. */
  | "joe-paid-edition"
  /** Community access off, so every upload is confidential; the client's settings are asked before each send. */
  | "falcon-community-off";

/** The license a team needs. */
export type LicenseCode =
  /** The organization's own license. */
  | "own-license"
  /** The organization's own server or deployment. */
  | "own-deployment"
  /** The organization's own subscription. */
  | "own-subscription"
  /** The team's own key, whose terms allow use within products made available to its clients. */
  | "scanii-key"
  /** The organization's own paid license, for internal use only; the maker's written agreement is needed for more. */
  | "metadefender-paid"
  /** The organization's own Azure subscription, billed by the volume scanned. */
  | "azure-by-volume"
  /** The organization's own account: a free monthly allowance, then by use. */
  | "intelix-account"
  /** An entitlement to a number of files or a volume a day. */
  | "halo-entitlement"
  /** The organization's own Light, Pro or Enterprise subscription. */
  | "joe-subscription"
  /** The organization's own subscription, with 150 submissions a day as its base. */
  | "wildfire-subscription"
  /** The team's own Cloudflare account, with a token that may read its intelligence. */
  | "cloudflare-token"
  /** The organization's own Google Cloud project; results may not be redistributed. */
  | "google-project";

/** What a tool is asked with, beside its credentials. */
export type SettingName =
  /** The address of the server: a host, or `host:port`. Given as the call's own `host`. */
  | "host"
  /** One of the entry's `regions`. Given as the call's own `region`. */
  | "region"
  /** The engines a generic scanner runs, as its maker names them. */
  | "engines"
  /** The administrator's `ToolStatement` of a generic tool. */
  | "handling"
  /** The name of the ICAP service. */
  | "service"
  /** Whether to connect over TLS: `yes` or `no`. */
  | "tls"
  /** The organization's Microsoft Entra tenant. */
  | "tenant_id"
  /** The Azure storage account. */
  | "storage_account"
  /** The storage container files are scanned in. */
  | "container"
  /** The sandbox environment a file runs in. */
  | "environment_id"
  /** The team's Cloudflare account. */
  | "account_id"
  /** The data collection endpoint's host. */
  | "endpoint"
  /** The data collection rule. */
  | "dcr_id"
  /** The rule's stream. */
  | "stream"
  /** The Google Cloud project. */
  | "project"
  /** Where the instance is. */
  | "location"
  /** The instance. */
  | "instance"
  /** The log type the counts are imported as. */
  | "log_type"
  /** The index the counts are written to. */
  | "index"
  /** The path on the endpoint. */
  | "path";

/** A setting a tool is asked with. */
export interface Setting {
  readonly name: SettingName;
  readonly required: boolean;
  /** One text, a list of texts, or a `ToolStatement`. */
  readonly shape: "text" | "list" | "handling";
  /** The one region the setting is for; left out when it is for every region. */
  readonly onlyInRegion?: string;
  /** What is used when the setting is left out; for a host, its port. */
  readonly fallback?: string;
}

/** The names of the credentials tools take. An entry names them; no answer ever holds a value. */
export type CredentialName =
  | "api_key"
  | "api_secret"
  | "api_token"
  | "client_id"
  | "client_secret"
  | "hec_token"
  | "service_account_key"
  | "token";

/** What the tool's test sends: the EICAR test file, a document with a macro, the maker's own test address, or a record
 * of zero counts. */
export type TestProbe = "eicar" | "macro-document" | "test-address" | "zero-counts";

/** One offered tool: what it is, what it is asked with, and how it handles what it is sent. */
export interface ToolEntry {
  readonly tool: OfferedToolId;
  /** The maker's and the product's own names; both null for a generic tool. */
  readonly company: string | null;
  readonly product: string | null;
  /** True for any server that speaks a protocol. Its administrator states its engines and its handling, which until
   * then the entry gives as `not-stated`, but for the `sharing` of a log tool, which is sent no sample. */
  readonly generic: boolean;
  readonly kinds: readonly ToolKind[];
  readonly transport: ToolTransport;
  /** `tunnel` for a server on the organization's own network, reached only through a private connection. */
  readonly reach: "public" | "tunnel";
  /** The hosts the scanner calls for it whatever the region; `*.` stands for any host under the domain. */
  readonly hosts: readonly string[];
  /** The hosts by region, for a tool that has regions; null for one that has none. */
  readonly regions: Readonly<Record<string, readonly string[]>> | null;
  /** The most bytes it takes; null when its maker states none. */
  readonly maxBytes: number | null;
  /** The engines it runs, for `differentEngines`; empty for a generic tool, and for a kind that gives no verdict. */
  readonly engines: readonly string[];
  readonly credentials: readonly CredentialName[];
  readonly settings: readonly Setting[];
  readonly test: TestProbe;
  readonly handling: Handling;
  readonly privateMode: PrivateMode | null;
  readonly license: LicenseCode;
  /** Where the maker publishes what is stated here. */
  readonly sources: readonly string[];
}

/** The catalog: the tools offered, those refused and why, and those sent a sample that are held back until their makers'
 * statement of sample sharing is recorded. Any other part a maker does not state is shown as `not-stated` and holds nothing back. */
// canon:yb6yrq — The built-in scanner, the renderer and the catalog
// canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
export interface ToolCatalog {
  readonly ok: true;
  /** The day the statements were read from their makers, as `YYYY-MM-DD`. */
  readonly readOn: string;
  readonly offered: readonly ToolEntry[];
  readonly refused: readonly { readonly tool: RefusedToolId; readonly reason: RefusedToolReason }[];
  readonly held: readonly {
    readonly tool: HeldToolId | OfferedToolId;
    readonly missing: "sharing-not-stated";
  }[];
}

// ---- calling an outside tool ----

/** A generic tool's handling, as its administrator states it. */
export interface ToolStatement {
  readonly recipient: string;
  readonly region: string;
  readonly fileRetention: string;
  readonly resultRetention: string;
  readonly ownServers: boolean;
  /** Needed of a tool that is sent files. A log tool is sent none, so it is not asked of one, and is ignored if given. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  readonly sharing?: StatedSharing;
}

/**
 * The tool the main program names for one call. The credentials are used for that call and are never kept, logged or
 * answered; a setting the tool's entry does not name is dropped, never sent.
 */
// canon:w8k4kq — The file scanner reads a duplicate of the stored bytes, never changes a capture, and sends only to the tool named for the call
export interface ToolCall {
  /** An `OfferedToolId`; any other text is refused by code. */
  readonly tool: string;
  /** The team's own id for the tool it enabled: 1 to 64 letters, digits, `.`, `_` or `-`, not beginning with a dot. */
  readonly id: string;
  readonly region?: string;
  readonly host?: string;
  readonly settings?: Readonly<Record<string, unknown>>;
  readonly credentials?: Readonly<Record<string, string>>;
  /** True when the administrator confirmed that the maker keeps the files it judges malicious. */
  // canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
  readonly handlingConfirmed?: boolean;
  /** What is left of the team's monthly budget for the tool; left out when there is none to keep to. */
  readonly monthlyLeft?: number;
}

/** Why the tool named was not called: nothing was read or sent. */
export type ToolCode =
  /** The catalog has no tool of that name. */
  | "tool-unknown"
  /** The tool is refused by name; the refusal carries the reason. */
  | "tool-refused"
  /** The tool is held back until its maker's statement of sample sharing is recorded, whatever is accepted. */
  | "tool-held"
  /** The tool does not do what was asked of it. */
  | "kind-not-offered"
  /** The team's id for the tool is not in the form `ToolCall` states. */
  | "tool-id-malformed"
  /** The region is not one of the tool's. */
  | "region-unknown"
  /** The tool needs its server's address and none was given. */
  | "host-missing"
  /** The address is not a host, or `host:port`. */
  | "host-malformed"
  /** The address carries a user name or a password. */
  | "host-has-credential"
  /** The tool is reached over the public network, and the address is one of a private, local or reserved network. */
  | "host-not-public"
  /** The address names a port the platform does not let a Worker call. */
  | "port-refused"
  /** A setting the tool needs was not given; `field` names it. */
  | "setting-missing"
  /** A setting is not in the shape its entry states; `field` names it. */
  | "setting-malformed"
  /** A credential the tool needs was not given; `field` names it. */
  | "credential-missing"
  /** The administrator's statement of a generic tool leaves out `field`. */
  | "handling-not-stated"
  /** The administrator states that the generic tool shares samples. */
  | "shares-samples"
  /** The maker keeps files it judges malicious, and that was not confirmed. */
  | "handling-not-confirmed"
  /** The tool is on the organization's own network and this scanner has no private connection to it. */
  | "tunnel-not-bound"
  /** Nothing is left of the team's monthly budget for the tool. */
  | "monthly-limit-reached";

/** The tool named was not called. */
export type ToolRefused =
  | Refused<
      Exclude<
        ToolCode,
        "tool-refused" | "setting-missing" | "setting-malformed" | "credential-missing" | "handling-not-stated"
      >
    >
  | { readonly ok: false; readonly code: "tool-refused"; readonly reason: RefusedToolReason }
  | {
      readonly ok: false;
      readonly code: "setting-missing" | "setting-malformed" | "credential-missing" | "handling-not-stated";
      readonly field: string;
    };

/** Why a call to the tool gave no answer. */
export type CallCode =
  /** The tool refused the call, or answered what its interface does not state; `status` is the HTTP status. */
  | "service-refused"
  /** The tool could not be reached. */
  | "service-unreachable"
  /** The tool did not finish in the time a call has. */
  | "time-limit"
  /** A setting names a host the tool's entry does not allow; nothing was sent to it. */
  | "host-not-allowed"
  // canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
  /** The private mode the tool requires was not confirmed; no file was sent. */
  | "private-mode-unconfirmed"
  /** The tool's answer states a mode other than the one required: there is no verdict, and the caller switches it off. */
  | "private-mode-not-honored";

/** A call to the tool that gave no answer. */
export type CallRefused =
  | Refused<Exclude<CallCode, "service-refused">>
  | { readonly ok: false; readonly code: "service-refused"; readonly status: number };

/** Why any call that names a tool was refused before or while it was called. */
export type ToolCallRefused = Unanswered | ToolRefused | CallRefused;

/** A file handed to a sandbox: its reference for the result, and how long to wait before asking for it. */
export interface Submitted {
  readonly ok: true;
  readonly reference: string;
  readonly pollAfterMs: number;
}

/** The reference is empty, or `submittedAt` is not an ISO 8601 instant. */
export type ResultCode = "bad-result-request";

/** The tool does not take files of this type. */
export type RebuildCode = "rebuild-unsupported";

/** A sandbox's result: still running, or one verdict per engine. */
export type SandboxResult =
  | { readonly ok: true; readonly state: "running"; readonly pollAfterMs: number }
  | { readonly ok: true; readonly state: "done"; readonly verdicts: readonly Verdict[] };

/** A file rebuilt without its active parts. The scanner keeps no copy; it is as unchecked as any file until scanned. */
export interface Rebuilt {
  readonly ok: true;
  /** The file; the stream ends in an error, never short, past `scannerLimits.scanBytes`. */
  readonly bytes: ReadableStream<Uint8Array>;
  readonly contentType: string;
  /** What the tool names as removed: the first 200 names, each at most 200 characters. */
  readonly removed: readonly string[];
  /** How many it named in all; 0 when it named nothing, which is not a statement that nothing was removed. */
  readonly removedCount: number;
}

/** What is known of an address. */
export interface AddressChecked {
  readonly ok: true;
  /** True exactly when the tool names a risk. */
  readonly listed: boolean;
  /** The tool's own names. */
  readonly categories: readonly string[];
  readonly risks: readonly string[];
  /** What was sent: a hash prefix at most, or the address to Cloudflare in the team's own account. */
  // canon:nnpd3w — Web reputation is looked up without the address leaving the team
  readonly privacy: "hash-prefix" | "own-cloudflare-account";
}

/** Why an address could not be checked beyond the tool's own reasons. */
export type AddressCode =
  | StoreCode
  /** The address is not a public `http:` or `https:` address, or carries a user name or a password. */
  | "bad-address"
  /** The tool looks addresses up in a list, and none has been fetched. */
  | "list-absent"
  /** The tool's list is older than `scannerLimits.listMaxAgeMs`. */
  | "list-stale";

/** Why a web-reputation list was not replaced; the last good one stays. */
export type ListErrorCode =
  | CallCode
  /** The list is not in the form its maker states. */
  | "list-unreadable"
  /** The list does not hold to the checksum its maker states. */
  | "list-checksum-mismatch";

/** The tool looks addresses up without a list of its own. */
export type NoListCode = "no-local-list";

/** A failed fetch of a list: its code, and the HTTP status when the maker refused. */
export interface ListError {
  readonly code: ListErrorCode;
  readonly status?: number;
}

/** A list fetched whole, checked and in use. */
export interface ListRefreshed {
  readonly ok: true;
  readonly version: string;
  /** An ISO 8601 instant. */
  readonly fetchedAt: string;
}

/** The figures a team's log tool may be sent, by the names they are sent under. */
export type CountKind =
  | "files_scanned"
  | "files_found"
  | "holds_placed"
  | "holds_released"
  | "deeper_checks"
  | "sandbox_submissions"
  | "safe_views"
  | "safe_copies"
  | "reputation_listed"
  | "signin"
  | "credential"
  | "rate"
  | "handover"
  | "through";

/** Every `CountKind`, frozen. */
export const countKinds: readonly CountKind[] = limits.countKinds;

/** The figures of one period. A figure that could not be read is left out, never given as zero. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export interface CountsRecord {
  /** ISO 8601 instants, `from` before `to`. */
  readonly period: { readonly from: string; readonly to: string };
  readonly counts: { readonly [Kind in CountKind]?: number };
}

/** A record holding anything but `CountsRecord` states; `field` names it, and nothing was sent. */
export interface CountsInvalid {
  readonly ok: false;
  readonly code: "counts-invalid";
  readonly field: string;
}

/** What a tool's test showed when it passed. */
export type TestPassed =
  /** The EICAR test file was found. */
  | "test-file-found"
  /** The test document came back with its macro named as removed. */
  | "macro-removed"
  /** The maker's test address was listed. */
  | "test-address-listed"
  /** A record of zero counts was accepted. */
  | "counts-accepted";

/** What a tool's test showed when it failed. */
export type TestFailed =
  | CallCode
  | ListErrorCode
  | RebuildCode
  | StoreCode
  /** The EICAR test file was not found. */
  | "test-file-missed"
  /** The sandbox had not finished in the time a call has. */
  | "sandbox-still-running"
  /** The test document came back with nothing named as removed. */
  | "nothing-removed"
  /** No file came back. */
  | "no-file-returned"
  /** The test passed, but the copy written to the organization's own storage could not be deleted. */
  | "copy-not-deleted"
  /** The maker's test address was not listed. */
  | "test-address-missed";

/** A tool's test, run through the same code its calls use; `status` is the HTTP status the tool refused with. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
export type ToolTested =
  | { readonly ok: true; readonly passed: true; readonly outcome: TestPassed }
  | { readonly ok: true; readonly passed: false; readonly outcome: TestFailed; readonly status?: number };

// ---- the client ----

/** The scanner, called. Every method answers a value; none throws for anything the scanner or a tool does. */
export interface FileScanner {
  /** What answers now: its build, engines, signatures, catalog and limits. */
  version(): Promise<ScannerVersion | Unanswered | Refused<"store-unavailable">>;

  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  /**
   * Scans duplicates of the files with the built-in scanner. Answers one verdict per target, in order; a target that
   * cannot be scanned is `not-scanned` and never fails the others.
   */
  scan(targets: readonly Target[]): Promise<Verdicts | Unanswered | Refused<ScanCode>>;

  /**
   * Asks for a mirror run now. Answers once the request is kept, not once the run ends: `version` states the run, and
   * the scanner's own schedule finishes one that is cut short. The scanner mirrors daily without being asked.
   */
  startMirror(): Promise<{ readonly ok: true } | Unanswered | Refused<StoreCode>>;

  /** Makes the safe view of a stored document. */
  safeView(request: { readonly target: Target; readonly route: SafeViewRoute }): Promise<SafeView | SafeViewRefused>;

  /** The catalog of the scanner that answers. */
  tools(): Promise<ToolCatalog | Unanswered>;

  /**
   * Has the named tool scan the file. Answers one verdict per engine it reports; a file that could not be read or
   * scanned is one `not-scanned` verdict, and a tool that did not keep its private mode gives no verdict at all.
   */
  scanWith(request: {
    readonly target: Target;
    readonly tool: ToolCall;
  }): Promise<Verdicts | Unanswered | Refused<StoreCode | "private-mode-not-honored"> | ToolRefused>;

  /** Hands the file to the named sandbox. The scanner keeps nothing of it: the caller keeps the reference. */
  submitToSandbox(request: {
    readonly target: Target;
    readonly tool: ToolCall;
  }): Promise<Submitted | ToolCallRefused | Refused<StoreCode | TargetCode>>;

  /**
   * Asks a sandbox for the result of a submission. One still running past `scannerLimits.sandboxMs` after
   * `submittedAt`, an ISO 8601 instant, is done, `not-scanned`.
   */
  sandboxResult(request: {
    readonly tool: ToolCall;
    readonly reference: string;
    readonly submittedAt: string;
  }): Promise<SandboxResult | ToolCallRefused | Refused<ResultCode>>;

  /** Has the named tool rebuild the file without its active parts. */
  rebuild(request: {
    readonly target: Target;
    readonly tool: ToolCall;
  }): Promise<Rebuilt | ToolCallRefused | Refused<StoreCode | TargetCode | RebuildCode>>;

  /** Looks a web address up with the named tool. */
  checkAddress(request: {
    readonly address: string;
    readonly tool: ToolCall;
  }): Promise<AddressChecked | ToolCallRefused | Refused<AddressCode>>;

  /** Fetches the named web-reputation tool's list; the one in use is replaced only by a whole, checked one. */
  refreshList(
    tool: ToolCall,
  ): Promise<
    ListRefreshed | Unanswered | Refused<StoreCode | NoListCode> | ToolRefused | (ListError & { readonly ok: false })
  >;

  /** Sends the counts, and nothing else, to the named log tool. */
  forwardCounts(request: {
    readonly record: CountsRecord;
    readonly tool: ToolCall;
  }): Promise<{ readonly ok: true; readonly sentAt: string } | ToolCallRefused | CountsInvalid>;

  /** Tests the named tool with its own probe, reading no stored file. */
  testTool(tool: ToolCall): Promise<ToolTested | Unanswered | ToolRefused>;
}

// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
/** The scanner behind `binding`. An instance with no scanner has no binding: every method then answers `scanner-absent`. */
export const fileScanner: (binding: ScannerBinding | null | undefined) => FileScanner = client.fileScanner;

// ---- what an installation gives the scanner ----

/** How a class's containers are run: by the platform's own choice of instance, with no shell into one and nothing kept of
 *  what one writes out; on a machine of the size named; and at most so many at once. */
export type ContainersRun = {
  readonly schedulingPolicy: "default";
  readonly ssh: false;
  readonly logs: false;
  readonly machine: string;
  readonly most: number;
};

/** What an installation of the scanner sets: the names of its bindings to the file store, to the classes of its two kinds
 *  of container, and to a private connection, only for a team with a tool on its own network; and of the setting that
 *  holds its version; how each class's containers are run, with the size of the machine and the most at once; and its
 *  limits. `cpuMs` is the CPU limit of one invocation, `null` for the platform's own; `schedules` are the cron lines it
 *  is woken by; and `compatibilityDate` and `compatibilityFlags`, the platform's behavior it runs under. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
export type WorkerConfiguration = {
  readonly captures: "CAPTURES";
  readonly scanner: "SCANNER";
  readonly scannerClass: string;
  readonly renderer: "RENDERER";
  readonly rendererClass: string;
  readonly privateNetwork: "SECURITY_VPC";
  readonly version: "VERSION";
  readonly scannerContainers: ContainersRun;
  readonly rendererContainers: ContainersRun;
  readonly cpuMs: number | null;
  readonly schedules: readonly string[];
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};

/** The scanner's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const workerConfiguration: WorkerConfiguration = workerConfigurationImpl;
