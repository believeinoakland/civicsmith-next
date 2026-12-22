// One connection's own object: it begins and finishes its sign-ins, keeps its token sealed, renews it, and withdraws it.
// It opens a token only to renew or withdraw it; one it lends to a call leaves it sealed.

import type {
  ConnectionEnd,
  ConnectionState,
  GiveCode,
  Held,
  ProviderRow,
  ProviderSignIn,
  TokenWay,
} from "../contract.ts";
import { workerConfiguration } from "./configuration.ts";
import type { Brought, ConnectionDeps, ConnectionObject, LendCode, Registered } from "./deps.ts";
import { LAPSE_MS, RENEW_AHEAD_MS, RETRY_MS } from "./limits.ts";
import { base64url, digestOf } from "./seal.ts";
import { type Client, exchange, identify, isToken, pageOf, renew, type Tokens, withdraw } from "./sign-in.ts";

/** A connecting that waits for what the browser will bring. `client` is the id the sign-in was begun with, `null` where
 *  the provider asks for none or will issue one (`issuing`). */
type Awaited = {
  readonly provider: string;
  readonly way: TokenWay;
  readonly ticket: string;
  readonly verifier: string;
  readonly nonce: string;
  readonly client: string | null;
  readonly issuing: boolean;
  readonly returnTo: string;
  readonly ends: "returned" | "address-pasted" | null;
  readonly lapsesAt: number;
};

/** A token, sealed, with what is known of it. `rest` seals what no call needs: the renewing token, and the account's id
 *  with the provider. */
type Grant = {
  readonly provider: string;
  readonly way: TokenWay;
  readonly client: string | null;
  readonly access: string;
  readonly rest: string;
  readonly renews: boolean;
  readonly endsAt: number | null;
};
type Rest = { readonly refresh: string | null; readonly subject: string | null };

/** A token that came, until its receipt is confirmed or lapses. */
type Given = Grant & { readonly receipt: string; readonly lapsesAt: number };

/** The token in use. `serial` is new with each token; `retryAt` is when a renewal of the keyholder's own that failed is
 *  made again. */
type InUse = Grant & {
  readonly serial: string;
  readonly connectedAt: number;
  readonly renewedAt: number | null;
  readonly retryAt: number | null;
};

/** What is left of a connection whose token no longer serves: enough to make it again as the same one. */
type Ended = Pick<Grant, "provider" | "way" | "client"> & { readonly why: ConnectionEnd };

type Renewed = { readonly ok: true } | { readonly ok: false; readonly code: LendCode };

const iso = (ms: number): string => new Date(ms).toISOString();
const isoOrNull = (ms: number | null): string | null => (ms === null ? null : iso(ms));

/** Takes the object's own storage and its dependencies, and returns the connection kept there, with what its alarm
 *  does. One is made for each object, and lives as long as the object does. */
export function connectionOver(
  storage: DurableObjectStorage,
  deps: ConnectionDeps,
): ConnectionObject & { alarm(): Promise<void> } {
  const { settings, now, random, later } = deps;
  const { sealer } = settings;

  const awaited = () => storage.get<Awaited>("awaited");
  const given = () => storage.get<Given>("given");
  const inUse = () => storage.get<InUse>("in-use");
  const ended = () => storage.get<Ended>("ended");

  const rowOf = (provider: string): ProviderRow | undefined => deps.providers.find((row) => row.id === provider);
  const clientOf = ({ provider, client }: Pick<Grant, "provider" | "client">): Client => {
    const registered = settings.registrations.get(provider);
    // A secret belongs to the one client it was issued with, which may not be the one an older token was given to.
    const its = registered?.by === "client" && registered.client === client;
    return { id: client, secret: its ? registered.secret : null };
  };

  /** When an unused sign-in is next renewed, so that it does not lapse: halfway to the end its provider sets. */
  function dueAt(held: InUse): number | null {
    const idle = rowOf(held.provider)?.signIn?.renew?.idleMs ?? null;
    if (idle === null || !held.renews) return null;
    return held.retryAt ?? (held.renewedAt ?? held.connectedAt) + idle / 2;
  }

  async function setAlarm(): Promise<void> {
    const [waiting, came, held] = await Promise.all([awaited(), given(), inUse()]);
    const due = [waiting?.lapsesAt, came?.lapsesAt, held && dueAt(held)].filter((at) => typeof at === "number");
    if (due.length > 0) await storage.setAlarm(Math.min(...due));
    else await storage.deleteAlarm();
  }

  async function restOf(connection: string, grant: Grant): Promise<Rest | null> {
    const opened = await sealer.open(connection, "rest", grant.rest);
    return opened === null ? null : (JSON.parse(opened) as Rest);
  }

  async function sealedTokens(connection: string, tokens: Tokens, rest: Rest) {
    return {
      access: await sealer.seal(connection, "access", tokens.access),
      rest: await sealer.seal(connection, "rest", JSON.stringify(rest)),
      renews: rest.refresh !== null,
      endsAt: tokens.endsAt,
    };
  }

  /** Withdraws a sign-in's tokens: the one that renews, whose end is the others' too, or the only one there is. */
  const withdrawTokens = (signIn: ProviderSignIn, client: Client, refresh: string | null, access: string) =>
    withdraw(deps, signIn, client, refresh ?? access, refresh === null ? "access_token" : "refresh_token");

  /** Withdraws the token of a grant that is no longer kept. */
  async function withdrawGrant(connection: string, grant: Grant) {
    const signIn = rowOf(grant.provider)?.signIn;
    // An entered token was not issued to this installation, so it is not the installation's to withdraw.
    if (!signIn || grant.way === "entered") return "not-offered";
    const rest = await restOf(connection, grant);
    const access = await sealer.open(connection, "access", grant.access);
    if (rest === null || access === null) return "not-confirmed";
    return withdrawTokens(signIn, clientOf(grant), rest.refresh, access);
  }

  /** Keeps a token that came until its receipt is confirmed, and returns the receipt. */
  async function keep(
    connection: string,
    from: Pick<Grant, "provider" | "way" | "client">,
    tokens: Tokens,
    subject: string | null,
  ) {
    const receipt = base64url(random(24));
    const { provider, way, client } = from;
    const sealed = await sealedTokens(connection, tokens, { refresh: tokens.refresh, subject });
    const digest = await digestOf(receipt);
    await storage.put<Given>("given", {
      ...{ provider, way, client },
      ...sealed,
      receipt: digest,
      lapsesAt: now() + LAPSE_MS,
    });
    await setAlarm();
    return { ok: true, receipt } as const;
  }

  const refused = <Code extends string>(code: Code) => ({ ok: false, code }) as const;

  /** What the browser brought of a sign-in, as the provider's parameters; `null` where a pasted text is not the address
   *  the provider sent the browser to. */
  function parametersOf(waiting: Awaited, ticket: string, brought: Brought): Readonly<Record<string, string>> | null {
    if (brought.by === "return") return brought.parameters;
    // A long address copied out of a narrow window may come with its line breaks.
    const url = URL.parse(brought.given.replace(/\s+/g, ""));
    if (url === null || !URL.canParse(waiting.returnTo)) return null;
    const returnTo = new URL(waiting.returnTo);
    if (url.origin !== returnTo.origin || url.pathname !== returnTo.pathname) return null;
    const parameters = Object.fromEntries(url.searchParams);
    return parameters.state === ticket && ("code" in parameters || "error" in parameters) ? parameters : null;
  }

  /** Finishes a sign-in whose parameters came: exchanges its code, and proves what it gave. */
  async function finishSignIn(
    connection: string,
    waiting: Awaited,
    signIn: ProviderSignIn,
    parameters: Readonly<Record<string, string>>,
  ): Promise<{ readonly ok: true; readonly receipt: string } | { readonly ok: false; readonly code: GiveCode }> {
    if (parameters.error !== undefined) {
      return refused(parameters.error === "access_denied" ? "declined" : "sign-in-refused");
    }
    const code = parameters.code;
    const issued = signIn.self === null ? undefined : parameters[signIn.self.issuedParameter];
    const client = waiting.issuing ? (issued ?? null) : waiting.client;
    // A sign-in begun as one client is never finished as another.
    if (!code || (waiting.issuing && client === null) || (issued !== undefined && issued !== client)) {
      return refused("sign-in-refused");
    }
    const verifier = await sealer.open(connection, "verifier", waiting.verifier);
    if (verifier === null) return refused("ticket-lapsed");
    const as = clientOf({ provider: waiting.provider, client });
    const exchanged = await exchange(deps, signIn, as, { code, verifier, returnTo: waiting.returnTo });
    if (!exchanged.ok) return exchanged;
    const { tokens } = exchanged;

    const proven = await prove(connection, waiting, signIn, client, tokens);
    if (proven.ok) return keep(connection, { ...waiting, client }, tokens, proven.subject);
    later(withdrawTokens(signIn, as, tokens.refresh, tokens.access));
    return proven;
  }

  /** Whether what a sign-in gave serves this connection: a call's scope, and the same account as before. */
  async function prove(
    connection: string,
    waiting: Awaited,
    signIn: ProviderSignIn,
    client: string | null,
    tokens: Tokens,
  ) {
    // Scopes left out of the answer are those asked for, as OAuth has it.
    if (signIn.needs !== null && tokens.scopes !== null && !tokens.scopes.includes(signIn.needs)) {
      return refused("permission-not-given");
    }
    if (signIn.identity === null) return { ok: true, subject: null } as const;
    const identified = await identify(deps, signIn.identity, tokens.identity, client, waiting.nonce);
    if (!identified.ok) return identified;
    const held = await inUse();
    const before = held === undefined ? null : ((await restOf(connection, held))?.subject ?? null);
    return before !== null && before !== identified.subject ? refused("other-account") : identified;
  }

  /** The renewal under way, which every caller that needs one shares: a renewing token serves once. */
  let renewing: Promise<Renewed> | null = null;

  function renewOnce(connection: string): Promise<Renewed> {
    if (renewing === null) {
      renewing = renewNow(connection).finally(() => {
        renewing = null;
      });
      // The provider has replaced the old token by the time it answers, so the caller's leaving must not lose the new.
      later(renewing.catch(() => undefined));
    }
    return renewing;
  }

  async function renewNow(connection: string): Promise<Renewed> {
    const held = await inUse();
    const signIn = held && rowOf(held.provider)?.signIn;
    if (!held || !signIn) return refused("not-connected");
    const rest = await restOf(connection, held);
    if (rest === null || rest.refresh === null) return refused("token-unreadable");
    const answer = await renew(deps, signIn, clientOf(held), rest.refresh);
    const refresh = answer.ok ? (answer.tokens.refresh ?? rest.refresh) : null;
    const sealed = answer.ok ? await sealedTokens(connection, answer.tokens, { ...rest, refresh }) : null;

    // The connection may have been undone or made again while the provider answered.
    if ((await inUse())?.serial !== held.serial) {
      if (answer.ok) later(withdrawTokens(signIn, clientOf(held), refresh, answer.tokens.access));
      return { ok: true };
    }
    if (sealed !== null) {
      const renewedAt = now();
      await storage.put<InUse>("in-use", { ...held, ...sealed, serial: serial(), renewedAt, retryAt: null });
    } else if (!answer.ok && answer.code === "sign-in-ended") {
      await end(held, "sign-in-ended");
    }
    await setAlarm();
    return answer.ok ? { ok: true } : answer;
  }

  const serial = () => base64url(random(12));

  async function end({ provider, way, client }: InUse, why: ConnectionEnd): Promise<void> {
    await Promise.all([storage.delete("in-use"), storage.put<Ended>("ended", { provider, way, client, why })]);
  }

  /** The address a sign-in returns to, and the client it is begun as. */
  function begunAs(
    signIn: ProviderSignIn,
    registered: Registered | undefined,
    provider: string,
    before: string | null,
  ) {
    const here = `${settings.address}${workerConfiguration.returnPath}${provider}`;
    if (signIn.registration === "none") return { client: null, issuing: false, returnTo: here, name: null };
    if (registered?.by === "client") return { client: registered.client, issuing: false, returnTo: here, name: null };
    if (signIn.self === null || registered === undefined) return null;
    const { returnTo } = signIn.self;
    // A person's own registration is kept for the next sign-in, or each would leave one more in their account.
    if (before !== null) return { client: before, issuing: false, returnTo, name: null };
    return { client: null, issuing: true, returnTo, name: registered.name };
  }

  return {
    async begin(connection, provider, way) {
      const row = rowOf(provider);
      if (row === undefined) return refused("provider-unknown");
      const { signIn } = row;
      if (!row.ways.includes(way) || (way === "sign-in" && signIn === null)) return refused("way-not-offered");
      const before = (await inUse()) ?? (await ended());
      if (before !== undefined && before.provider !== provider) return refused("other-provider");

      const ticket = await sealer.ticket(connection);
      const verifier = base64url(random(32));
      const nonce = base64url(random(24));
      const lapsesAt = now() + LAPSE_MS;
      const registered = settings.registrations.get(provider);
      const as =
        way === "entered" || signIn === null ? null : begunAs(signIn, registered, provider, before?.client ?? null);
      if (way === "sign-in" && as === null) return refused("not-registered");
      const ends = as === null ? null : as.returnTo.startsWith(settings.address) ? "returned" : "address-pasted";
      const waiting: Awaited = {
        ...{ provider, way, nonce, ends, lapsesAt },
        ticket: await digestOf(ticket),
        verifier: await sealer.seal(connection, "verifier", verifier),
        client: as?.client ?? null,
        issuing: as?.issuing ?? false,
        returnTo: as?.returnTo ?? "",
      };
      const page =
        as === null || signIn === null
          ? null
          : pageOf(signIn, {
              client: as.issuing ? (signIn.self?.client ?? null) : as.client,
              returnTo: as.returnTo,
              state: ticket,
              challenge: await digestOf(verifier),
              nonce,
              nameHint: as.name,
              host: await sealer.host(),
            });
      await Promise.all([storage.put("awaited", waiting), storage.put("name", connection)]);
      await setAlarm();
      return { ok: true, ticket, lapsesAt: iso(lapsesAt), page, ends };
    },

    async finish(connection, ticket, brought) {
      const digest = await digestOf(ticket);
      // From this read to the ticket's removal nothing but storage is waited for, so no second use of it comes between.
      const waiting = await awaited();
      const elsewhere =
        brought.by === "return" && (waiting?.ends !== "returned" || brought.provider !== waiting.provider);
      if (waiting === undefined || waiting.ticket !== digest || elsewhere) return refused("ticket-unknown");
      const lapsed = waiting.lapsesAt <= now();
      const entered = waiting.way === "entered" && brought.by === "form" ? brought.given.trim() : null;
      const parameters = waiting.way === "sign-in" ? parametersOf(waiting, ticket, brought) : null;
      if (!lapsed && entered !== null && !isToken(entered)) return refused("token-malformed");
      if (!lapsed && waiting.way === "sign-in" && parameters === null) return refused("address-unreadable");
      if (!(await storage.delete("awaited"))) return refused("ticket-unknown");
      if (lapsed) return refused("ticket-lapsed");
      if (entered !== null) {
        const tokens = { access: entered, refresh: null, endsAt: null, scopes: null, identity: null };
        return keep(connection, waiting, tokens, null);
      }
      const signIn = rowOf(waiting.provider)?.signIn;
      if (!signIn || parameters === null) return refused("ticket-unknown");
      return finishSignIn(connection, waiting, signIn, parameters);
    },

    async confirm(receipt) {
      const digest = await digestOf(receipt);
      const came = await given();
      if (came === undefined || came.receipt !== digest || came.lapsesAt <= now()) return refused("receipt-unknown");
      const { receipt: _, lapsesAt: __, ...grant } = came;
      const held: InUse = { ...grant, serial: serial(), connectedAt: now(), renewedAt: null, retryAt: null };
      await Promise.all([storage.put("in-use", held), storage.delete(["given", "ended"])]);
      await setAlarm();
      return { ok: true, held: heldOf(held) };
    },

    async state(): Promise<ConnectionState> {
      const [held, over, waiting, came] = await Promise.all([inUse(), ended(), awaited(), given()]);
      if (held !== undefined) {
        if (held.renews || held.endsAt === null || held.endsAt > now()) return { state: "held", held: heldOf(held) };
        return { state: "ended", provider: held.provider, why: "token-lapsed" };
      }
      if (over !== undefined) return { state: "ended", provider: over.provider, why: over.why };
      const open = [waiting, came].some((each) => each !== undefined && each.lapsesAt > now());
      return { state: open ? "awaited" : "absent" };
    },

    async lend(connection, untaken) {
      for (let renewedOnce = false; ; renewedOnce = true) {
        const held = await inUse();
        if (held === undefined) return refused((await ended())?.why ?? "not-connected");
        const { provider, access, renews, endsAt } = held;
        const near = endsAt !== null && endsAt - now() <= RENEW_AHEAD_MS;
        const lapsed = endsAt !== null && endsAt <= now();
        const due = renews && (near || untaken === held.serial);
        if (!due && lapsed) return refused("token-lapsed");
        if (!due || renewedOnce) return { ok: true, provider, access, serial: held.serial, renewable: renews };
        const renewed = await renewOnce(connection);
        if (renewed.ok) continue;
        const serves = !lapsed && untaken !== held.serial && renewed.code !== "sign-in-ended";
        if (!serves) return refused(renewed.code);
        return { ok: true, provider, access, serial: held.serial, renewable: renews };
      }
    },

    // canon:9wkf8f — The member can disconnect at any time
    async disconnect(connection) {
      const [held, came] = await Promise.all([inUse(), given()]);
      await Promise.all([storage.deleteAll(), storage.deleteAlarm()]);
      const grants = [held, came].filter((grant) => grant !== undefined);
      const withdrawn = await Promise.all(grants.map((grant) => withdrawGrant(connection, grant)));
      const worst = (["not-confirmed", "not-offered", "confirmed"] as const).find((each) => withdrawn.includes(each));
      return { ok: true, withdrawn: worst ?? "nothing-held" };
    },

    async alarm() {
      // The platform does not tell an alarm the object's name.
      const connection = await storage.get<string>("name");
      if (connection === undefined) return;
      const [waiting, came] = await Promise.all([awaited(), given()]);
      if (waiting !== undefined && waiting.lapsesAt <= now()) await storage.delete("awaited");
      if (came !== undefined && came.lapsesAt <= now()) {
        await storage.delete("given");
        // Withdrawn, since whoever signed in may not know of it; but not beside a token in use, which some providers
        // would end with it.
        if ((await inUse()) === undefined) await withdrawGrant(connection, came);
      }
      const held = await inUse();
      const due = held && dueAt(held);
      if (held && typeof due === "number" && due <= now()) {
        const renewed = await renewOnce(connection);
        const still = await inUse();
        if (!renewed.ok && still?.serial === held.serial) {
          await storage.put<InUse>("in-use", { ...still, retryAt: now() + RETRY_MS });
        }
      }
      await setAlarm();
    },
  };

  function heldOf({ provider, way, connectedAt, renewedAt, endsAt, renews }: InUse): Held {
    return {
      ...{ provider, way },
      connectedAt: iso(connectedAt),
      renewedAt: isoOrNull(renewedAt),
      endsAt: renews ? null : isoOrNull(endsAt),
    };
  }
}
