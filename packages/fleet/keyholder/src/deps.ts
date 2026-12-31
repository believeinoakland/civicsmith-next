// What the keyholder's code is handed by the program that runs it: its settings, the connections' own objects, the
// network, the clock and randomness. The code under test is given others.

import type {
  ConnectionEnd,
  ConnectionName,
  ConnectionState,
  Disconnected,
  GiveCode,
  Held,
  KeyGiveCode,
  KeyStoreAt,
  LastingGiveCode,
  LastingKeyAbsent,
  NotRegistered,
  OtherProvider,
  ProgramSignInName,
  ProviderId,
  ProviderRow,
  ProviderUnavailable,
  ProviderUnknown,
  Receipt,
  ReceiptUnknown,
  Refused,
  Registration,
  RegistrationRefused,
  SettingName,
  StorePlace,
  TestCallCode,
  TestCredential,
  TestName,
  TestTaken,
  TokenWay,
  WayNotOffered,
  Withdrawal,
} from "../contract.ts";
import type { Bytes, Sealer } from "./seal.ts";
import type { Fields } from "./wire.ts";

/** A provider's registration, with the secret it was issued, where it was. */
export type Registered = Registration & { readonly secret: string | null };

export type Settings = {
  /** The keyholder's own public origin. */
  readonly address: string;
  /** Where a browser is sent on to, in the main program. */
  readonly returnTo: string;
  readonly registrations: ReadonlyMap<string, Registered>;
  /** The installation's account and gateway, or `null` where it has no gateway. The key to them is the team's
   *  (`LastingKeyObject`). */
  readonly keyStore: KeyStoreAt | null;
  readonly sealer: Sealer;
};

/** The settings, or the first of them that is missing or cannot be used. */
export type Installed =
  | { readonly ok: true; readonly settings: Settings }
  | { readonly ok: false; readonly code: "not-installed"; readonly setting: SettingName };

/** What the browser brought: the parameters the provider returned it with, to the return address of the provider named;
 *  or what the person gave by the form. */
export type Brought =
  | { readonly by: "return"; readonly provider: ProviderId; readonly parameters: Readonly<Record<string, string>> }
  | { readonly by: "form"; readonly given: string };

/** A connecting begun, as the connection's own object answers it. */
export type Opened = {
  readonly ok: true;
  readonly ticket: string;
  readonly lapsesAt: string;
  readonly page: string | null;
  readonly ends: "returned" | "address-pasted" | null;
};

/** A token to call with, still sealed. `serial` changes with every token a connection is given. */
export type Lent = {
  readonly ok: true;
  readonly provider: ProviderId;
  readonly access: string;
  readonly serial: string;
  readonly renewable: boolean;
};

export type LendCode = "not-connected" | ConnectionEnd | RegistrationRefused | ProviderUnavailable;

/** One connection, which keeps its own secrets. No answer of it holds one opened: what is lent is opened only by the
 *  code that makes the call. */
export type ConnectionObject = {
  begin(
    connection: ConnectionName,
    provider: ProviderId,
    way: TokenWay,
  ): Promise<Opened | Refused<ProviderUnknown | WayNotOffered | NotRegistered | OtherProvider>>;
  finish(
    connection: ConnectionName,
    ticket: string,
    brought: Brought,
  ): Promise<{ readonly ok: true; readonly receipt: Receipt } | Refused<GiveCode>>;
  confirm(
    connection: ConnectionName,
    receipt: Receipt,
  ): Promise<
    { readonly ok: true; readonly held: Held; readonly replaced: Withdrawal | "left" } | Refused<ReceiptUnknown>
  >;
  state(connection: ConnectionName): Promise<ConnectionState>;
  /** Lends the token, renewed first where its end is near, or where the provider did not take the one of the serial
   *  `untaken`. */
  lend(connection: ConnectionName, untaken: string | null): Promise<Lent | Refused<LendCode>>;
  disconnect(connection: ConnectionName): Promise<Disconnected>;
};

/** A test's key to call with, still sealed, and how the call carries it. */
export type TestLent = { readonly ok: true; readonly sealed: string; readonly credential: TestCredential };

/** The key of one test, kept by an object of its own. No answer of it holds the key opened. */
export type TestKeyObject = {
  begin(
    test: TestName,
    address: string,
    credential: TestCredential,
  ): Promise<{ readonly ok: true; readonly ticket: string; readonly lapsesAt: string } | Refused<TestTaken>>;
  give(
    test: TestName,
    ticket: string,
    key: string,
  ): Promise<{ readonly ok: true } | Refused<"ticket-unknown" | "ticket-lapsed" | "token-malformed">>;
  /** Lends the key for one request, by its method and address. */
  lend(
    method: string,
    address: string,
  ): Promise<TestLent | Refused<Extract<TestCallCode, "key-awaited" | "key-absent" | "address-refused">>>;
  goesOn(): Promise<{ readonly ok: true; readonly key: "held" | "awaited" } | Refused<"key-absent">>;
  end(): Promise<void>;
};

/** One place in the gateway's store, as keys are given to it. It keeps nothing. `ticket` is what the form's ticket says. */
export type PlaceObject = {
  give(ticket: Fields, key: string): Promise<{ readonly ok: true } | Refused<KeyGiveCode>>;
};

/** Where the team's key to its Cloudflare account stands, as its object answers it: `LastingKeyState` without its name. */
export type LastingKeyStanding =
  | { readonly state: "none" }
  | {
      readonly state: "held";
      readonly since: string;
      readonly endsAt: string | null;
      readonly gateways: "every" | "one";
    }
  | { readonly state: "ended"; readonly why: "refused" | "lapsed" | "unreadable" };

/** The team's one key to its own Cloudflare account, kept by an object of its own. No answer of it holds the key opened. */
export type LastingKeyObject = {
  /** Makes the ticket of a form for it. One made earlier serves no more; the key held serves on. */
  begin(): Promise<{ readonly ticket: string; readonly lapsesAt: string }>;
  /** Tries a key that came by a form, and keeps it in place of the one before. */
  give(ticket: string, key: string): Promise<{ readonly ok: true } | Refused<LastingGiveCode>>;
  state(): Promise<LastingKeyStanding>;
  /** Lends the key, still sealed. `serial` changes with every key that is given. */
  lend(): Promise<{ readonly ok: true; readonly sealed: string; readonly serial: string } | Refused<LastingKeyAbsent>>;
  /** Asks Cloudflare whether the key of a serial has ended, once it took it for no key, and answers whether that is so. */
  doubt(serial: string): Promise<boolean>;
  /** Forgets the key and any form begun for one. */
  drop(): Promise<void>;
};

/** One sign-in in a provider's own program, kept by an object of its own. `owner` is a digest of all that opens its files.
 *  What it answers is still sealed. */
export type ProgramSignInObject = {
  begin(signIn: ProgramSignInName, owner: string, takesCode: boolean): Promise<{ readonly ticket: string | null }>;
  give(
    signIn: ProgramSignInName,
    ticket: string,
    code: string,
  ): Promise<{ readonly ok: true } | Refused<"ticket-unknown" | "ticket-lapsed" | "token-malformed">>;
  /** Whether a code waits to be taken and whether files are kept, or `null` for a sign-in that is not there. */
  state(): Promise<{ readonly code: boolean; readonly files: boolean } | null>;
  /** The code, given once, or `null`. */
  takeCode(owner: string): Promise<string | null>;
  /** The files, `sealed` being `null` before any were kept, or `null` for a sign-in that is not this owner's. */
  lend(owner: string): Promise<{ readonly sealed: string | null } | null>;
  /** Keeps files in place of those before, and says whether there was a sign-in of this owner's to keep them for. */
  keep(owner: string, sealed: string): Promise<boolean>;
  end(): Promise<void>;
};

/** What reaching anything outside takes. */
export type Outside = {
  readonly fetch: (request: Request) => Promise<Response>;
  /** A signal that aborts after so many milliseconds. */
  readonly limit: (ms: number) => AbortSignal;
  readonly now: () => number;
};

/** What the code of one connection's object is handed. */
export type ConnectionDeps = Outside & {
  readonly providers: readonly ProviderRow[];
  readonly settings: Settings;
  readonly random: (length: number) => Bytes;
  /** Keeps a promise running after the request that began it is gone. */
  readonly later: (work: Promise<unknown>) => void;
};

/** What the code that answers requests is handed. */
export type Deps = {
  readonly providers: readonly ProviderRow[];
  readonly installed: Installed;
  readonly build: string | null;
  readonly connection: (name: ConnectionName) => ConnectionObject;
  readonly testKey: (name: TestName) => TestKeyObject;
  readonly place: (name: StorePlace) => PlaceObject;
  readonly lastingKey: () => LastingKeyObject;
  readonly programSignIn: (name: ProgramSignInName) => ProgramSignInObject;
} & Outside;
