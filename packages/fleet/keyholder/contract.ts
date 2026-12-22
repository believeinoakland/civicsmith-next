// The contract of `fleet/keyholder`: the one small program, in the team's own account, that can open the token of an AI
// provider's account. The main program names a connection and asks for a call; the keyholder adds the token, calls only
// the addresses its provider's row fixes, and streams the answer back. A token comes to it from the provider's own
// sign-in or from the browser of the person who enters it, at an address of the keyholder's own, and never through the
// main program. A provider is a row of data. This module is what the main program imports: the rows, the requests and
// answers, and a typed client over the binding it holds. It never reaches the program itself, whose entry is
// `src/worker.ts`, read by the bundler alone. Every refusal is a returned code, and nothing here carries a sentence a
// person reads.

import { keyholder as keyholderImpl } from "./src/client.ts";
import { workerConfiguration as workerConfigurationImpl } from "./src/configuration.ts";
import { keyholderLimits as keyholderLimitsImpl } from "./src/limits.ts";
import { providers as providersImpl } from "./src/providers.ts";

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
 *  ticket's field first, and never receives it. The ticket lets one thing be given to one connection, once; it opens nothing. */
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
export type SettingName = "ADDRESS" | "CLIENT_SECRETS" | "CONNECTIONS" | "REGISTRATIONS" | "RETURN_TO" | "SEALING_KEY";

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

/** What a running keyholder says of itself: its build, as it was installed (`null` when it was given none), and each
 *  provider it serves, with the ways this installation can take its token. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type KeyholderVersion = {
  readonly ok: true;
  readonly build: string | null;
  readonly providers: readonly { readonly id: ProviderId; readonly ways: readonly TokenWay[] }[];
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

/** What an installation of the keyholder sets.
 *
 *  Secrets, each a secret of the keyholder's own Worker and bound to nothing else: `sealingKey`, 32 random characters or
 *  more; and `clientSecrets`, a JSON object of client secrets by provider, only where a provider issued one.
 *
 *  Settings: `address`, the keyholder's own public `https` origin; `returnTo`, the main program's address to which a
 *  browser is sent on; `registrations`, a JSON object of `Registration` by provider; `version`, the build.
 *
 *  `connections` binds the Durable Object class `connectionClass`. The main program's binding names the entrypoint
 *  `entrypoint`, which nothing outside the account can reach; the public address reaches only what a browser brings.
 *  `invocationLogs` is off, since the platform's own log of requests would keep the addresses browsers return to.
 *
 *  What Cloudflare's secrets do here, and do not. They keep the sealing key: encrypted, shown to nobody once set, given
 *  only to this program. They cannot keep the tokens: a program can read a secret and not write one, so writing them
 *  would take a credential to the account's API that may write every secret; each secret is bound to a program by a
 *  deployment; and the account's store holds 100. These tokens are one for each person, and some change every hour. So
 *  each is kept sealed under that key in the keyholder's own storage, and is in the open only in its memory, while it
 *  is used. Whoever can deploy to the account could deploy a program that is given the key: that is the second of
 *  `keyholderLimits`. With the key changed or lost no token opens, and each account is connected again. An erased token
 *  stays, still sealed, in the platform's own recovery copies of the storage for up to 30 days. */
export type WorkerConfiguration = {
  readonly entrypoint: string;
  readonly connections: "CONNECTIONS";
  readonly connectionClass: string;
  readonly sealingKey: "SEALING_KEY";
  readonly clientSecrets: "CLIENT_SECRETS";
  readonly address: "ADDRESS";
  readonly returnTo: "RETURN_TO";
  readonly returnPath: string;
  readonly registrations: "REGISTRATIONS";
  readonly version: "VERSION";
  readonly invocationLogs: false;
};

/** The keyholder's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const workerConfiguration: WorkerConfiguration = workerConfigurationImpl;
