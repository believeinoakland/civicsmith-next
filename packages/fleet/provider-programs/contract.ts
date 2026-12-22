// The contract of `fleet/provider-programs`: AI providers' own programs, run unmodified for the members who sign in to
// them, as the main program uses them. Each sign-in has a container of its own. The provider's token stays with the
// provider's program there: between runs the keyholder keeps the files the program has it in, and while it runs the
// keyholder is its one way to its provider. This package passes references to a sign-in, and neither opens those files
// nor carries a request that has the token in it. A program is sent a text and answers with a text: its own tools, its
// reach to files and its reach to any host but its provider's are off. Every refusal is a returned code. Nothing here
// carries a sentence of Civicsmith's that a person reads; a provider's own words are carried as they were read.

import type { GiveForm } from "@civicsmith/fleet-keyholder";
import * as client from "./src/client.ts";
import * as configuration from "./src/configuration.ts";
import * as programs from "./src/programs.ts";

// ---- the binding ----

/** An answer's body as it arrives: a platform `ReadableStream` of bytes, as far as the client uses one. */
export interface AnswerBody {
  getReader(): {
    read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array | undefined }>;
    cancel(): Promise<void>;
  };
}

/** The main program's service binding to the worker, as the platform gives it; the caller passes it in. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export interface ProgramsBinding {
  fetch(
    url: string,
    init: { method: string; body?: string },
  ): Promise<{ readonly status: number; readonly body: AnswerBody | null; json(): Promise<unknown> }>;
}

/** Why the client has no answer of the worker's to give. */
export type Unanswered =
  /** This instance has no such worker: the caller holds no binding to one. */
  | { readonly ok: false; readonly code: "worker-absent" }
  /** No worker answered: the call failed before an answer came back (`status` null), or the platform answered in the
   *  worker's place, with that HTTP status. */
  | { readonly ok: false; readonly code: "worker-unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract: a worker of another build, most likely. */
  | { readonly ok: false; readonly code: "answer-unreadable" }
  /** The worker answers no such method and path: it and the main program are of builds whose requests differ. */
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  | { readonly ok: false; readonly code: "route-unknown"; readonly build: string | null };

/** A refusal: its code, and nothing done. */
export interface Refused<Code extends string> {
  readonly ok: false;
  readonly code: Code;
}

// ---- the programs ----

/** Makes one kind of id distinct from another, and from any other text. */
declare const kind: unique symbol;

/** Names one program: the `program` of a row of `programCatalog`, where a caller finds it. A program added later is a
 *  row, and changes no type. */
export type ProgramId = string & { readonly [kind]: "ProgramId" };

/** How a sign-in ends: the provider's page asks for the code Civicsmith shows; the page gives a code the member brings
 *  back; or the page is all there is, and the program learns of it by itself. */
export type SignInEnd = "code-shown" | "code-pasted" | "page-only";

/** How a program's own tools are off: it offers none to the model; it offers some and refuses every use of them; or no
 *  switch of its own is known. Under all three a use that shows in what the program reports ends the answer, and the
 *  program is held in a container with nothing of the team's in it, whose only way out is to its provider. */
export type ToolsOff = "none-offered" | "uses-refused" | "container-only";

/** How far something is known without an account: the unmodified program was run against a stand-in for its provider;
 *  the provider's own documents or published package say it; or others report it. None is a sign-in with an account. */
export type Known = "run" | "read" | "reported";

/** Words of a provider's own that leave it in doubt whether its plan may be used so: the words as they stand, the page
 *  they are on, and the day they were read. They are a quotation, and are shown as one. */
export interface ProviderWords {
  readonly text: string;
  readonly page: string;
  readonly read: string;
}

/** One program: whose it is and its name, which are the provider's own words; the version the images here hold, `null`
 *  where it is taken from the provider when the image is built; how its sign-in ends; whether a call must name a
 *  model, and whether it may; the longest prompt and instructions it takes together, in bytes of UTF-8; whether its answer comes in pieces
 *  as it is made, or whole at its end; whether it states the tokens used; how its tools are off; how far its sign-in,
 *  its answers and its switches are known; and the provider's `words` that a member is shown before they connect, none
 *  where what was read of its terms leaves no doubt. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export interface ProgramFacts {
  readonly program: ProgramId;
  readonly provider: string;
  readonly name: string;
  readonly version: string | null;
  readonly signInEnds: SignInEnd;
  readonly modelNeeded: boolean;
  readonly modelTaken: boolean;
  readonly promptBytes: number;
  readonly inPieces: boolean;
  readonly statesUse: boolean;
  readonly toolsOff: ToolsOff;
  readonly known: { readonly signIn: Known; readonly answers: Known; readonly toolsOff: Known };
  readonly words: readonly ProviderWords[];
}

/** Every program there is an adapter for. One whose provider's own words plainly rule this use out is not among them.
 *  Whether an instance can run one is `version`'s to say: it runs none until its deployment names what it installed. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
// canon:69w1v3 — The assistant supports several AI providers, chosen by team, project and member; Anthropic is one of them
export const programCatalog: readonly ProgramFacts[] = programs.programCatalog;

/** The most the worker takes and how long it waits: characters of a member's name and of a version; characters of
 *  the code a provider's page gives, which the keyholder's form takes; bytes of a model's name; milliseconds a member has at most to finish a sign-in, an answer may take in all, a program may say nothing while it answers, and a container stays up unused. */
export interface ProgramLimits {
  readonly nameChars: number;
  readonly codeChars: number;
  readonly modelBytes: number;
  readonly signInMs: number;
  readonly answerMs: number;
  readonly silenceMs: number;
  readonly idleMs: number;
}

export const programLimits: ProgramLimits = programs.programLimits;

// ---- a member's sign-in ----

/** Names one sign-in. It opens nothing by itself. */
export type SignInId = string & { readonly [kind]: "SignInId" };

/**
 * What opens one sign-in, and the whole of what the main program holds of it. It is a secret, made here, that no
 * provider knows, and not the provider's token: what the program keeps is sealed under this and a key only the keyholder
 * holds, so neither opens it alone. The caller keeps it sealed to the member, as `keepSecret` of
 * `kernel/credentials` does, and destroys it when the sign-in ends.
 */
// canon:g9d4dd — A member's own subscription serves only that member
export type Holder = string & { readonly [kind]: "Holder" };

/** A sign-in as each call presents it. `member` is whom it serves, as the caller names them: the worker keeps only a
 *  digest of it, and shows it to no program or provider. */
export interface SignInRef {
  readonly signIn: SignInId;
  readonly member: string;
  readonly holder: Holder;
}

/** Takes a sign-in's three parts as the caller kept them and returns them as a call presents them, or `null` when one is
 *  in no form `openSignIn` gives or takes. It does not say whether there is such a sign-in. */
export const readSignInRef: (kept: {
  readonly signIn: string;
  readonly member: string;
  readonly holder: string;
}) => SignInRef | null = client.readSignInRef;

/** Why a sign-in was not reached. */
export type RefCode =
  /** There is no such sign-in, it is another member's, or the holder is not its own: the worker does not say which. */
  // canon:g9d4dd — A member's own subscription serves only that member
  | "sign-in-unknown"
  /** The request is not in the shape this contract states, or a text in it is not one the worker takes: the member, the
   *  holder or a version is empty or longer than `programLimits` allows; the prompt is empty; or a model's name is longer than allowed, begins with anything but a letter or a digit, or holds
   *  anything but letters, digits and `_ . : / @ + [ ] -`. */
  | "request-malformed"
  /** The worker was installed without its doors to the keyholder, or that keyholder was not itself installed whole. No
   *  program is run without it. */
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  | "keyholder-missing";

/** Why a program did not run. */
export type RunCode =
  /** No program of that name is in the catalog. */
  | "program-unknown"
  /** The program's image is not installed in this instance, or was installed with no version stated. */
  | "program-not-installed"
  /** The image holds another version of the program than the one installed is stated to be. Nothing was sent to it. */
  | "version-differs"
  /** No container could be had, or it ended before it answered, or the keyholder did not answer. The same call may
   *  succeed later. */
  | "container-unavailable"
  /** The program is answering for this sign-in already. It answers one call at a time. */
  | "busy";

/** The page the member opens; the code they type there, where the page asks for one; the form by which their own browser
 *  hands the code the page gives them to the keyholder, where it gives one (`code-pasted`); and when the sign-in lapses,
 *  an ISO 8601 instant. The page is the provider's own: a member reads its address before they open it. What the page
 *  gives may be the account's token itself, so no caller takes it from them. The form ends with the browser sent on to
 *  the main program's own address, carrying what `ProgramReturned` of `fleet/keyholder` says, under this `signIn`. */
export interface SignInOpened {
  readonly ok: true;
  readonly signIn: SignInId;
  readonly holder: Holder;
  readonly page: string;
  readonly codeToType: string | null;
  readonly give: GiveForm | null;
  readonly lapses: string;
}

/** Why a sign-in was not opened. */
export type OpenCode =
  | Exclude<RefCode, "sign-in-unknown">
  | Exclude<RunCode, "busy">
  /** The program gave no page to sign in on: its provider did not answer it, or it speaks in a way not known here. */
  | "no-sign-in-page";

/** The member is signed in, and what the program keeps of it is sealed. */
export interface SignedIn {
  readonly ok: true;
}

/** Why a sign-in did not end in one. */
export type FinishCode =
  | RefCode
  | RunCode
  /** The member has not finished on the provider's page yet. Asked again, it may have ended. */
  | "sign-in-waiting"
  /** This sign-in ends with a code from the provider's page, and none was given by the form yet. */
  | "code-needed"
  /** The request carried a code. A code is taken by the keyholder's form alone. It was sent nowhere. */
  | "code-by-form"
  /** The provider refused: the code is wrong or used, or the member did not approve. The sign-in is gone. */
  | "sign-in-refused"
  /** It was not finished in the time it had, or its container ended, or the provider accepted it and the keyholder did
   *  not keep what the program wrote of it. The sign-in is gone. */
  | "sign-in-lapsed"
  /** It was finished before. */
  | "sign-in-finished";

// ---- an answer ----

/** What a program is asked: what it is to do, the text it works on, and the model, by the provider's own name for it
 *  (`null` leaves the choice to the program). It is all the program is given. */
export interface Ask {
  readonly instructions: string;
  readonly prompt: string;
  readonly model: string | null;
}

/** The tokens the program says an answer took: all that went in, how much of that the provider had cached (`null` where
 *  it does not say), and what came out. */
export interface AnswerUse {
  readonly input: number;
  readonly cached: number | null;
  readonly output: number;
}

/** Why an answer that began did not end well. The text before it stands as what was said and is not a whole answer. */
export type AnswerFailure =
  /** The provider no longer honors the sign-in. The member signs in again. */
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  | "signed-out"
  /** The member's plan has reached a limit of the provider's. */
  | "plan-limit"
  /** The provider has no such model, or none for this plan. */
  | "model-refused"
  /** The model tried to use a tool of the program's, or the program offered it one it should not have. The program was
   *  ended there. */
  | "tool-tried"
  /** The answer took longer than `answerMs`, or the program was silent for `silenceMs`. */
  | "time-limit"
  /** The program ended without a whole answer, for a reason not known here. */
  | "program-failed"
  /** The container ended, or the call to it broke off, before the answer did; or the keyholder did not give the program
   *  its sign-in. */
  | "cut-off";

/** What an answer gives, in order: pieces of text, and one end. `whole` says whether the provider ended the answer by
 *  itself, and not at a length it or the program allows; it is `null` where the program does not say. `use` is `null` where the program states none. */
export type AnswerEvent =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "done"; readonly whole: boolean | null; readonly use: AnswerUse | null }
  | { readonly kind: "failed"; readonly code: AnswerFailure; readonly use: AnswerUse | null };

/** An answer under way. `events` gives its events once and always ends with `done` or `failed`; a reader who leaves
 *  early ends the program's work. */
export interface Answering {
  readonly ok: true;
  readonly version: string;
  readonly events: AsyncIterable<AnswerEvent>;
}

/** Why an answer did not begin. */
export type AskCode =
  | RefCode
  | RunCode
  /** The sign-in was not finished. */
  | "sign-in-open"
  /** The prompt and the instructions are together longer than the program takes. */
  | "prompt-too-long"
  /** The program needs a model named, and none was. */
  | "model-needed"
  /** The program takes no model by name (`modelTaken`), and one was named. */
  | "model-not-taken";

// ---- moving on, and the end ----

/** A sign-in as it stands: its program; whether it is still open with the provider, or signed in; the version its
 *  container runs, `null` while it is asleep; and whether it is answering. */
export interface Standing {
  readonly ok: true;
  readonly program: ProgramId;
  readonly state: "open" | "signed-in";
  readonly running: string | null;
  readonly answering: boolean;
}

/** The sign-in's container runs the version asked for. */
export interface Updated {
  readonly ok: true;
  readonly version: string;
}

/** The images installed here hold another version than the one asked for. Nothing was moved. */
export interface VersionNotInstalled {
  readonly ok: false;
  readonly code: "version-not-installed";
  readonly installed: string | null;
}

/** The sign-in is gone: its container is ended and what was kept of it is erased, at once or, should the keyholder not
 *  answer, as soon as it does; until then it is sealed and nobody can open it. `programSignedOut` says whether the
 *  program's own sign-out ran and ended well first; where it did not, or where the program has none, the provider may
 *  hold the sign-in as good until the member ends it there. */
export interface SignedOut {
  readonly ok: true;
  readonly programSignedOut: boolean;
}

// ---- which build answers ----

/** What a running worker says of itself: its build; the programs whose images it was installed with, each with the
 *  version it holds; and whether it was given its doors to the keyholder, for each of those programs too. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface ProgramsVersion {
  readonly ok: true;
  readonly worker: "provider-programs";
  readonly build: string | null;
  readonly installed: readonly { readonly program: ProgramId; readonly version: string }[];
  readonly keyholder: boolean;
}

// ---- the client ----

/** The worker as the main program calls it. No method throws. */
export interface ProviderPrograms {
  /** Which build answers and which programs it can run. It wakes no container. */
  version(): Promise<ProgramsVersion | Unanswered>;

  /** Starts the named program in a container of its own and begins its provider's sign-in for the member. The member
   *  signs in on the provider's page, in whatever browser they have: no browser is needed where the program runs. */
  // canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
  openSignIn(request: {
    readonly program: ProgramId;
    readonly member: string;
  }): Promise<SignInOpened | Refused<OpenCode> | Unanswered>;

  /** Ends a sign-in, once the member has approved, and given by the form the code the provider's page gave where it gives
   *  one; the caller asks again while the answer is `sign-in-waiting`. `code` is `null` or left out: a code given here is
   *  refused, since it would have come by the main program. */
  // canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
  finishSignIn(
    request: SignInRef & { readonly code?: string | null },
  ): Promise<SignedIn | Refused<FinishCode> | Unanswered>;

  /** Has the member's program answer. What it keeps of the sign-in goes to the keyholder as soon as the program changes
   *  it, and everything else it wrote, the prompt and the answer among it, is deleted when the answer ends. */
  ask(request: SignInRef & { readonly ask: Ask }): Promise<Answering | Refused<AskCode> | Unanswered>;

  /** How a sign-in stands. It wakes no container. */
  standing(ref: SignInRef): Promise<Standing | Refused<RefCode> | Unanswered>;

  /** Moves a sign-in's container to the version stated, which must be the one installed, keeping the sign-in. A
   *  container that is asleep starts on the installed version by itself. */
  update(
    request: SignInRef & { readonly version: string },
  ): Promise<Updated | VersionNotInstalled | Refused<RefCode | RunCode | "sign-in-open"> | Unanswered>;

  /** Ends a sign-in at any point, an answer under way included, and destroys what was kept of it. The state is
   *  destroyed whatever becomes of the program's own sign-out. */
  // canon:9wkf8f — The member can disconnect at any time
  signOut(ref: SignInRef): Promise<SignedOut | Refused<RefCode> | Unanswered>;
}

/** The worker behind `binding`. An instance without one has no binding: every method then answers `worker-absent`. */
export const providerPrograms: (binding: ProgramsBinding | null | undefined) => ProviderPrograms =
  client.providerPrograms;

// ---- what an installation gives the worker ----

/** What an installation of the worker sets. It has no secret of its own.
 *
 *  `signIns` binds the Durable Object class `signInClass`, which has SQLite storage and a container application of the
 *  scheduling policy `durable-object`, whose named images are the programs' names. `keyholder` is a service binding to the
 *  keyholder's `programSignInsEntrypoint`, and each of `doors` one to its `programDoorEntrypoint` whose `props` name the
 *  program; both names are `workerConfiguration`'s of `fleet/keyholder`. `programs` is a JSON object of each installed
 *  program's version, and `version` the build. With no `programs`, no program is offered. The worker has no public
 *  address, and `invocationLogs` is off. */
export interface ProgramsConfiguration {
  readonly signIns: "SIGN_INS";
  readonly signInClass: "SignIn";
  readonly keyholder: "KEYHOLDER";
  readonly doors: readonly { readonly program: ProgramId; readonly binding: string }[];
  readonly programs: "PROGRAMS";
  readonly version: "VERSION";
  readonly invocationLogs: false;
}

/** The worker's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const programsConfiguration: ProgramsConfiguration = configuration.programsConfiguration;
