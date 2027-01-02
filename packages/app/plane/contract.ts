// The contract of `app/plane`: the main program of a team's Civicsmith, made of every package that has code. It holds
// what the program is given and answers with: what a release and an installation hand it, and how the interface, the
// programs beside it and the public ask it anything over HTTP. No rule of Civicsmith's own is here: each is its
// package's, and this one only puts them together.

import type { AgentBinding, AgentConfiguration } from "@civicsmith/fleet-agent";
import type { TesterBinding } from "@civicsmith/fleet-ai-tester";
import type { ArchiveWorkerBinding } from "@civicsmith/fleet-archive-worker";
import type { BrowserBinding } from "@civicsmith/fleet-browser";
import type { ScannerBinding } from "@civicsmith/fleet-file-scanner";
import type { KeyholderBinding } from "@civicsmith/fleet-keyholder";
import type { OcrBinding } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorkerBinding } from "@civicsmith/fleet-pdf-worker";
import type { ProgramsBinding } from "@civicsmith/fleet-provider-programs";
import type { SheetWorkerBinding } from "@civicsmith/fleet-sheet-worker";
import type { ResolveCode } from "@civicsmith/kernel-credentials";
import type { JsonValue, Refused } from "@civicsmith/kernel-grammar";
import type { Target } from "@civicsmith/kernel-ops";
import type { SignedList } from "@civicsmith/slice-ai-catalog";
import type { lawyersFile, myLawyersFile } from "@civicsmith/slice-held-copies";
import type { CheckerBuild, FeedWords } from "@civicsmith/slice-public-read";
import type { HostingSearch } from "@civicsmith/slice-web-search";
import type { OwnCivicsmith } from "@civicsmith/tool-team-copy";
import { configuration } from "./src/configuration.ts";
import { ownCivicsmith as ownCivicsmithImpl } from "./src/own.ts";
import { FILE_KINDS as FILE_KINDSImpl, PATHS as PATHSImpl } from "./src/paths.ts";
import { mainProgram as mainProgramImpl } from "./src/program.ts";

// ---- what a release gives ----

/** What a release fixes in the program it builds: its build; the program that checks a case, but for its bytes, which
 *  the interface's files hold (`checkerAt`); where those files state the build they are of; the list of AIs it ships
 *  with, and the public keys a list is accepted by; and the words of a case's feed, `null` while it has none, when a
 *  feed is answered as data alone. */
// canon:r15hwp — There is one version and one authority for it, for the main program and every fleet member
export type Release = {
  readonly build: string;
  readonly checker: Omit<CheckerBuild, "read">;
  /** Where the checker's program is among the interface's files, from its first slash. */
  readonly checkerAt: string;
  /** Where the interface's files state their build, from its first slash: a file of text that holds the build and nothing
   *  more, by which a copy reports the build of its interface and its front page as they are, and not as they ought to be. */
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  readonly interfaceBuildAt: string;
  /** Where the page by which a lawyer opens a locked file is among the interface's files, from its first slash: what
   *  `lawyersShell` of `found/lawyer-file` made, as a file of plain text, so that no browser draws it at this address. */
  // canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
  readonly lawyersPageAt: string;
  readonly list: SignedList;
  readonly listKeys: readonly string[];
  readonly feedWords: FeedWords | null;
  /** What a browser is told in words where a file for a lawyer isn't given; `null` while there are none, when it is told
   *  by the code as any other is. */
  readonly fileRefusedWords: FileRefusedWords | null;
};

type RefusalOf<F extends (...given: never) => Promise<unknown>> = Extract<
  Awaited<ReturnType<F>>,
  { readonly ok: false }
>["code"];
/** Every code by which a part of a file for a lawyer isn't given, or the member's own (`FileAskedOf`). */
export type FileRefusedCode =
  | RefusalOf<typeof lawyersFile>
  | RefusalOf<typeof myLawyersFile>
  | ResolveCode
  | RequestMalformed
  | OriginRefused
  | PathUnknown
  | BeingPutBack
  | NotStarted
  | Failed;
/** The words of the page that such a refusal is: its heading; of each code what is so, and what to do; and the way back to
 *  the screen of litigation holds. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type FileRefusedWords = {
  readonly title: string;
  readonly codes: Readonly<Record<FileRefusedCode, readonly [says: string, next: string]>>;
  readonly back: string;
};

// ---- what an installation gives ----

/** What an installation binds to the program, by name. A name marked optional may be left out: what needs it then
 *  refuses by its own package's code, and everything else works. One that is not is needed to start, and without it the
 *  program answers `not_started` to every request.
 *
 *  - `STORE`, the namespace of the class `mainConfiguration.storeClass`; `STORE_NAME`, the name of the team's store,
 *    which is the short name chosen at the install and which the founder's claim records as the team; and the store's
 *    place, `STORE_LOCATION` and `STORE_GENERATION`, as `kernel/store`'s `storagePlace` reads them.
 *  - `CAPTURES` and `PUBLISHED`, the two buckets; `ASSETS`, the interface's files.
 *  - Secrets, each drawn by the installation, of 32 random characters or more, kept the same across releases and shared
 *    with no other program: `SEAL_KEY`, which outside secrets are sealed under; `SOURCE_KEY`, which callers' addresses
 *    are digested under; `KNOCK_KEY`, which the secrets of people who knock are digested under, and which leaves
 *    in the locked part of a complete copy of the team's record, and nowhere else; and `LINK_KEY`, which the
 *    fingerprints of removed links between a source and a person are made under.
 *  - `OPERATOR_TOKEN`, the credential of whoever holds the hosting account. `CLAIM`, the one-time password the founder
 *    claims with: a new one replaces it until the claim is spent. `SIGNING_KEY`, the team's own, an Ed25519 private key.
 *  - `PROFILES`, a JSON list of the jurisdiction profiles chosen at the install, recorded once. A copy meant to be put
 *    back is installed without it, since a copy is put back only into a Civicsmith that holds nothing.
 *  - `ADDRESS`, `https://` and the host the copy is reached at, with no slash at its end; without it nothing is fetched,
 *    since no host could be told from the team's own. `OWN_HOSTS`, a comma-separated list of the team's other hosts, its
 *    workers' among them.
 *  - `FETCH_APPETITE`, how many requests a minute the team is willing to send one host.
 *  - The fleet's, each a service binding: `BROWSER`, `FILE_SCANNER`, `ARCHIVE_WORKER`, `PDF_WORKER`, `OCR_WORKER`,
 *    `SHEET_WORKER`, `KEYHOLDER` (to the entrypoint its own configuration names), `AI_TESTER` and `AGENT`, the
 *    assistant's worker, which is bound in turn to this program's `AssistantDesk` (`MainProgram`).
 *  - `KEYHOLDER_ADDRESS`, `https://` and the host of the keyholder's own page, its configuration's `ADDRESS`: the one
 *    other address that a page's form may be sent to, so that a member's browser gives a key to the keyholder alone.
 *    Without it no key, token or pasted code can be given.
 *  - `AI`, the hosting platform's AI, with `SEARCH_GATEWAY`, the name of the gateway set as `slice/web-search`'s
 *    `SEARCH_GATEWAY` says. `FEDERATED_ACCOUNTS`, a JSON list of `slice/ai-accounts`' `FederatedAccount`.
 *    `SERVICE_ADDRESS`, the address of Civicsmith's service of the list of AIs. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:c80kf8 — What an instance is made of
export type Installed = {
  readonly STORE: unknown;
  readonly STORE_NAME: string;
  readonly STORE_LOCATION?: string;
  readonly STORE_GENERATION?: string;
  readonly CAPTURES: unknown;
  readonly PUBLISHED: unknown;
  readonly ASSETS?: { fetch(request: Request): Promise<Response> };
  readonly SEAL_KEY: string;
  readonly SOURCE_KEY: string;
  readonly KNOCK_KEY: string;
  readonly LINK_KEY: string;
  readonly OPERATOR_TOKEN?: string;
  readonly CLAIM?: string;
  readonly SIGNING_KEY?: string;
  readonly PROFILES?: string;
  readonly ADDRESS?: string;
  readonly OWN_HOSTS?: string;
  readonly FETCH_APPETITE?: string;
  readonly BROWSER?: BrowserBinding;
  readonly FILE_SCANNER?: ScannerBinding;
  readonly ARCHIVE_WORKER?: ArchiveWorkerBinding;
  readonly PDF_WORKER?: PdfWorkerBinding;
  readonly OCR_WORKER?: OcrBinding;
  readonly SHEET_WORKER?: SheetWorkerBinding;
  readonly KEYHOLDER?: KeyholderBinding & ProgramsBinding;
  readonly KEYHOLDER_ADDRESS?: string;
  readonly AI_TESTER?: TesterBinding;
  readonly AGENT?: AgentBinding;
  readonly AI?: HostingSearch;
  readonly SEARCH_GATEWAY?: string;
  readonly FEDERATED_ACCOUNTS?: string;
  readonly SERVICE_ADDRESS?: string;
};

/** What the installation sets beside the bindings, for the programs that bundle and install the main program. It names
 *  no copy's resource. `watchdog` is its one schedule. `cpuMilliseconds` is the most the platform allows, which a
 *  copy of a large photo and a firing need; `subrequests` leaves room above the 20,000 files one edition may name.
 *  `invocationLogs` is off, since the platform's own line for each request would keep the address asked for, and what a
 *  reader of a case or a member looks at with it. */
// canon:p1ge9z — Owed work never runs on a fixed-interval trigger; the one allowed is a watchdog that runs no work
export type MainConfiguration = {
  readonly store: "STORE";
  readonly storeClass: "Store";
  readonly watchdog: string;
  readonly cpuMilliseconds: number;
  readonly subrequests: number;
  readonly invocationLogs: false;
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};

/** The main program's configuration. */
export const mainConfiguration: MainConfiguration = configuration;

// ---- the program ----

/** The object the team's record is in, as the platform makes and calls it: one for each copy. It starts every package
 *  before it answers anything. */
export interface StoreObject {
  fetch(request: Request): Promise<Response>;
  alarm(): Promise<void>;
}

/** The program as the platform runs it: the entry's class, exported under the name `mainConfiguration.storeClass`; its
 *  default export; and `AssistantDesk`, the door the assistant's worker asks (`Desk` of `fleet/agent`), exported under
 *  that name, which is an entrypoint of its own. It has no public address, and an installation binds the assistant's
 *  worker to it and no other program. `state` and `waits` are the platform's own. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type MainProgram = {
  readonly Store: new (state: never, env: Installed) => StoreObject;
  readonly worker: {
    fetch(request: Request, env: Installed): Promise<Response>;
    /** The watchdog. It asks the object whether its alarm is alive, and runs no work. */
    scheduled(controller: unknown, env: Installed): Promise<void>;
  };
} & {
  readonly [Name in AgentConfiguration["deskEntrypoint"]]: {
    fetch(request: Request, env: Installed): Promise<Response>;
  };
};

/** Takes what a release fixes, and returns the program. The entry the bundler writes calls it once, and exports what it
 *  answers.
 *
 *  **How it starts.** The object binds every package in the order each depends on the others, runs their migrations,
 *  fills the slots each package offers, does the installation's own acts (`CLAIM`, `PROFILES`), and reconciles the
 *  alarm; no request is served before that is done. A slot whose package has no code yet stays empty, and what needs it
 *  refuses by the code its own package gives. A copy nobody has claimed sets no alarm, and nothing in it works by
 *  itself, so that it still holds nothing when a team's copy is to be put back into it.
 *
 *  A start that fails is tried again at a later request or alarm, at most once in ten seconds, and until one succeeds
 *  every request is answered `not_started`.
 *
 *  **While a copy is put back** it answers every request `being_put_back`, the public's included, but the calls of the
 *  package that puts it back, and arms no alarm; once the copy is whole the alarm is armed, with no restart. The
 *  interface's own files are given all the same: they hold nothing of the record.
 *
 *  **The interface's files** are answered with a policy by which a page runs and is styled by this address's own files
 *  alone and holds no script or style itself, stands in no other site's page, sends a form to the keyholder alone, by
 *  which a member gives it a key, and changes no base address;
 *  and with no framing, HTTPS alone for a year, no guessing of types and no referrer.
 *
 *  **After a request** it heals the alarm, and once more some seconds later, so that work an act left for another
 *  package is not left waiting for the next visitor.
 *
 *  It logs codes, ops' names and numbers, and never a value, an address or an error's own message. */
// canon:sdhvdk — `app/plane`: the composition root
export const mainProgram: (release: Release) => MainProgram = mainProgramImpl;

/** What this Civicsmith declares, for `tool/team-copy`, which checks a copy by it and by nothing that came with the copy:
 *  every package's readings, and every table with how it is carried. Pure: it opens no store. */
export const ownCivicsmith: () => OwnCivicsmith = ownCivicsmithImpl;

// ---- how it is asked ----

/** Where the program answers, beside the public addresses of `slice/public-read` (`readPublicPath`) and the interface's
 *  files, which answer for every other address. A published file of a case of which something later may be missing here
 *  (`PublicFile.laterMissing`) is answered with the header `civicsmith-later-missing`: those cases' ids, divided by a
 *  comma and a space. */
// canon:krb8v7 — A published case is revised only as a new edition
export type Paths = {
  /** `POST`: calls an op, asks what it would refuse, or what the acts on an object need (`Asked`). Answers `Told`. */
  readonly ask: "/api/ask";
  /** `POST`, with nothing: every op the caller's class may call, as `kernel/ops`' `offered` answers them. */
  readonly offered: "/api/offered";
  /** `GET /api/files/<kind>?asked=<JSON>`: the bytes of one of `FILE_KINDS`, or `Told` with a refusal. */
  readonly files: "/api/files";
  /** `GET /api/sign-in-page?ticket=<ticket>`, asking for a WebSocket: the page of a sign-in in the team's browser
   *  (`intake/fetch`'s `beginSourceSignIn`), which `fleet/browser`'s `signInView` speaks over. */
  readonly signInPage: "/api/sign-in-page";
};

/** The addresses. */
export const PATHS: Paths = PATHSImpl;

/** A request at `PATHS.ask`: an op by its name, with its arguments; whether only what it would refuse is asked; and the
 *  member's own password, where the act asks for it (`kernel/ops`' `asksPassword`); or an object, whose acts' needs are
 *  asked. The body is this as JSON.
 *
 *  `tellsSource` is what the member answered of an act that removes something for good: whether that tells who a source is.
 *  It is for `kernel/store` alone, should a locked copy stay (`registerRemovalSaid`). Whatever isn't "no", and none, is as
 *  "yes"; and no answer, refusal or wait tells that it was missing, or that a copy stayed.
 *
 *  A file's bytes are no JSON. An op that takes some is asked with a body of the type `application/x-civicsmith-ask`: this
 *  as one line of JSON, a line feed, and then the bytes, which are put among the arguments where `bytesAt` says, each
 *  step a field's name (`["bytes"]` for a part of an upload, `["material", "file"]` for what a stranger hands in). */
// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export type Asked =
  | {
      readonly op: string;
      readonly args: JsonValue;
      readonly dryRun?: boolean;
      readonly password?: string;
      readonly tellsSource?: "yes" | "no" | "unknown";
      readonly bytesAt?: readonly string[];
    }
  | { readonly target: Target };

/** The kinds of file a member is given, each with what is asked of it and the package that answers: `original`, a file as
 *  it came, always to save and never to show (`openOriginal`, with the warnings confirmed); `safe_view`
 *  (`intake/safe-views`) and `safe_copy` (`intake/file-safety`); `waiting_view`, of a file in the inbox; `picture`, of a place in a document, and `copy`, the
 *  copy that would travel with a case (`slice/content`); and `imported_edition`, an edition of another team's case as its
 *  publisher laid it out, drawn here from the facts its signed text states (`importedDocument` of `slice/import`), and
 *  given to a frame of the interface alone, where what stands around it says whose it is and how it was checked: asked
 *  for as anything else, or by a browser that doesn't say as what, it is `request_malformed`. `lawyers_file` is a part,
 *  from 1, of the locked file that a taking makes for a lawyer (`slice/held-copies`), for whoever asked for it: always to
 *  save and never to show, with no length said beforehand. Its bytes are made as they go, each download's anew, and the
 *  last of them go only once the fingerprint of all is kept with the download; where that fails, or anything else, the
 *  file breaks off. One that broke off is whole to nobody: it opens to nothing. `my_lawyers_file` is the same of a
 *  member's own file, for that member alone, and is saved by the same name, so that no name tells that it is one. Both are
 *  followed as a link, so that a browser which asks for a page is told a refusal of either on one, in words
 *  (`Release.fileRefusedWords`), and every other caller as of any file.
 *
 *  Whatever is given runs nothing, loads nothing and sends nothing: a browser is told so beside its bytes, and only a page
 *  that Civicsmith wrote itself is styled, by what stands in it. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
export type FileAskedOf = {
  readonly original: {
    readonly document: string;
    readonly file: string | null;
    readonly confirmed: readonly ("own_device" | "macros_off")[];
  };
  readonly safe_view: { readonly document: string; readonly file: string | null };
  readonly safe_copy: { readonly document: string; readonly file: string | null };
  readonly waiting_view: { readonly item: string };
  readonly picture: { readonly document: string; readonly place: JsonValue };
  readonly copy: { readonly document: string; readonly copy: string };
  readonly imported_edition: { readonly imported: string; readonly edition: number };
  readonly lawyers_file: { readonly taking: string; readonly part: number };
  readonly my_lawyers_file: { readonly file: string; readonly part: number };
};

/** The kinds of file that are given, in the order above. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const FILE_KINDS: readonly (keyof FileAskedOf)[] = FILE_KINDSImpl;

/** The request is not of the form its address takes: its method, its type or its body. */
export type RequestMalformed = "request_malformed";
/** The body is over 16 MiB, or what stands before a file's bytes is over 1 MiB. From a caller with no credential, it is
 *  over 256 KiB, but for a file of at most 8 MiB given with an act open to such a caller. No more than 256 KiB is read of
 *  any body before it is known who asks, and a credential that is none any more is then refused by its own code. */
export type RequestTooLarge = "request_too_large";
/** The request came from another site's page with the member's session, so nothing was done. */
export type OriginRefused = "origin_refused";
/** Nothing answers at that address. */
export type PathUnknown = "path_unknown";
/** A public page, or a feed, was asked for as it is drawn, and this release draws none: the same address answers it as
 *  data. */
export type PageUndrawn = "page_undrawn";
/** A team's copy is being put back into this Civicsmith, which holds a part of a record and not one. */
export type BeingPutBack = "being_put_back";
/** The program could not start: a binding is missing or is not of its form, a release was put together wrongly, or the
 *  storage did not answer, which may pass (`mainProgram`). */
export type NotStarted = "not_started";
/** Something went wrong here that no package foresaw; what was asked may or may not have been done. */
export type Failed = "failed";

/** The codes this package adds to those of the packages that answer. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type PlaneCode =
  RequestMalformed | RequestTooLarge | OriginRefused | PathUnknown | PageUndrawn | BeingPutBack | NotStarted | Failed;

/** What is answered as JSON: the value, or a refusal with its code and detail, one of `PlaneCode` or of the package that
 *  refused. At the program's own addresses the status is 200 for either once a package was asked. This package's own codes
 *  have 400, 403, 404, 413, 500 or 503. A public address refused by `slice/public-read` has 410 where the file was
 *  deleted, 503 where the storage or the checker's program did not answer, and else 404.
 *
 *  **Who is asking.** `signIn`'s answer sets the session as a cookie no script can read, sent to this address alone, and
 *  its secret is taken out of the answer; `signOut` clears it, as does a session that is over or unknown, whose refusal
 *  is answered once. On a member's own computer (`signIn`'s `computer`) the cookie outlives a closed browser, and on a
 *  shared one it does not. What the browser is known by at a later sign-in (`BrowserMark`) is such a cookie too, which the
 *  page neither gives nor is told. A program sends its credential in `Authorization: Bearer`, which goes before a cookie. With
 *  neither, the caller is one with no credential.
 *
 *  **Asking too often.** An address that sends the program's own addresses (`PATHS`) more than 60 requests a minute with
 *  no credential, or with one that is none, waits half a second longer for each further one, 10 seconds at most. None is
 *  refused for it, a member at the same address waits for nobody, and neither does whoever reads what is published. */
// canon:cagrsg — Your team's page
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export type Told =
  { readonly ok: true; readonly value: JsonValue } | (Refused<string> & { readonly [detail: string]: unknown });
