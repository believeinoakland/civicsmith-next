// The contract of `fleet/keyholder`: the one small program, in the team's own account, that can open the token of an
// AI provider's account. The main program names a connection and asks for a call; the keyholder adds the token, calls
// only the addresses its provider's row fixes, and streams the answer back. A token comes to it from the provider's
// own sign-in or from the browser of the person who enters it, at an address of the keyholder's own, and never through
// the main program. A provider is a row of data, and so is each door where one takes a key. By the same address it
// takes two keys that no connection holds: an API key for the installation's gateway, which it puts in Cloudflare's
// store and keeps nowhere; and the key of one test of an AI, which it holds for that test alone and adds to the
// tester's calls. Where a provider's own program runs for a member, the keyholder keeps that program's sign-in between
// its runs, takes the code its page gave, and is its one way to its provider. This module is what the main program
// imports, and the AI tester's Worker and the program host for their own doors: the rows, the requests and answers,
// and typed clients over the bindings they hold. It never reaches the program itself, whose entry is `src/worker.ts`,
// read by the bundler alone. Every refusal is a returned code, and nothing here carries a sentence a person reads.

import { keyholder as keyholderImpl } from "./src/client.ts";
import { workerConfiguration as workerConfigurationImpl } from "./src/configuration.ts";
import { keyDoors as keyDoorsImpl } from "./src/key-doors.ts";
import { keyholderLimits as keyholderLimitsImpl } from "./src/limits.ts";
import { programSignIns as programSignInsImpl } from "./src/program-client.ts";
import { programDoor as programDoorImpl, programReach as programReachImpl } from "./src/program-reach.ts";
import { providers as providersImpl } from "./src/providers.ts";
import { testCalls as testCallsImpl } from "./src/test-client.ts";

// ---- what a person is told first ----

/** What whoever connects through the keyholder is told before they do. */
export type KeyholderLimit =
  /** The keyholder is software Civicsmith wrote. */
  | "written-by-civicsmith"
  /** Whoever controls the team's hosting account could replace the keyholder with a program that reads tokens. */
  | "replaceable-by-hosting-account";

/** The keyholder's limits, in the order they are told. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const keyholderLimits: readonly KeyholderLimit[] = keyholderLimitsImpl;

// ---- names ----

declare const named: unique symbol;
/** A text that names one kind of thing, so that none can be passed for another. The main program takes one from its own
 *  store or a browser's address by a type assertion; the keyholder checks each as it enters. */
type Named<Kind extends string> = string & { readonly [named]: Kind };

/** The name the main program gives a connection, new for each account connected: 1 to 128 letters, digits, `-` or `_`.
 *  It is written in addresses, so it says nothing of whose account it is. */
export type ConnectionName = Named<"connection">;

/** What stands for a token that came and is not confirmed. */
export type Receipt = Named<"receipt">;

/** A provider's id, as its row has it. */
export type ProviderId = Named<"provider">;

/** The name of a route, as its provider's row has it. */
export type RouteName = Named<"route">;

/** The place of one key in the gateway's store, which is the alias the gateway knows it by: a word of small letters,
 *  `-`, and 32 hexadecimal digits drawn at random, so that no key a person named can be taken for one. */
export type StorePlace = Named<"place">;

/** A provider as the gateway names it in its addresses, one of the account's own custom providers among them: 1 to 100
 *  small letters, digits, `-` or `_`. */
export type GatewayProvider = Named<"gateway-provider">;

/** A door's id, as its row has it. */
export type KeyDoorId = Named<"key-door">;

/** The name of one test of an AI, new for each: 1 to 128 letters, digits, `-` or `_`. */
export type TestName = Named<"test">;

/** The name of a member's sign-in in a provider's own program, as the program host has it: 1 to 128 letters, digits, `-`
 *  or `_`. */
export type ProgramSignInName = Named<"program-sign-in">;

// ---- the providers ----

/** How a token comes to the keyholder: by the provider's own sign-in, or entered by the person who has it. */
export type TokenWay = "sign-in" | "entered";

/** One thing the main program may ask of a provider: its name, and the method and address it stands for. The address is
 *  whole and fixed; no part of it is the caller's. */
export type ProviderRoute = {
  readonly name: RouteName;
  readonly method: "GET" | "POST";
  readonly url: string;
};

/** What a provider asks of a sign-in's registration: `none`; a `client` id the team's installation is given; or
 *  `client-or-self`, where a person's own sign-in may also register the installation by itself. */
export type RegistrationNeed = "none" | "client" | "client-or-self";

/** A provider's sign-in, as data: OAuth's authorization code with PKCE, and the names and fixed values in which
 *  providers differ. */
export type ProviderSignIn = {
  readonly registration: RegistrationNeed;
  /** The page the person signs in on; the name it gives the address to return to; what is always sent to it; and whether
   *  it gives `state` back when the person declines. */
  readonly authorize: {
    readonly url: string;
    readonly returnParameter: string;
    readonly parameters: Readonly<Record<string, string>>;
    readonly declinedWithState: boolean;
  };
  /** Where the code is exchanged: how the request is written, what is always in it, and whether the answer is OAuth's
   *  (`tokens`) or one lasting `key`. */
  readonly exchange: {
    readonly url: string;
    readonly body: "form" | "json";
    readonly parameters: Readonly<Record<string, string>>;
    readonly gives: "tokens" | "key";
  };
  /** What is asked for, and the one scope without which the sign-in is of no use (`null` where none is named). */
  readonly scopes: readonly string[];
  readonly needs: string | null;
  /** How a token is renewed: what is always sent to the exchange's address; the provider's own codes, beside OAuth's
   *  `invalid_grant`, that mean the sign-in has ended; and for how long an unused sign-in may still be renewed, in
   *  milliseconds, where the provider says. `null` where its tokens are not renewed. */
  readonly renew: {
    readonly parameters: Readonly<Record<string, string>>;
    readonly endedCodes: readonly string[];
    readonly idleMs: number | null;
  } | null;
  /** Where a token is withdrawn, as RFC 7009 has it: the address itself, or the provider's published configuration that
   *  names it, on its own origin; `null` where the provider offers nothing. `apart` is whether the provider says that
   *  withdrawing one sign-in's token leaves the same person's other sign-ins as they are. */
  readonly revoke: (({ readonly at: string } | { readonly listedAt: string }) & { readonly apart: boolean }) | null;
  /** Who issues the ID token that says whose account it is, and where its keys are; `null` where none is asked for. */
  readonly identity: { readonly issuer: string; readonly keys: string } | null;
  /** How a sign-in registers the installation by itself: the client id that asks for it, the parameters that carry the
   *  installation's name and its host's id, the callback's parameter that brings the id issued, and the one address the
   *  provider returns to, which is on the person's own computer. `null` where it cannot. */
  readonly self: {
    readonly client: string;
    readonly nameParameter: string;
    readonly hostParameter: string;
    readonly issuedParameter: string;
    readonly returnTo: string;
  } | null;
};

/** A provider the keyholder serves: its id; the ways its token may come; the header a token travels in and what stands
 *  before it there; what may be asked of it; the names of the answer's headers that are given on; and its sign-in, where
 *  it has one. */
export type ProviderRow = {
  readonly id: ProviderId;
  readonly ways: readonly TokenWay[];
  readonly credential: { readonly header: string; readonly prefix: string };
  readonly routes: readonly ProviderRoute[];
  readonly answerHeaders: readonly string[];
  readonly signIn: ProviderSignIn | null;
};

/** The providers this build serves, the first being the reference. A provider is added by a row. A keyholder already
 *  installed may be another build: what it serves is what its `version` says. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const providers: readonly ProviderRow[] = providersImpl;

// ---- where a key is taken ----

/** A form in which an AI is asked, by the name of the adapter that writes it: OpenAI's Responses, the chat completions
 *  that most hosts take, or Anthropic's Messages. */
export type CallForm = "openai-responses" | "openai-chat" | "anthropic-messages";

/** Where a provider takes an API key, as data, by which a call made under that key is addressed through the gateway. No
 *  key passes by a door here: `beginKey` puts it in the gateway's store under `gateway`, and the gateway adds it.
 *
 *  - `gateway` is the provider as the gateway names it, in its addresses and in its store.
 *  - `custom` is what the account's gateway is told of a provider it doesn't know by itself, `null` for one it does. The
 *    installation tells it before a key is given for the door.
 *  - `forms` are the forms the provider takes there: each with its path after the gateway's own address for the
 *    provider, and the field that bounds the tokens an answer may take. In the chat form, where providers name it in two
 *    ways, it is the one the provider's pages give, `null` where they give none, so an answer there has no bound; in the
 *    other two it is the form's own. What a provider counts under it is the provider's: xAI's leaves out what the AI
 *    reasons, so an answer there may take more than was allowed it.
 *  - `conversation` is the header in which the provider requires a steady name for each conversation, `null` for one that
 *    doesn't.
 *
 *  A provider with a second address for another kind of account has a door for each. Every door is as the provider's
 *  pages and the gateway's say, and none was tried with a key: the first call by one is what proves it. */
export type KeyDoor = {
  readonly id: KeyDoorId;
  readonly gateway: GatewayProvider;
  readonly custom: { readonly slug: string; readonly name: string; readonly base: string } | null;
  readonly forms: readonly {
    readonly form: CallForm;
    readonly path: string;
    readonly bound: "max_output_tokens" | "max_tokens" | "max_completion_tokens" | null;
  }[];
  readonly conversation: string | null;
};

/** The doors this build knows. One is added by a row. A row says how a key is used there, and not whether a kind of
 *  account may be: that is for the list of AIs, which names the door of each plan it offers by key. */
// canon:69w1v3 — The assistant supports several AI providers, chosen by team, project and member; Anthropic is one of them
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export const keyDoors: readonly KeyDoor[] = keyDoorsImpl;

// ---- a connection ----

/** The connection's name is not in the form `ConnectionName` has. */
export type ConnectionMalformed = "connection-malformed";

/** What a connection's token is, and never the token, any part of it, its length or its digest: the provider; the way
 *  it came; when it was connected; when it was last renewed (`null` for never); and when it ends (`null` where the
 *  keyholder renews it, or the provider did not say). Instants are ISO 8601, in UTC. */
export type Held = {
  readonly provider: ProviderId;
  readonly way: TokenWay;
  readonly connectedAt: string;
  readonly renewedAt: string | null;
  readonly endsAt: string | null;
};

/** Where a connection stands: nothing is known of it; a token is awaited, or has come and is not confirmed; it is held;
 *  or the token held no longer serves, for the reason given, and the account is to be connected again. A connection
 *  being made again is `held` or `ended` until the new token is confirmed. */
export type ConnectionState =
  | { readonly state: "absent" }
  | { readonly state: "awaited" }
  | { readonly state: "held"; readonly held: Held }
  | { readonly state: "ended"; readonly provider: ProviderId; readonly why: ConnectionEnd };

/** Why a token held no longer serves. */
export type ConnectionEnd =
  /** The provider would not renew it: the person withdrew it there, the sign-in lapsed, or the provider no longer takes
   *  the registration that the person's own sign-in made. */
  | "sign-in-ended"
  /** It reached its end, and nothing renews it. */
  | "token-lapsed"
  /** What is held does not open: the keyholder's sealing key was changed. */
  | "token-unreadable";

// ---- connecting ----

/** The keyholder serves no such provider. */
export type ProviderUnknown = "provider-unknown";
/** The provider's token does not come that way. */
export type WayNotOffered = "way-not-offered";
/** The provider needs a registration that this installation was not given. */
export type NotRegistered = "not-registered";
/** The connection holds another provider's token. Another account is another connection. */
export type OtherProvider = "other-provider";

/** The form by which a person's own browser hands a secret to the keyholder: sent by `POST` to `action`, as a plain
 *  form, with the ticket under one name and then what the person gives under the other. The main program draws it, the
 *  ticket's field first, and never receives it. The ticket lets one thing be given to one connection, one place in the
 *  store or one test, once; it opens nothing. */
export type GiveForm = {
  readonly action: string;
  readonly ticket: string;
  readonly ticketField: string;
  readonly givenField: string;
};

/** A connection begun, which lapses at `lapsesAt`.
 *
 *  A sign-in gives the provider's page to open. It `returned`: the provider sends the browser back to the keyholder. Or
 *  `address-pasted`: the browser ends on an address on the person's own computer that shows nothing, and they give that
 *  whole address by the form.
 *
 *  `entered`: the person gives the token itself by the form.
 *
 *  Each way ends with the browser sent on to the main program's own address (`WorkerConfiguration.returnTo`), carrying
 *  what `Returned` says. */
export type Begun = {
  readonly ok: true;
  readonly lapsesAt: string;
} & (
  | { readonly way: "sign-in"; readonly page: string; readonly ends: "returned"; readonly give: null }
  | { readonly way: "sign-in"; readonly page: string; readonly ends: "address-pasted"; readonly give: GiveForm }
  | { readonly way: "entered"; readonly give: GiveForm }
);

/** What the browser brings to the main program, in the address's query: the connection (left out where the keyholder
 *  could not tell it, as when a provider does not say whose sign-in was declined), and either a `receipt` or a `refused` code. The token is not in use until the main program
 *  confirms the receipt, which it does only in the session of the person who began: so a person led into finishing
 *  someone else's sign-in connects nothing. */
export type Returned = {
  readonly connection?: ConnectionName;
} & ({ readonly receipt: Receipt } | { readonly refused: GiveCode });

/** Why nothing came of what the browser brought to the keyholder. Nothing is held of it. */
export type GiveCode =
  /** No connecting waits for it: the ticket is not one of the keyholder's, was used, or a later one took its place; or
   *  the connection was undone before the sign-in was finished. */
  | "ticket-unknown"
  /** The time to finish ran out. */
  | "ticket-lapsed"
  /** The person did not approve on the provider's page. */
  | "declined"
  /** What was given is not the address the provider sent the browser to. The ticket still serves. */
  | "address-unreadable"
  /** What was given cannot be a token, which is 8 to 8,192 letters, digits or signs of ASCII, with no space between them
   *  and no backslash. The ticket still serves. */
  | "token-malformed"
  /** The provider would not finish the sign-in: its code was wrong, used or late, or it no longer takes the registration
   *  an earlier sign-in of this connection made, in whose place the next sign-in makes another. */
  | "sign-in-refused"
  /** The person signed in without allowing what a call needs. */
  | "permission-not-given"
  /** The provider's word on whose account it is did not hold. */
  | "identity-not-proven"
  /** The sign-in is of another account than the one this connection holds, or held until its token ended. It can be told
   *  only where the provider's row has an `identity`, and while what is held of the first still opens. */
  | "other-account"
  | RegistrationRefused
  | ProviderUnavailable;

/** The provider does not take the registration this installation was given. It is the installation's to mend, not the
 *  person's. */
export type RegistrationRefused = "registration-refused";
/** The provider did not answer, or not in a way it documents. What is held stays held. */
export type ProviderUnavailable = "provider-unavailable";

/** No receipt of that kind waits: it was confirmed, lapsed, or is another connection's. */
export type ReceiptUnknown = "receipt-unknown";

/** What became with the provider of a token no longer used: it confirmed the token withdrawn; it could not be brought to
 *  confirm, so the person should withdraw it there; it offers no such thing to the keyholder, so likewise; or nothing was
 *  held. */
export type Withdrawal = "confirmed" | "not-confirmed" | "not-offered" | "nothing-held";

/** A connection undone. Whatever became of it with the provider, the keyholder holds nothing of it any more. */
export type Disconnected = {
  readonly ok: true;
  readonly withdrawn: Withdrawal;
};

// ---- a key for the gateway's store ----

/** A form for a key begun, which lapses at `lapsesAt`. It ends with the browser sent on to the main program's own
 *  address, carrying what `KeyReturned` says. */
export type KeyBegun = { readonly ok: true; readonly lapsesAt: string; readonly give: GiveForm };

/** What the browser brings to the main program, in the address's query, once a key was sent by a form: the place or the
 *  test it was for, and that it was `given` or a `refused` code. It is no proof that a key is there, since anyone may
 *  write an address: `keyHeld` tells of a place, and a test goes on by itself. A ticket that is not the keyholder's
 *  names neither, and comes as `Returned` has it, with no connection. */
export type KeyReturned = ({ readonly place: StorePlace } | { readonly test: TestName }) &
  ({ readonly given: "true" } | { readonly refused: KeyGiveCode });

/** Why nothing came of a key that was sent. */
export type KeyGiveCode =
  /** Nothing waits for it: the ticket was used, a later one took its place, or the test ended. */
  | "ticket-unknown"
  /** The time to send it ran out. */
  | "ticket-lapsed"
  /** What was given cannot be a key, by the rule tokens have. The ticket still serves. */
  | "token-malformed"
  /** The place holds a key already, and keeps it. */
  | "place-taken"
  /** The ticket still serves. */
  | StoreCode;

/** The place is not in the form `StorePlace` has. */
export type PlaceMalformed = "place-malformed";
/** The provider's name is not in the form `GatewayProvider` has. */
export type GatewayProviderMalformed = "gateway-provider-malformed";
/** This installation gave the keyholder no leave to use the store (`KEY_STORE`). */
export type StoreNotInstalled = "store-not-installed";

/** Why the store did not do what was asked. */
export type StoreCode =
  /** Cloudflare did not answer, or not in a way it documents. A key that was sent may be in the store: `keyHeld` tells. */
  | "store-unavailable"
  /** Cloudflare refused: the credential is ended or lacks leave, the gateway or store is not there, or the store is full.
   *  It is the installation's to mend. */
  | "store-refused";

// ---- the key of a test ----

/** How a test's calls carry its key: `Authorization: Bearer`, or `x-api-key`. */
export type TestCredential = "bearer" | "x-api-key";

/** The test's name is not in the form `TestName` has. */
export type TestMalformed = "test-malformed";
/** The address is not one a test's key may be bound to: `https`, whole, with a public host by name, and with no sign-in
 *  or fragment in it. An address by number is refused, and so is a name of a private network. */
export type AddressNotPublic = "address-not-public";
/** The test's key was given already. */
export type TestTaken = "test-taken";

/** Why a tester's call got no answer from the AI. Of the first three nothing was sent. */
export type TestCallCode =
  /** The key is still to be given. */
  | "key-awaited"
  /** No key is held for the test: none was given in time, the test ended, its tester was silent too long, or what is
   *  held no longer opens. */
  | "key-absent"
  /** The request is not a `POST` to the one address the key is bound to. */
  | "address-refused"
  /** The body is over 32 MiB. */
  | "body-too-large"
  /** The AI's address could not be reached, or broke off before it answered; or its name leads nowhere, or to a private
   *  address. For a name that leads to an address of Cloudflare's own, the platform's 409 is given on as an answer. */
  | "provider-unavailable";

/** The AI tester's door to the keyholder, by which its Worker sends the calls of one test. It reaches no connection,
 *  begins nothing, and is answered no key. No method throws. */
// canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type TestCalls = {
  /** Sends a request as it came, with the test's key added, and gives the AI's answer as it comes. Nothing else of
   *  either is changed, but that a credential in the request is dropped, the two sides may compress otherwise, and where
   *  the answer repeats the key `***` stands in its place. The key goes to the address it is bound to alone: no redirect
   *  is followed, a redirect being given on as the answer it is, and a name is looked up again for each request by the
   *  platform, which connects to no private address whatever the name says then. */
  readonly call: (
    test: TestName,
    request: Request,
  ) => Promise<{ readonly ok: true; readonly response: Response } | Refused<TestMalformed | TestCallCode> | Unanswered>;
  /** Says that the test goes on, and answers whether its key is held or still awaited. A key whose tester has neither
   *  called nor said so for half an hour is destroyed, as a test that was lost. */
  readonly goesOn: (
    test: TestName,
  ) => Promise<
    { readonly ok: true; readonly key: "held" | "awaited" } | Refused<TestMalformed | "key-absent"> | Unanswered
  >;
  /** Destroys the test's key, and closes the form open for it, as `endTest` does. */
  readonly end: (test: TestName) => Promise<{ readonly ok: true } | Refused<TestMalformed> | Unanswered>;
};

/** The tester's binding to the keyholder, as the platform gives a service binding to the entrypoint
 *  `workerConfiguration.testerEntrypoint`. */
export type TestCallsBinding = { fetch(request: Request): Promise<Response> };

/** The door behind `binding`. A tester with none has no keyholder: every method then answers `keyholder-absent`. */
export const testCalls: (binding: TestCallsBinding | null | undefined) => TestCalls = testCallsImpl;

// ---- the sign-ins of providers' own programs ----

/** A host a provider's own program may call by HTTPS: its name, or `*.` and a name for any host under it; and, where the
 *  host serves more than the program needs, the paths it may call: one path, or, ending in `/`, every path under it. */
export type ProgramReach = { readonly host: string; readonly paths?: readonly string[] };

/** Where each provider's own program may go, by the program's name in the program host's catalog. A program with no row
 *  goes nowhere. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const programReach: Readonly<Record<string, readonly ProgramReach[]>> = programReachImpl;

/** What opens one sign-in's files, presented by the program host with every request for them: the sign-in, a digest of
 *  the member it serves, and the secret that the main program keeps sealed to that member. None of the three is the
 *  provider's token, and the keyholder keeps only a digest of them together. */
// canon:g9d4dd — A member's own subscription serves only that member
export type ProgramSignInRef = {
  readonly signIn: ProgramSignInName;
  readonly member: string;
  readonly holder: string;
};

/**
 * The door a program's container is given, of which every request out of the container passes. The program host gives
 * the platform a binding to `workerConfiguration.programDoorEntrypoint`, whose `props` name the program (`{ program }`),
 * as the handler of the container's HTTPS to any host and of its HTTP to `host`; no code of the program host's is on the
 * way.
 *
 * An HTTPS request goes on as it came where `programReach` lets that program go, its redirect given back unfollowed, and
 * is else answered 403.
 *
 * At `http://host`, with the three parts of a `ProgramSignInRef` in the headers `signIn`, `member` and `holder`, the
 * container is given and gives the sign-in's files, which only the program itself ever reads:
 *
 * - `GET files` lists the places of the files kept, one to a line, each under the program's home folder.
 * - `GET file?path=` gives one of them.
 * - `POST files`, a multipart form of files, each named by its place, keeps them in place of those kept before. It
 *   answers `{ "ok": true }`, or `{ "ok": false, "code": "files-not-whole" }` and keeps those before, where one is empty or
 *   not written to its end, or one kept before is gone.
 * - `POST code` gives the code the person gave by the form, with a carriage return after it, once.
 *
 * A ref that is not the sign-in's own, one of another program's, and a sign-in that was ended or never begun are answered 404 alike, as is what is not there.
 */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const programDoor: {
  readonly host: string;
  readonly files: string;
  readonly file: string;
  readonly code: string;
  readonly headers: { readonly signIn: string; readonly member: string; readonly holder: string };
} = programDoorImpl;

/** The sign-in's name, or the digest or secret beside it, is not in the form it has: the name as `ProgramSignInName`, the others 1 to 512 letters, digits, `-` or `_`. */
export type ProgramSignInMalformed = "program-sign-in-malformed";
/** `programReach` has no such program. */
export type ProgramUnknown = "program-unknown";
/** The keyholder keeps no such sign-in: it was ended, lapsed, or never begun. */
export type ProgramSignInAbsent = "program-sign-in-absent";

/** What the browser brings to the main program, in the address's query, once a code was sent by the form of a sign-in in
 *  a provider's own program: the sign-in, and that it was `given` or a `refused` code. It is no proof that a code is
 *  there, since anyone may write an address: finishing the sign-in tells. `token-malformed` here is a code that is not 1
 *  to 8,192 letters, digits or signs of ASCII with no space between them. */
export type ProgramReturned = { readonly signIn: ProgramSignInName } & (
  | { readonly given: "true" }
  | { readonly refused: Extract<GiveCode, "ticket-unknown" | "ticket-lapsed" | "token-malformed"> }
);

/** The program host's door to the keyholder. It is answered no file and no code. No method throws. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type ProgramSignIns = {
  /** Begins to keep a sign-in, before its program is started. With `code`, it gives the form by which the person's own
   *  browser hands over the code, or token, that the provider's page gives them. A sign-in of which no files were kept
   *  within 15 minutes lapses by itself. One begun again is begun anew, and what was kept of it is erased. */
  readonly begin: (
    request: ProgramSignInRef & { readonly program: string; readonly code: boolean },
  ) => Promise<
    | { readonly ok: true; readonly give: GiveForm | null }
    | Refused<ProgramSignInMalformed | ProgramUnknown>
    | Unanswered
  >;
  /** Whether a code was given and not yet taken by the program, and whether files are kept. */
  readonly state: (
    signIn: ProgramSignInName,
  ) => Promise<
    | { readonly ok: true; readonly code: boolean; readonly files: boolean }
    | Refused<ProgramSignInMalformed | ProgramSignInAbsent>
    | Unanswered
  >;
  /** Erases all that is kept of a sign-in; nothing given for it afterwards is kept. One that is not there answers alike. */
  // canon:9wkf8f — The member can disconnect at any time
  readonly end: (
    signIn: ProgramSignInName,
  ) => Promise<{ readonly ok: true } | Refused<ProgramSignInMalformed> | Unanswered>;
};

/** The door behind `binding`, a service binding to `workerConfiguration.programSignInsEntrypoint`. A program host with
 *  none has no keyholder: every method then answers `keyholder-absent`. */
export const programSignIns: (binding: KeyholderBinding | null | undefined) => ProgramSignIns = programSignInsImpl;

// ---- calling ----

/** A call: the connection whose token pays, a route by its name in the provider's row, and the request's body as JSON
 *  text, `null` for none. */
export type ProviderCall = {
  readonly connection: ConnectionName;
  readonly route: RouteName;
  readonly body: string | null;
};

/** The provider's own answer, as it comes, a refusal of the provider's among them: its status, those of its headers the
 *  row names, and its body, streamed. No header that could carry a credential is given on. Should a header or the body
 *  hold the token, plainly or escaped as JSON escapes it, `***` stands in its place. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type ProviderAnswer = {
  readonly ok: true;
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: ReadableStream<Uint8Array> | null;
};

/** Why a call got no answer from the provider. */
export type CallCode =
  /** The connection holds no token. */
  | "not-connected"
  | ConnectionEnd
  /** The provider's row has no such route. */
  | "route-not-offered"
  /** The route takes a body and none was given, or the other way about. */
  | "body-mismatch"
  /** The body is over 32 MiB. */
  | "body-too-large"
  /** The provider sent the call on to another address, which is never followed. */
  | "provider-redirected"
  | RegistrationRefused
  | ProviderUnavailable;

// ---- what any request may be answered with ----

/** The names of what an installation sets for the keyholder. */
export type SettingName =
  | "ADDRESS"
  | "CLIENT_SECRETS"
  | "CONNECTIONS"
  | "KEY_STORE"
  | "KEY_STORE_TOKEN"
  | "PLACES"
  | "PROGRAM_SIGN_INS"
  | "REGISTRATIONS"
  | "RETURN_TO"
  | "SEALING_KEY"
  | "TEST_KEYS";

/** Why a request brought no answer to what was asked. */
export type Unanswered =
  /** This copy has no keyholder: the caller holds no binding to one. */
  | { readonly ok: false; readonly code: "keyholder-absent" }
  /** The keyholder did not answer: the call failed before an answer came (`status` null), or the platform answered in
   *  its place, with that status. Asking again may succeed; of a call, the provider may have been reached. */
  | { readonly ok: false; readonly code: "keyholder-unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract: a keyholder of another build, most likely. */
  | { readonly ok: false; readonly code: "answer-unreadable" }
  /** The keyholder knows no such request, or does not take it in this form: `field` names the first part found wrong,
   *  `null` for the request as a whole. It and the main program are of builds whose requests differ. */
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  | {
      readonly ok: false;
      readonly code: "request-unknown";
      readonly field: string | null;
      readonly build: string | null;
    }
  /** The keyholder was installed without this setting, or with one it cannot use. */
  | { readonly ok: false; readonly code: "not-installed"; readonly setting: SettingName };

/** A refusal: its code, and nothing done. */
export type Refused<Code extends string> = { readonly ok: false; readonly code: Code };

/** What a running keyholder says of itself: its build, as it was installed (`null` when it was given none); each provider
 *  it serves, with the ways this installation can take its token; and whether it can put a key in the gateway's store. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type KeyholderVersion = {
  readonly ok: true;
  readonly build: string | null;
  readonly providers: readonly { readonly id: ProviderId; readonly ways: readonly TokenWay[] }[];
  readonly keyStore: boolean;
};

// ---- the client the main program uses ----

/** The main program's binding to the keyholder, as the platform gives a service binding to the entrypoint
 *  `workerConfiguration` names. */
export type KeyholderBinding = {
  fetch(url: string, init: { method: string; headers: Record<string, string>; body: string }): Promise<Response>;
};

/** The keyholder, called. Every method answers a value and none throws. No answer of any holds a token, a sign-in's
 *  code, or anything either could be worked out from. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type Keyholder = {
  /** Which build answers, and what it serves. */
  readonly version: () => Promise<KeyholderVersion | Unanswered>;

  /** Begins to connect an account, or to connect it again: a token already held serves until the new one is confirmed.
   *  One begun earlier for the same connection lapses, and a token it brought is dropped as `confirm` says. */
  readonly begin: (request: {
    readonly connection: ConnectionName;
    readonly provider: ProviderId;
    readonly way: TokenWay;
  }) => Promise<
    Begun | Refused<ConnectionMalformed | ProviderUnknown | WayNotOffered | NotRegistered | OtherProvider> | Unanswered
  >;

  /** Takes the receipt the browser brought, puts the token it stands for in use in place of any held before, and answers
   *  what is held, and what became of the token `replaced`. A token not confirmed within 15 minutes is dropped. One
   *  dropped or replaced is withdrawn with its provider where that can be done without ending one in use; where it cannot,
   *  a replaced one is `left`, to lapse as its provider has it. */
  readonly confirm: (request: {
    readonly connection: ConnectionName;
    readonly receipt: Receipt;
  }) => Promise<
    | { readonly ok: true; readonly held: Held; readonly replaced: Withdrawal | "left" }
    | Refused<ConnectionMalformed | ReceiptUnknown>
    | Unanswered
  >;

  /** Where a connection stands, without asking the provider. */
  readonly state: (
    connection: ConnectionName,
  ) => Promise<({ readonly ok: true } & ConnectionState) | Refused<ConnectionMalformed> | Unanswered>;

  /** Makes a call with a connection's token. The token is renewed first where its end is near, and once more where the
   *  provider does not take it; a sign-in left unused is renewed in time by the keyholder itself. The provider's answer
   *  is given as it comes, never tried again but for that. */
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  readonly call: (
    request: ProviderCall,
  ) => Promise<ProviderAnswer | Refused<ConnectionMalformed | CallCode> | Unanswered>;

  /** Erases a connection, and all that was being done to make it, then asks the provider to withdraw its token. */
  // canon:9wkf8f — The member can disconnect at any time
  readonly disconnect: (
    connection: ConnectionName,
  ) => Promise<Disconnected | Refused<ConnectionMalformed> | Unanswered>;

  /** Begins the giving of an API key to the gateway's store: the form by which the browser of the person who has the key
   *  sends it, to be kept at `place` as a key of the gateway's `provider`. The keyholder passes it to Cloudflare as it
   *  comes and keeps nothing of it. Nothing is put in the store before the form is sent, and a form not sent within 15
   *  minutes lapses by itself. A place takes one key. */
  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  readonly beginKey: (request: {
    readonly place: StorePlace;
    readonly provider: GatewayProvider;
  }) => Promise<KeyBegun | Refused<PlaceMalformed | GatewayProviderMalformed | StoreNotInstalled> | Unanswered>;

  /** Whether the gateway has a key at a place, one entered in Cloudflare's own dashboard under that alias among them. */
  readonly keyHeld: (
    place: StorePlace,
  ) => Promise<
    { readonly ok: true; readonly held: boolean } | Refused<PlaceMalformed | StoreNotInstalled | StoreCode> | Unanswered
  >;

  /** Empties a place in the gateway and in the store. One that is empty answers alike. A form still open for it may bring
   *  a key afterwards, until it lapses. */
  readonly dropKey: (
    place: StorePlace,
  ) => Promise<{ readonly ok: true } | Refused<PlaceMalformed | StoreNotInstalled | StoreCode> | Unanswered>;

  /** Begins the giving of the key for one test, bound from now to the one address the test's calls go to and to how they
   *  carry it. The key is kept, sealed, from when it is given until the test ends (`endTest`, or the tester's own `end`),
   *  its tester falls silent for half an hour, or 26 hours have passed; then it is destroyed. One not given within 15
   *  minutes is awaited no more. Asked again while the key is awaited, it begins anew and the earlier form lapses. */
  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  readonly beginTest: (request: {
    readonly test: TestName;
    readonly address: string;
    readonly credential: TestCredential;
  }) => Promise<KeyBegun | Refused<TestMalformed | AddressNotPublic | TestTaken> | Unanswered>;

  /** Destroys a test's key, and closes the form open for it, so that none is given by it. It keeps no memory of the test:
   *  `beginTest` asked afterwards begins it anew, as a start that failed and is tried again needs. */
  readonly endTest: (test: TestName) => Promise<{ readonly ok: true } | Refused<TestMalformed> | Unanswered>;
};

/** The keyholder behind `binding`. A copy with none has no binding: every method then answers `keyholder-absent`. */
export const keyholder: (binding: KeyholderBinding | null | undefined) => Keyholder = keyholderImpl;

// ---- what an installation gives the keyholder ----

/** A provider's registration, as the `REGISTRATIONS` setting gives it: a `client` id the provider issued to this
 *  installation, whose registered return address is `ADDRESS` followed by `returnPath` and the provider's id; or `self`,
 *  by which each person's sign-in registers the installation under `name`. That registration serves the same connection's
 *  later sign-ins until the provider no longer takes it or the connection is undone. */
export type Registration =
  { readonly by: "client"; readonly client: string } | { readonly by: "self"; readonly name: string };

/** Where the installation's gateway and the account's Secrets Store are, as the `KEY_STORE` setting gives it. None of it
 *  is secret. */
export type KeyStoreAt = { readonly account: string; readonly gateway: string; readonly store: string };

/** What an installation of the keyholder sets.
 *
 *  Secrets, each a secret of the keyholder's own Worker and bound to nothing else: `sealingKey`, 32 random characters or
 *  more; `clientSecrets`, a JSON object of client secrets by provider, only where a provider issued one; and
 *  `keyStoreToken`, the credential below.
 *
 *  Settings: `address`, the keyholder's own public `https` origin; `returnTo`, the main program's address to which a
 *  browser is sent on; `registrations`, a JSON object of `Registration` by provider; `keyStore`, a `KeyStoreAt` as JSON;
 *  `version`, the build. `keyStore` and `keyStoreToken` are given both or neither: with neither, no key is put in the
 *  gateway's store and all else works.
 *
 *  `connections` binds the Durable Object class `connectionClass`, `testKeys` the class `testKeyClass`, `places` the
 *  class `placeClass`, which stores nothing and sees that a place is given one key at a time, and `programSignIns` the
 *  class `programSignInClass`. The main program's binding names the entrypoint `entrypoint`, and the AI tester's
 *  `testerEntrypoint`. The program host has a binding to `programSignInsEntrypoint`, and one for each program to
 *  `programDoorEntrypoint`, whose `props` name the program. Nothing outside the account can reach any of them, and the
 *  public address reaches only what a browser brings. `invocationLogs` is off, since the
 *  platform's own log of requests would keep the addresses browsers return to. `compatibilityFlags` are set, so that a
 *  name in the team's own zone is called as anyone would call it, and not at the server behind it.
 *
 *  `keyStoreToken` is a token of the account's own (not a person's) with two permissions, the least Cloudflare has for
 *  this: `Individual AI Gateway Write` for the one gateway `keyStore` names, and `Secrets Store Write`, which cannot be
 *  narrowed to one store or secret. It can read no secret, make no call through the gateway and deploy nothing. Whoever
 *  took it could replace or delete any secret in the account's store, change or delete that gateway, and read what its
 *  logs hold. So it is given to the keyholder alone, the main program can reach through the keyholder only places it
 *  drew itself, and what calls say is kept out of the gateway's logs. Without it a key would pass through the main
 *  program, or be entered in Cloudflare's dashboard, which stays open to a team that will not give it.
 *
 *  What Cloudflare's secrets do here, and do not. They keep the sealing key: encrypted, shown to nobody once set, given
 *  only to this program. They keep a pasted API key, which the gateway itself adds to each call. They cannot keep the
 *  tokens of connections: each secret is bound to a program by a deployment, and the account's store holds 100, while
 *  these tokens are one for each person and some change every hour; nor a test's key, which the tester could then read;
 *  nor the files a provider's own program keeps its sign-in in, which it writes anew as it renews it.
 *  So each is kept sealed under that key in the keyholder's own storage, and is in the open only in its memory, while it
 *  is used. Whoever can deploy to the account could deploy a program that is given the key: that is the second of
 *  `keyholderLimits`. With the key changed or lost no token opens, and each account is connected again. An erased token
 *  or test's key stays, still sealed, in the platform's own recovery copies of the storage for up to 30 days. */
export type WorkerConfiguration = {
  readonly entrypoint: string;
  readonly connections: "CONNECTIONS";
  readonly connectionClass: string;
  readonly testerEntrypoint: string;
  readonly testKeys: "TEST_KEYS";
  readonly testKeyClass: string;
  readonly places: "PLACES";
  readonly placeClass: string;
  readonly programSignInsEntrypoint: string;
  readonly programDoorEntrypoint: string;
  readonly programSignIns: "PROGRAM_SIGN_INS";
  readonly programSignInClass: string;
  readonly sealingKey: "SEALING_KEY";
  readonly clientSecrets: "CLIENT_SECRETS";
  readonly address: "ADDRESS";
  readonly returnTo: "RETURN_TO";
  readonly returnPath: string;
  readonly registrations: "REGISTRATIONS";
  readonly keyStore: "KEY_STORE";
  readonly keyStoreToken: "KEY_STORE_TOKEN";
  readonly version: "VERSION";
  readonly invocationLogs: false;
  readonly compatibilityFlags: readonly string[];
};

/** The keyholder's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const workerConfiguration: WorkerConfiguration = workerConfigurationImpl;
