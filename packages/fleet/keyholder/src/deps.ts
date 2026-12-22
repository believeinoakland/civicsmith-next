// What the keyholder's code is handed by the program that runs it: its settings, the connections' own objects, the
// network, the clock and randomness. The code under test is given others.

import type {
  ConnectionEnd,
  ConnectionName,
  ConnectionState,
  Disconnected,
  GiveCode,
  Held,
  NotRegistered,
  OtherProvider,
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
  TokenWay,
  WayNotOffered,
  Withdrawal,
} from "../contract.ts";
import type { Bytes, Sealer } from "./seal.ts";

/** A provider's registration, with the secret it was issued, where it was. */
export type Registered = Registration & { readonly secret: string | null };

export type Settings = {
  /** The keyholder's own public origin. */
  readonly address: string;
  /** Where a browser is sent on to, in the main program. */
  readonly returnTo: string;
  readonly registrations: ReadonlyMap<string, Registered>;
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

/** What reaching a provider's sign-in takes. */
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
  readonly fetch: (request: Request) => Promise<Response>;
};
