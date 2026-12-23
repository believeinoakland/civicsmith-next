// The contract of `dist/bundler`: what a release of Civicsmith is, how one is made from the source, and how it is
// checked. A release is a folder of files: the main program with the interface beside it, each member of the fleet, what
// each is installed with, and signatures over a statement that names every file by its digest. Making one runs in Node,
// in a checkout of this repository. Reading one (`openRelease`) needs nothing of Node's, so a Worker may do it, and a
// program that only reads one carries none of what makes one. It never signs and knows no key's private half.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Outcome, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { SignedList } from "@civicsmith/slice-ai-accounts";
import { assembleRelease as assembleReleaseImpl } from "./src/assemble.ts";
import { completeRelease as completeReleaseImpl } from "./src/complete.ts";
import { filesIn as filesInImpl, placesIn as placesInImpl, writeFiles as writeFilesImpl } from "./src/folder.ts";
import { imagesToPublish as imagesToPublishImpl } from "./src/images.ts";
import { PROGRAM_NAMES as PROGRAM_NAMESImpl } from "./src/names.ts";
import { openRelease as openReleaseImpl } from "./src/open.ts";
import { readImages as readImagesImpl } from "./src/registry.ts";
import { sourceOf as sourceOfImpl } from "./src/source.ts";
import { staleFiles as staleFilesImpl } from "./src/stale.ts";
import { buildWorker as buildWorkerImpl } from "./src/worker.ts";

// ---- the programs ----

/** A member of the fleet, by the name of its package. */
// canon:185jqm — The fleet has nine members
export type MemberName =
  | "agent"
  | "ai-tester"
  | "archive-worker"
  | "browser"
  | "file-scanner"
  | "keyholder"
  | "ocr-worker"
  | "pdf-worker"
  | "sheet-worker";

/** A program of a release: the main program, which is no member of the fleet, or a member. */
// canon:qret81 — Main program
export type ProgramName = "main" | MemberName;

/** The programs a release holds, the main program first and then the members by name. */
export const PROGRAM_NAMES: readonly ProgramName[] = PROGRAM_NAMESImpl;

// ---- what a program is installed with ----

/** What an installation puts in a setting that differs from one copy to another. None is ever a secret.
 *
 *  - `version`: the release's version, by which a running program says which build it is.
 *  - `short_name`: the instance's short name.
 *  - `store_location` and `store_generation`: where the record is placed, as `kernel/store`'s `storagePlace` reads
 *    them. Chosen at the install, and restated by every later one from the program already there.
 *  - `address`: `https://` and the host the main program is reached at, with no slash at its end; `keyholder_address`
 *    the keyholder's.
 *  - `own_hosts`: the copy's other hosts, comma-separated, its members' among them.
 *  - `profiles`: a JSON list of the ids of the jurisdiction profiles chosen. Left out of a copy that a team's record is
 *    to be put back into, and never changed by an update.
 *  - `fetch_appetite`: how many requests a minute the team is willing to send one host.
 *  - `federated_accounts`, `accounts`, `registrations`: the team's own arrangements with AI providers, each as the
 *    contract of the program that takes it says.
 *  - `ai_gateway` and `search_gateway`: the names of the account's two gateways (`GatewaySettings`); `key_store`, the
 *    first with the account's secret store, as `KeyStoreAt` of `fleet/keyholder` has it.
 *  - `installed_programs`: a JSON object of the version of each AI provider's program whose image was made.
 *  - `sheet_recompute`: whether an administrator turned the spreadsheet worker on. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export type InstalledValue =
  | "version"
  | "short_name"
  | "store_location"
  | "store_generation"
  | "address"
  | "keyholder_address"
  | "own_hosts"
  | "profiles"
  | "fetch_appetite"
  | "federated_accounts"
  | "accounts"
  | "registrations"
  | "ai_gateway"
  | "search_gateway"
  | "key_store"
  | "installed_programs"
  | "sheet_recompute";

/** Where a secret comes from. No release holds one.
 *
 *  - `drawn`: 32 random bytes, drawn as the program is first installed, for this binding alone, and kept ever after: a
 *    new one makes unreadable whatever the old one sealed.
 *  - `operator`: the credential of whoever holds the hosting account, who sets it at the hosting provider's own page when
 *    they need one. An installation draws none and leaves the one held as it is.
 *  - `one_time_password`: the password the founder claims the copy with, shown once.
 *  - `signing_key`: the team's own Ed25519 private key.
 *  - `given`: made by the team at an AI provider or at the hosting provider, and absent until it is. */
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
// canon:49xw68 — An update never restates a held key that seals members' account references
export type InstalledSecret = "drawn" | "operator" | "one_time_password" | "signing_key" | "given";

/** What a program reaches or is told, under the name its own code reads. A binding that is `needed` is one without which
 *  the program does not do its work; without another, what needs it says that it is missing, and all else works.
 *
 *  - `object`: a class this program exports, a Durable Object with SQLite storage of its own.
 *  - `files`: one of the copy's two file stores.
 *  - `program`: another program of the same copy, at the entrypoint named, or at its default where that is `null`.
 *  - `value`: a setting that an installation fills; `text`, one that is the same in every copy.
 *  - `secret`: a secret.
 *  - `ai`: the hosting platform's AI.
 *  - `private_network`: a connection to the organization's own network, only for a team with a security tool there. */
// canon:c80kf8 — What an instance is made of
export type ProgramBinding = { readonly name: string; readonly needed: boolean } & (
  | { readonly is: "object"; readonly class: string }
  | { readonly is: "files"; readonly store: "captured" | "published" }
  | { readonly is: "program"; readonly program: ProgramName; readonly entrypoint: string | null }
  | { readonly is: "value"; readonly value: InstalledValue }
  | { readonly is: "text"; readonly text: string }
  | { readonly is: "secret"; readonly secret: InstalledSecret }
  | { readonly is: "ai" }
  | { readonly is: "private_network" }
);

/** The containers of one class. Under the policy `default` the platform runs the one image named, on a machine of the
 *  size named, at most so many at once. Under `durable-object` the program chooses among the images as it starts each,
 *  by their names, and its size, so neither figure is stated. The shell that whoever controls the account may open in a
 *  running container is off, and so is the platform's keeping of what a container writes out: the platform has both on
 *  unless it is told. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
export type ContainerSettings = {
  readonly class: string;
  readonly images: readonly string[];
  readonly shell: false;
  readonly logs: false;
} & (
  | { readonly policy: "default"; readonly machine: string; readonly most: number }
  | { readonly policy: "durable-object" }
);

/** An image a program's containers run, by its name.
 *
 *  - `published`: it stands in a public registry, at an address that names it by its digest, so that nobody can put
 *    another in its place.
 *  - `made_in_account`: it is made in the team's own account, from the release's files under `images/` of this program,
 *    with the Dockerfile, target and arguments named. What others publish is fetched from them as it is made, and the
 *    Dockerfile or a lock among those files holds each to a digest. `supplied` says that the program in it is given out
 *    by its provider only as a file: whoever installs supplies the file and its digest, and until then the image is not
 *    made.
 *
 *  `version` is that of the AI provider's program in it, for `installed_programs`; `null` for any other image, and where
 *  it is `supplied`. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
// canon:8fkk1v — The container images a release needs are published in a public registry at each release
export type ReleasedImage = { readonly name: string } & (
  | { readonly from: "published"; readonly address: string }
  | {
      readonly from: "made_in_account";
      readonly dockerfile: string;
      readonly target: string | null;
      readonly arguments: Readonly<Record<string, string>>;
      readonly supplied: boolean;
      readonly version: string | null;
    }
);

/** How one of the account's AI gateways is set. The gateway for searches is apart from the other, so that no other use
 *  turns its log on again. `providers` are those the gateway doesn't know by itself and is told of. */
export type GatewaySettings = {
  readonly gateway: "ai_gateway" | "search_gateway";
  readonly settings: Readonly<Record<string, boolean | number>>;
  readonly providers: readonly { readonly slug: string; readonly name: string; readonly base: string }[];
};

/** The files that are served beside the main program: the release's files under `interface/` of it, each at its own
 *  address below. The program is asked first, for every address, and asks for the file itself through `binding`.
 *  `unknown` is what is answered at an address that holds no file: the first page, or that there is none. */
export type InterfaceSettings = {
  readonly binding: "ASSETS";
  readonly programFirst: true;
  readonly unknown: "first_page" | "absent";
};

/** All that a program is installed with: what an installer sets, and nothing it may choose by itself. It is one of the
 *  program's own files, so the release's signature covers it.
 *
 *  `module` is the name the script is uploaded under, and each of the program's `module` files goes beside it under its
 *  own. `cpuMilliseconds` and `subrequests` are the ceilings of one invocation, `null` for the platform's own.
 *  `requestLogs` is off: the platform's line for each request keeps the address asked for. `schedules` are cron lines.
 *  `hasAddress` says whether it is reached from outside the account. `calledAs` is the main program's binding to it;
 *  `null` for the main program, and for a member that this release's main program does not call yet, which an installer
 *  leaves out and names. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
// canon:dv15qp — The main program states its own ceiling on outbound requests, with its reason, and a deploy refuses a configuration without it
export type ProgramSettings = {
  readonly format: "civicsmith-settings/1";
  readonly program: ProgramName;
  readonly module: string;
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
  readonly cpuMilliseconds: number | null;
  readonly subrequests: number | null;
  readonly requestLogs: false;
  readonly schedules: readonly string[];
  readonly hasAddress: boolean;
  readonly calledAs: string | null;
  readonly bindings: readonly ProgramBinding[];
  readonly containers: readonly ContainerSettings[];
  readonly images: readonly ReleasedImage[];
  readonly gateways: readonly GatewaySettings[];
  readonly interface: InterfaceSettings | null;
};

// ---- a release ----

/** What a file of a release is: a program's script; a module uploaded beside one, compiled WebAssembly or data; a
 *  program's settings; a file of the interface; a file that an image is made from; the licences of others' code in a
 *  script; or what the release says of how it was made (`Making`). */
export type FileKind =
  "script" | "module_wasm" | "module_data" | "settings" | "interface" | "image_source" | "licences" | "making";

/** One file of a release: its program, its place under that program's folder, what it is, its digest and its size. */
export type ReleasedFile = {
  readonly program: ProgramName;
  readonly path: string;
  readonly kind: FileKind;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
};

/** How a release was made: the commit of the source, or `null` where nothing showed that the main line has it, as for a
 *  copy made to try things on; the version of this package's form of a release; and the version of the program that
 *  bundled the scripts. Whoever has that commit makes the same files from it. */
// canon:6pz151 — A manifest names the version of the component that produced the write
export type Making = {
  readonly commit: string | null;
  readonly bundler: "civicsmith-bundler/1";
  readonly esbuild: string;
};

/** Reads a file of a release by its place in the folder, or answers `null` where there is none, or it can't be had. */
export type ReadFile = (place: string) => Promise<Uint8Array | null>;

/** The files of a release by their places in its folder. */
export type Files = ReadonlyMap<string, Uint8Array>;

/** A release whose statement a trusted key signed: its version; the digest of its statement, by which its notice names
 *  it; the key; how it was made; and each program with its settings, its script and its other files. Nothing in it was
 *  read but the statement, the settings and the making: `read` gives a file and `readAll` reads every one. */
// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
// canon:ppg605 — Every part installed comes from one release's own signed fleet statement
export type OpenRelease = {
  readonly version: string;
  readonly statement: Sha256Hex;
  readonly key: SshPublicKey;
  readonly making: Making;
  readonly programs: Readonly<
    Record<
      ProgramName,
      { readonly settings: ProgramSettings; readonly script: ReleasedFile; readonly files: readonly ReleasedFile[] }
    >
  >;
  /** A file's bytes, held to the digest and size the statement gives; the main program's script also to a signature of
   *  its own, by the same key. */
  readonly read: (
    file: ReleasedFile,
  ) => Promise<Outcome<Uint8Array, FileAbsent | FileAltered, FileNamed> | SignatureRefused | Refused<SignersDiffer>>;
  /** Reads every file, one at a time, and then the notice, which is held to its form, to this release and to its own
   *  signature by the same key; and answers the first that is not as it should be. */
  readonly readAll: () => Promise<
    Outcome<null, FileAbsent | FileAltered | ReleaseMalformed, FileNamed> | SignatureRefused | Refused<SignersDiffer>
  >;
};

/** Which file a refusal is about, by its place in the release's folder. */
export type FileNamed = { readonly file: string };
/** The release has no such file, or it could not be had. */
export type FileAbsent = "file_absent";
/** The file is not the one the release's statement names: it has another digest or size. */
export type FileAltered = "file_altered";
/** The signatures are not all by one key. */
export type SignersDiffer = "signers_differ";
/** A file that says what the release is does not have its form, was written in a form this version does not know, or
 *  does not agree with another. */
export type ReleaseMalformed = "release_malformed";

/** What of a release is signed: the main program's script, the statement of every file, and the notice that a newer
 *  release is out. Each has a namespace of its own. */
// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
// canon:9ezbd8 — The fleet statement is signed separately, in its own namespace
export type Signed = "main" | "statement" | "notice";

/** A signature is not one that is accepted over this: it is no signature, was made for something else, by a key that is
 *  not trusted, or over other bytes. `why` is the code `found/signatures` gave. */
// canon:ga2tfk — The installer refuses a release that no key on its list signed
export type SignatureRefused = Refused<
  "signature_refused",
  {
    readonly of: Signed;
    readonly why: "malformed" | "wrong-namespace" | "unknown-key" | "bad-signature" | "crypto-unavailable";
  }
>;

/** Takes how a release's files are read, and the public keys a release may be signed by, and opens it: the statement is
 *  put together again from the release's own list and its signature checked over that; then the settings and the making
 *  are read, and held to it. The main program's script and the notice have signatures of their own, which are not looked
 *  at before `read` and `readAll`. By default the keys are `RELEASE_KEYS` of `found/signatures`. Never throws for what a file
 *  holds. */
// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
// canon:h0xddj — An installed copy only verifies a release's signature and carries no way to sign one
export const openRelease: (
  read: ReadFile,
  keys?: readonly string[],
) => Promise<
  | { readonly ok: true; readonly value: OpenRelease }
  | Refused<FileAbsent | FileAltered | ReleaseMalformed, FileNamed>
  | SignatureRefused
> = openReleaseImpl;

// ---- making a release ----

/** What a release says of itself to the teams, in the words of whoever cuts it: its version, as three whole numbers
 *  joined by dots, which is the one place the version is stated; its day; whether it mends a weakness; and its notes. */
// canon:r15hwp — There is one version and one authority for it, for the main program and every fleet member
export type ReleaseNotesGiven = {
  readonly version: string;
  readonly date: string;
  readonly security: boolean;
  readonly notes: { readonly members: string; readonly administrators: string; readonly must_do: string };
};

/** An image that stands in the public registry: its name, as `ImageToPublish` gives it; its digest there, `sha256:` and
 *  64 hexadecimal characters; and the digest of what it was built from, as `ImageToPublish` gave it then. */
export type PublishedImage = { readonly name: string; readonly digest: string; readonly builtFrom: Sha256Hex };

/** What a release is made from, beside the source.
 *
 *  `interface` is the folder of the built interface, whose first page is `index.html`. `list` is the signed list of AIs
 *  the release ships with, and `null` ships none, so that no listed AI is offered until a copy has fetched one.
 *  `service` is where Civicsmith's service of that list answers, `https://` and a host, with the public half of the key
 *  that test results are sealed to; with `null` no copy fetches a list or sends a result. `publishedAt` is the
 *  `https` address the release's folder is published at, with no slash at its end. `source` is what `sourceOf`
 *  answered, or `null` for a build to try things on, which no signature completes. */
// canon:cye777 — There is one release key; a development build reaches a test copy by a direct deploy, never by a signature
export type ReleaseGiven = {
  readonly notes: ReleaseNotesGiven;
  readonly interface: { readonly folder: string; readonly unknown: InterfaceSettings["unknown"] };
  readonly list: SignedList | null;
  readonly service: { readonly address: string; readonly resultsKey: string } | null;
  readonly publishedAt: string;
  readonly images: readonly PublishedImage[];
  readonly source: Source | null;
};

/** A release that nobody has signed: its files, and the exact bytes that each signature is over. */
export type Assembled = { readonly files: Files; readonly toSign: Readonly<Record<Signed, Uint8Array>> };

/** A field of what is given does not have its form; `field` names it, and is `given` where it is no such thing at all. An
 *  address has its form only as a reader of addresses writes it, with nobody's name in it; the images have theirs only
 *  where each is one there is, and there once. */
export type GivenMalformed = "given_malformed";
/** The list of AIs is not signed by a key this release accepts one by. */
export type ListRefused = "list_refused";
/** The interface's folder cannot be read, or has no `index.html`. */
export type InterfaceAbsent = "interface_absent";
/** A file of the interface has a name that a release cannot state; is a link, and so no file; stands under `api/` or
 *  `public/`, where the program answers by itself, or under `release/`, where the release puts files of its own; is a
 *  hidden file or a source map, which would be public in every copy; or is over the 25 MiB the platform serves. */
export type InterfaceFileUnfit = "interface_file_unfit";
/** An image has not been published; or the registry has no image for the platform containers run on under its digest. */
export type ImageUnpublished = "image_unpublished";
/** What an image is built from has changed since it was published; or the image in the registry says that it was built
 *  from something else. */
export type ImageStale = "image_stale";
/** The registry did not answer, so nothing is known. */
export type ImageUnread = "image_unread";
/** A program is bound to an entrypoint or a class that the program it names does not export. */
export type BindingUnmet = "binding_unmet";
/** The keyholder's own build refused it, since its code could reach into a container's files; or did not answer. */
export type KeyholderRefused = "keyholder_refused";

/** Why a release could not be made. */
export type AssemblyRefused =
  | Refused<GivenMalformed, { readonly field: string }>
  | Refused<ListRefused>
  | Refused<InterfaceAbsent>
  | Refused<InterfaceFileUnfit, FileNamed>
  | Refused<ImageUnpublished | ImageStale, { readonly image: string }>
  | Refused<BindingUnmet, { readonly program: ProgramName; readonly binding: string }>
  | Refused<KeyholderRefused, { readonly said: string }>
  | (WorkerRefused & { readonly program: string });

/** Makes a release from this checkout: every script bundled, the keyholder by its own package's build and no other way,
 *  the checker of a case and the program that keeps a team's copy put among the interface's files, and every file named
 *  in one statement. It signs nothing and reads no key. The same source and the same things given make the same files,
 *  byte for byte, in whatever folder the checkout stands. It writes nothing but a folder of its own in the machine's place for
 *  passing files, which it removes. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
// canon:gxvtft — The release key is usable only with Bob's approval, one approval per release, and sessions never sign
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export const assembleRelease: (
  given: ReleaseGiven,
) => Promise<{ readonly ok: true; readonly value: Assembled } | AssemblyRefused> = assembleReleaseImpl;

/** The state of a checkout whose commit the main line has: the commit. */
export type Source = { readonly commit: string };
/** Files of the checkout are not as its commit has them, or Git was told to look past a file; or a package installed in it
 *  is not the one its lock names, or was changed since it was unpacked. */
export type TreeChanged = "tree_changed";
/** The main line, as this checkout last fetched it, does not have the commit. */
export type NotOnMainLine = "not_on_main_line";
/** The interface's folder holds a file that the commit does not, so nothing shows that the commit makes it. */
export type InterfaceUnconfirmed = "interface_unconfirmed";
/** Git or pnpm did not answer, so nothing is known. */
export type SourceUnread = "source_unread";

/** Takes a folder of a checkout and that of the interface, and answers the commit the checkout stands at once it is shown
 *  that nothing in it is changed or added, that `origin/main` has the commit, that what is installed is what the lock
 *  names, and that the commit has every file of the interface. A package this repository patches is held to the lock
 *  alone, since pnpm can't tell its patch from another change. It fetches nothing. */
// canon:zpfv0m — A deploy verified is not a build serving: each step is read back, not believed
// canon:6p2xrn — A release is cut only from a fully passing main line
export const sourceOf: (
  folder: string,
  interfaceFolder: string,
) => Promise<Outcome<Source, TreeChanged | NotOnMainLine | InterfaceUnconfirmed | SourceUnread>> = sourceOfImpl;

/** The release was made from a source that nothing showed the main line to have. */
export type SourceUnconfirmed = "source_unconfirmed";
/** A signature that is accepted was accepted over changed bytes, for another use or by no key at all, so nothing that
 *  was checked here can be relied on. */
export type ControlFailed = "control_failed";

/** Takes a release's files with the three signatures made over what was to be signed, each as `ssh-keygen -Y sign`
 *  writes it, and answers the files that complete the release, to be put beside the others. Before it does, every file
 *  is read and held to the statement, each signature is accepted, and each is shown to be refused where it should be. */
// canon:6p2xrn — A release is cut only from a fully passing main line
// canon:gxvtft — The release key is usable only with Bob's approval, one approval per release, and sessions never sign
export const completeRelease: (
  read: ReadFile,
  signatures: Readonly<Record<Signed, string>>,
  keys?: readonly string[],
) => Promise<
  | { readonly ok: true; readonly value: Files }
  | Refused<FileAbsent | FileAltered | ReleaseMalformed, FileNamed>
  | Refused<SourceUnconfirmed | SignersDiffer>
  | Refused<ControlFailed, { readonly of: Signed }>
  | SignatureRefused
> = completeReleaseImpl;

/** Takes how a release's files are read, the place of everything its folder holds (`placesIn`) and the same release made
 *  again, and answers the places of the files that differ, that the first lacks or that the source does not make, in
 *  order: none where the release is exactly what the source makes. The three signatures, which no source makes, are not
 *  compared. */
// canon:zfq92v — A committed built artifact must be exactly what its source builds; a stale artifact fails and does not ship
export const staleFiles: (read: ReadFile, places: readonly string[], again: Assembled) => Promise<readonly string[]> =
  staleFilesImpl;

/** An image to be built and put in the public registry before a release that names it can be made: its name and its
 *  repository there; the folder it is built from, its Dockerfile in it, and its arguments; the digest of all that it is
 *  built from, that version included where the image states it; and the command that builds it, for the platform
 *  containers run on, with `builtFrom` written on it. Two builds of an image are not byte for byte the same, so an image is held to the digest the
 *  registry gives, and to `builtFrom` for what is in it. */
// canon:8fkk1v — The container images a release needs are published in a public registry at each release
export type ImageToPublish = {
  readonly name: string;
  readonly program: MemberName;
  readonly repository: string;
  readonly folder: string;
  readonly dockerfile: string;
  readonly arguments: Readonly<Record<string, string>>;
  readonly builtFrom: Sha256Hex;
  readonly command: readonly string[];
};

/** Takes a release's version, and answers every image to publish for it. */
export const imagesToPublish: (version: string) => Promise<readonly ImageToPublish[]> = imagesToPublishImpl;

/** Takes the records of published images and what reaches the network, and holds each to what the public registry answers:
 *  that it has the image under that digest, and that the image says it was built from what the record states. */
// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
export const readImages: (
  images: readonly PublishedImage[],
  fetch: (address: string, how: RequestInit) => Promise<Response>,
) => Promise<Outcome<null, ImageUnpublished | ImageStale | ImageUnread, { readonly image: string }>> = readImagesImpl;

/** Takes a folder, and answers how its files are read. */
export const filesIn: (folder: string) => ReadFile = filesInImpl;

/** Takes a folder, and answers the place of everything in it but folders, in order: a link is among them. */
export const placesIn: (folder: string) => Promise<readonly string[]> = placesInImpl;

/** Writes files into a folder, making the folders they need. */
export const writeFiles: (folder: string, files: Files) => Promise<void> = writeFilesImpl;

// ---- one Worker ----

/** A Worker as it is uploaded: its script, the modules beside it by the names the script imports, what the script
 *  exports, and the licences of others' code in it, `null` where it carries none. */
export type BuiltWorker = {
  readonly script: Uint8Array;
  readonly modules: readonly {
    readonly name: string;
    readonly kind: "module_wasm" | "module_data";
    readonly bytes: Uint8Array;
  }[];
  readonly exports: readonly string[];
  readonly licences: Uint8Array | null;
};

/** The source did not bundle; `said` is what the bundler said. */
export type BuildFailed = "build_failed";
/** The script imports what the platform would not have as it starts. */
export type ImportUnmet = "import_unmet";
/** The script holds a character outside ASCII that cannot be written another way without a change of meaning. */
export type ScriptNotAscii = "script_not_ascii";
/** The Worker is over the 64 MiB the platform takes. */
export type WorkerTooLarge = "worker_too_large";

/** Why a Worker could not be built. */
export type WorkerRefused =
  | Refused<BuildFailed, { readonly said: string }>
  | Refused<ImportUnmet, { readonly imports: readonly string[] }>
  | Refused<ScriptNotAscii, { readonly near: string }>
  | Refused<WorkerTooLarge, { readonly bytes: number }>;

/** Takes a Worker's entry, a file, and the compatibility flags it runs under, and bundles it by the one recipe every
 *  program of a release is bundled by. The script is ASCII throughout, since one other character makes the engine hold
 *  the whole of it at two bytes a character. The same source gives the same bytes in whatever folder it stands. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const buildWorker: (
  entry: string,
  flags: readonly string[],
) => Promise<{ readonly ok: true; readonly value: BuiltWorker } | WorkerRefused> = buildWorkerImpl;
