// The contract of `fleet/provider-programs`: AI providers' own programs, run unmodified for the members who sign in to
// them. It is a part of the keyholder, which bundles it, starts the programs and is the only one that can reach them.
// The main program uses the first half of this module: the catalog, and a client over its binding to the keyholder. The
// last two sections are the keyholder's own. Each sign-in has a container of its own. The provider's token stays with
// the provider's program there: between runs the keyholder keeps the files the program has it in, and while it runs the
// keyholder is its one way to its provider. This package passes references to a sign-in, and neither opens those files
// nor carries a request that has the token in it. A program is sent a text and answers with a text: its own tools, its
// reach to files and its reach to any host but its provider's are off. Every refusal is a returned code. Nothing here
// carries a sentence of Civicsmith's that a person reads; a provider's own words are carried as they were read.

import * as client from "./src/client.ts";
import * as handler from "./src/handler.ts";
import * as programs from "./src/programs.ts";
import * as reach from "./src/reach.ts";
import * as wire from "./src/wire.ts";

// ---- the binding ----

/** An answer's body as it arrives: a platform `ReadableStream` of bytes, as far as the client uses one. */
export interface AnswerBody {
  getReader(): {
    read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array | undefined }>;
    cancel(): Promise<void>;
  };
}

/** A caller's one service binding to the keyholder (`entrypoint` of `workerConfiguration` in `fleet/keyholder`), as the
 *  platform gives it; the caller passes it in. The main program and the assistant's worker have one. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export interface ProgramsBinding {
  fetch(
    url: string,
    init: { method: string; body?: string },
  ): Promise<{ readonly status: number; readonly body: AnswerBody | null; json(): Promise<unknown> }>;
}

/** Why the client has no answer of the keyholder's to give. "Worker" in these codes is the keyholder's. */
export type Unanswered =
  /** This instance has no keyholder: the caller holds no binding to one. */
  | { readonly ok: false; readonly code: "worker-absent" }
  /** No keyholder answered: the call failed before an answer came back (`status` null), or the platform answered in the
   *  keyholder's place, with that HTTP status. */
  | { readonly ok: false; readonly code: "worker-unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract: a keyholder of another build, most likely. */
  | { readonly ok: false; readonly code: "answer-unreadable" }
  /** The keyholder answers no such method and path: it and the main program are of builds whose requests differ. */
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
 *  back; the page sends their browser on to an address on their own computer that shows nothing, which they bring back
 *  whole; or the page is all there is, and the program learns of it by itself. */
export type SignInEnd = "code-shown" | "code-pasted" | "address-pasted" | "page-only";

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
 *  where it is taken from the provider when the image is built; how its sign-in ends, `null` where the program has none
 *  that can be done from another machine; whether it can be given a key in place of a sign-in (`openKey`), which is said
 *  only of a key that starts the program and is taken by no model's address, and of Claude Code, whose provider lets no
 *  way of signing in to it be taken away; whether a call must name a model, and whether it may; the longest prompt and
 *  instructions it takes together, in bytes of UTF-8; whether its answer comes in pieces as it is made, or whole at its
 *  end; whether it states the tokens used; how its tools are off; how far its sign-in, or its key where it has no other
 *  way, its answers and its switches are known; and the provider's `words` that a member is shown before they connect,
 *  none where what was read of its terms leaves no doubt. Every program has a sign-in or takes a key. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export interface ProgramFacts {
  readonly program: ProgramId;
  readonly provider: string;
  readonly name: string;
  readonly version: string | null;
  readonly signInEnds: SignInEnd | null;
  readonly takesKey: boolean;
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

/** The most the keyholder takes and how long it waits: characters of a member's name and of a version; characters of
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

/** The form by which a person's own browser hands a secret to the keyholder: sent by `POST` to `action`, as a plain
 *  form, with the ticket under one name and then what the person gives under the other. The main program draws it, the
 *  ticket's field first, and never receives it. The ticket lets one thing be given to one sign-in, connection, place in
 *  the store or test, once; it opens nothing. */
export type GiveForm = {
  readonly action: string;
  readonly ticket: string;
  readonly ticketField: string;
  readonly givenField: string;
};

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

/** A sign-in as each call presents it. `member` is whom it serves, as the caller names them: the keyholder keeps only a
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
  /** There is no such sign-in, it is another member's, or the holder is not its own: the keyholder does not say which. */
  // canon:g9d4dd — A member's own subscription serves only that member
  | "sign-in-unknown"
  /** The request is not in the shape this contract states, or a text in it is not one the keyholder takes: the member, the
   *  holder or a version is empty or longer than `programLimits` allows; the prompt is empty; or a model's name is longer than allowed, begins with anything but a letter or a digit, or holds
   *  anything but letters, digits and `_ . : / @ + [ ] -`. */
  | "request-malformed"
  /** The keyholder was not installed whole: a setting it needs is missing, or it was given no containers. It keeps the
   *  sign-ins, and no program is run without it. */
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
 *  hands the code or the address the page gives them to the keyholder, where it gives one (`code-pasted`,
 *  `address-pasted`); and when the sign-in lapses,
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

/** A key begun to be given: the form by which the person's own browser hands it to the keyholder, and when that lapses,
 *  an ISO 8601 instant. The key stands in place of a sign-in from then on: it is kept, lent to the program alone while it
 *  runs, and named by `signIn` and `holder` as a sign-in is. No caller takes it from them. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export interface KeyOpened {
  readonly ok: true;
  readonly signIn: SignInId;
  readonly holder: Holder;
  readonly give: GiveForm;
  readonly lapses: string;
}

/** Why a key was not begun to be given. */
export type OpenKeyCode =
  | Exclude<RefCode, "sign-in-unknown">
  | Exclude<RunCode, "busy">
  /** The program connects in another way than the one asked for: by `ProgramFacts`, it has no sign-in, or takes no key. */
  | "way-not-offered";

/** Why a sign-in was not opened. */
export type OpenCode =
  | OpenKeyCode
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
  /** This sign-in ends with what the form brings, a code, an address or a key, and none was given yet. */
  | "code-needed"
  /** The request carried a code. A code is taken by the keyholder's form alone. It was sent nowhere. */
  | "code-by-form"
  /** The provider refused: the code is wrong or used, or the member did not approve. The sign-in is gone. A key is not
   *  judged here. */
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
 *  hold the sign-in as good until the member ends it there, as it does a key until they withdraw it. */
export interface SignedOut {
  readonly ok: true;
  readonly programSignedOut: boolean;
}

// ---- which build answers ----

/** What a running keyholder says of these programs: its build; those whose images it was installed with, each with the
 *  version it holds; and whether it was itself installed whole, its containers among it, without which none runs. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface ProgramsVersion {
  readonly ok: true;
  readonly worker: "provider-programs";
  readonly build: string | null;
  readonly installed: readonly { readonly program: ProgramId; readonly version: string }[];
  readonly keyholder: boolean;
}

// ---- the client ----

/** The keyholder's running of these programs, as the main program calls it. No method throws. */
export interface ProviderPrograms {
  /** Which build answers and which programs it can run. It wakes no container. */
  version(): Promise<ProgramsVersion | Unanswered>;

  /** Starts the named program in a container of its own and begins its provider's sign-in for the member. The member
   *  signs in on the provider's page, in whatever browser they have: no browser is needed where the program runs. Before
   *  this is asked, the member has been told the keyholder's limits (`keyholderLimits` of `fleet/keyholder`). */
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  // canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
  openSignIn(request: {
    readonly program: ProgramId;
    readonly member: string;
  }): Promise<SignInOpened | Refused<OpenCode> | Unanswered>;

  /** Starts the named program in a container of its own, ready for the key by which its provider lets it run without a
   *  sign-in. `finishSignIn` ends it once the key was given by the form. Whether the key is good shows at the first answer:
   *  nothing is asked of the provider before. */
  // canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  openKey(request: {
    readonly program: ProgramId;
    readonly member: string;
  }): Promise<KeyOpened | Refused<OpenKeyCode> | Unanswered>;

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

  /** Ends a sign-in whose holder is gone, as once the member it served was deactivated: an answer under way ends, and
   *  what was kept of the sign-in is destroyed, with the promise `SignedOut` makes of when. It takes what names the
   *  sign-in and the member it served, which open nothing. The program's own sign-out is not run, since without the
   *  holder nothing can show it the sign-in, so the provider may hold it as good until the member ends it there. While
   *  the holder is kept, `signOut` is what is asked. */
  // canon:szpcqh — A member is never deleted
  forget(named: Pick<SignInRef, "signIn" | "member">): Promise<{ readonly ok: true } | Refused<RefCode> | Unanswered>;
}

/** The programs behind `binding`. An instance without a keyholder has no binding: every method then answers
 *  `worker-absent`. */
export const providerPrograms: (binding: ProgramsBinding | null | undefined) => ProviderPrograms =
  client.providerPrograms;

// ---- a program's way out ----

/** A host a program may call by HTTPS: its name, or `*.` and a name for any host under it; and, where the host serves
 *  more than the program needs, the paths it may call: one path, or, ending in `/`, every path under it. */
export interface ProgramReach {
  readonly host: string;
  readonly paths?: readonly string[];
}

/** Where each program may go, by its name in the catalog. The keyholder judges each request by it; a program with no row
 *  goes nowhere. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const programReach: Readonly<Record<string, readonly ProgramReach[]>> = reach.programReach;

/**
 * The names of the one door of a program's container, through which every request out of it passes. The keyholder serves
 * it, and no other code is on the way.
 *
 * An HTTPS request goes on as it came where `programReach` lets that program go, its redirect given back unfollowed, and
 * is else answered 403.
 *
 * At `http://host`, with the sign-in, the digest of its member and its holder in the headers `signIn`, `member` and
 * `holder`, the container is given and gives the sign-in's files, which only the program itself ever reads:
 *
 * - `GET files` lists the places of the files kept, one to a line, each under the program's home folder.
 * - `GET file?path=` gives one of them.
 * - `POST files`, a multipart form of files, each named by its place, keeps them in place of those kept before. It
 *   answers `{ "ok": true }`, or `{ "ok": false, "code": "files-not-whole" }` and keeps those before, where one is empty or
 *   not written to its end, or one kept before is gone.
 * - `POST code` gives the code the person gave by the form, with a carriage return after it, once.
 *
 * What is not the sign-in's own, one of another program's, and a sign-in that was ended or never begun are answered 404
 * alike, as is what is not there.
 */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const programDoor: {
  readonly host: string;
  readonly files: string;
  readonly file: string;
  readonly code: string;
  readonly headers: { readonly signIn: string; readonly member: string; readonly holder: string };
} = reach.programDoor;

// ---- what the keyholder runs ----

/** What a request out of a container is given to: an entrypoint of the keyholder's own. */
export interface ContainerDoor {
  fetch(request: Request): Promise<Response>;
}

/** The platform's container of a Durable Object, as far as it is used here. What the platform offers that would run a
 *  command in it, copy its disk or start it from a copy is left out. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export interface Machine {
  readonly running: boolean;
  /** The images installed, by the programs' names. */
  readonly images: Readonly<Record<string, string>>;
  start(options: {
    readonly image: string;
    readonly enableInternet: false;
    readonly env: Readonly<Record<string, string>>;
    readonly instance: { readonly vcpu: number; readonly memoryMib: number; readonly diskMb: number };
  }): void;
  monitor(): Promise<void>;
  destroy(): Promise<void>;
  getTcpPort(port: number): {
    fetch(
      url: string,
      init: { readonly method: string; readonly headers: Record<string, string>; readonly body: string },
    ): Promise<Response>;
  };
  interceptOutboundHttp(host: string, door: ContainerDoor): Promise<void>;
  interceptOutboundHttps(host: string, door: ContainerDoor): Promise<void>;
  setInactivityTimeout(ms: number): Promise<void>;
}

/** The storage of a Durable Object, as far as it is used here. */
export interface RunStorage {
  get<Value>(key: string): Promise<Value | undefined>;
  put(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<boolean>;
  deleteAll(): Promise<void>;
  setAlarm(at: number): Promise<void>;
  deleteAlarm(): Promise<void>;
}

/** Why the keyholder did not do what was asked of what it keeps: it was not installed whole, or it may do it later. */
export type KeepingCode = "keyholder-missing" | "container-unavailable";

/** What names a sign-in to what the keyholder keeps of it, and opens its files: the sign-in, a digest of the member it
 *  serves, and the holder. None of the three is the provider's token. */
// canon:g9d4dd — A member's own subscription serves only that member
export interface SignInKept {
  readonly signIn: SignInId;
  readonly member: string;
  readonly holder: Holder;
}

/** What the keyholder keeps of the sign-ins, as what runs their programs may ask of it. It answers no file and no code.
 *  No method throws. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export interface SignInKeeping {
  /** Begins to keep a sign-in, before its program is started. With `code`, it gives the form by which the person's own
   *  browser hands over the code, or token, that the provider's page gives them. A sign-in of which no files were kept
   *  within 15 minutes lapses by itself. One begun again is begun anew, and what was kept of it is erased. */
  begin(
    request: SignInKept & { readonly program: ProgramId; readonly code: boolean },
  ): Promise<{ readonly ok: true; readonly give: GiveForm | null } | Refused<KeepingCode>>;
  /** Whether a code was given and not yet taken by the program, and whether files are kept; or that nothing is kept of
   *  the sign-in: it was ended, lapsed, or never begun. */
  state(
    signIn: SignInId,
  ): Promise<
    { readonly ok: true; readonly code: boolean; readonly files: boolean } | Refused<KeepingCode | "sign-in-absent">
  >;
  /** Erases all that is kept of a sign-in; nothing given for it afterwards is kept. One that is not there answers alike. */
  // canon:9wkf8f — The member can disconnect at any time
  end(signIn: SignInId): Promise<{ readonly ok: true } | Refused<KeepingCode>>;
}

/** What one sign-in's object is handed. `door` is null where the keyholder was not installed whole; `programs` is the
 *  installation's own text, a JSON object of each installed program's version. */
export interface ProgramRunDeps {
  readonly storage: RunStorage;
  readonly machine: Machine | undefined;
  readonly door: (program: ProgramId) => ContainerDoor | null;
  readonly keeping: SignInKeeping;
  readonly programs: string | undefined;
  readonly now: () => number;
  /** Waits so long; when `over` is aborted, nobody waits any more, and no timer stays. */
  readonly wait: (ms: number, over?: AbortSignal) => Promise<void>;
  readonly random: (bytes: number) => Uint8Array;
  /** Keeps work going after the request that began it is gone. */
  readonly later: (work: Promise<unknown>) => void;
}

/** One sign-in and the container its program runs in: what its object answers, and what it does when its alarm fires. */
export interface ProgramRun {
  fetch(request: Request): Promise<Response>;
  alarm(): Promise<void>;
}

/** Runs one sign-in's program in the object that is its own. The keyholder alone calls it, in an object that nothing but
 *  `answerPrograms` reaches. An installation has a container application for that object, of the scheduling policy
 *  `durable-object`, whose images are named by their programs. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const programRun: (deps: ProgramRunDeps) => ProgramRun = handler.programRun;

/** The host that `providerPrograms` names in every request, by which the keyholder tells them from its own client's. */
export const programsHost: string = wire.PROGRAMS_HOST;

/** What the door of `ProviderPrograms` is handed: the build; what finds out whether the keyholder was installed whole,
 *  its containers among it, asked only for the version; the text of `ProgramRunDeps.programs`; and what sends a request
 *  to the object of the sign-in named, null where there are none. */
export interface ProgramsDoorDeps {
  readonly build: string | null;
  readonly whole: () => Promise<boolean>;
  readonly programs: string | undefined;
  readonly random: (bytes: number) => Uint8Array;
  readonly reach: ((signIn: string, request: Request) => Promise<Response>) | null;
}

/** Answers one request of the client's, having checked it before any object is reached. */
export const answerPrograms: (deps: ProgramsDoorDeps, request: Request) => Promise<Response> = handler.answerPrograms;

/** What the images are built from, as files and folders of this package, for the release of the keyholder alone: the
 *  program host, and the locks with the hashes of the programs that others publish. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export const imageSources: readonly string[] = programs.imageSources;
