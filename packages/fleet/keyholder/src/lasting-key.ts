// The team's own key to its Cloudflare account, in an object of its own: awaited by a form, tried when it comes, held
// sealed, and ended or forgotten. With it a pasted AI key is stored and the gateway is told of a team's own AI. It is
// answered to nobody opened: the code that asks Cloudflare opens what it is lent (`byLastingKey`).

import type { KeyStoreAt, LastingGiveCode, LastingKeyAbsent, Refused } from "../contract.ts";
import { type At, accountOf, cloudflare, isRefusal } from "./cloudflare.ts";
import type { Deps, LastingKeyObject, LastingKeyStanding, Outside, Settings } from "./deps.ts";
import { gatewayAt, gatewayOf, giveStore, makeStore, storeOf, storesOf } from "./gateway.ts";
import { LAPSE_MS } from "./limits.ts";
import { type Bytes, base64url, digestOf, type Sealer } from "./seal.ts";
import { isToken } from "./sign-in.ts";
import { isFields } from "./wire.ts";

/** What the key is sealed to. An installation has one. */
const OWNER = "lasting-key";
const KEPT = "lasting-key";
const AWAITED = "awaited";

type Awaited = { readonly ticket: string; readonly lapsesAt: number };
/** `serial` is drawn anew for every key, so that what is said of one key never ends another. */
type Held = {
  readonly state: "held";
  readonly sealed: string;
  readonly serial: string;
  readonly since: string;
  readonly endsAt: string | null;
  readonly gateways: "every" | "one";
};
type Kept = Held | { readonly state: "ended"; readonly why: "refused" | "lapsed" };

const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

// ---- the page it is made on ----

/** The two permission groups by Cloudflare's ids, `null` until they are known: they are read from an account's own list
 *  (`GET /accounts/{account_id}/tokens/permission_groups`), and stand on none of Cloudflare's pages. They are the same
 *  in every account. Filled in here, they are chosen already on the page that opens; without them the page opens with
 *  neither chosen, which the words beside it allow for.
 *  https://developers.cloudflare.com/fundamentals/api/how-to/account-owned-token-template/, "Use permission group IDs" */
const RIGHTS: { readonly gateways: string | null; readonly secrets: string | null } = { gateways: null, secrets: null };

/** Cloudflare's form for a key of the account's own (never a person's), with the name and those rights filled in whose
 *  ids are known. */
function page(name: string, rights: readonly (string | null)[]): string {
  const chosen = rights.filter((id) => id !== null).map((key) => ({ key, type: "edit" }));
  const filled = `permissionGroupKeys=${encodeURIComponent(JSON.stringify(chosen))}&name=${encodeURIComponent(name)}`;
  return `https://dash.cloudflare.com/?to=/:account/api-tokens&${filled}`;
}

/** The name the key is given at Cloudflare, by which a person finds it there. */
export const nameOf = ({ gateway }: KeyStoreAt): string => `Civicsmith AI keys, ${gateway}`;

/** The page for the wider key, and for the one that reaches one gateway: that right is chosen on the page by hand. */
export const pagesFor = (at: KeyStoreAt) => ({
  every: page(nameOf(at), [RIGHTS.gateways, RIGHTS.secrets]),
  one: page(nameOf(at), [RIGHTS.secrets]),
});

// ---- trying one ----

/** The requests made to try a key, a status that refuses it for lack of a right being told as `lacking`. Cloudflare's
 *  pages name the right each request takes, and not that status: 401 and 403 are taken for it. */
const trying = (lacking: LastingGiveCode) =>
  cloudflare<LastingGiveCode>((status) => {
    if (status === 401 || status === 403) return lacking;
    return isRefusal(status) ? "store-refused" : "store-unavailable";
  });
const ofGateway = trying("no-right-to-gateway");
const ofStore = trying("no-right-to-store");
const verified = cloudflare<LastingGiveCode>((status) =>
  isRefusal(status) ? "key-not-accepted" : "store-unavailable",
);

/** Whether the key may delete in a list, asked by an id drawn at random, under which nothing stands: a key that may
 *  only read is found out now, and not by the first AI key. Only a right that is lacking refuses the key here. */
async function mayDelete(
  by: typeof ofStore,
  outside: Outside,
  at: At,
  url: string,
  random: (length: number) => Bytes,
): Promise<Refused<LastingGiveCode> | null> {
  const nobody = Array.from(random(16), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const asked = await by.removed(outside, at, url, nobody);
  return asked.ok || asked.code === "store-refused" ? null : asked;
}

/** Tries a key, and makes what it needs: that the account has a store, and that the gateway reads it. What changes
 *  anything comes last. It answers when the key ends and how many gateways it reaches. */
async function tried(outside: Outside, at: At, random: (length: number) => Bytes) {
  // Of the installation's own account, so a key of another account, or a person's own, is refused.
  // https://developers.cloudflare.com/api/accounts/tokens/methods/verify/
  const said = await verified.ask(outside, at, "GET", `${accountOf(at)}/tokens/verify`);
  if (!said.ok) return said;
  const { status, expires_on: ends } = isFields(said.value) ? said.value : {};
  const endsAt = typeof ends === "string" && !Number.isNaN(Date.parse(ends)) ? new Date(ends).toISOString() : null;
  if (status !== "active" || (endsAt !== null && Date.parse(endsAt) <= outside.now()))
    return refused("key-not-accepted");

  const gateway = await gatewayAt(ofGateway, outside, at);
  if (!gateway.ok) return gateway;
  const lacksGateway = await mayDelete(ofGateway, outside, at, `${gatewayOf(at)}/provider_configs`, random);
  if (lacksGateway !== null) return lacksGateway;
  // Custom providers are the account's, and a key for one gateway can't make, change or delete one. That it is refused
  // their list too is taken from that, and not said.
  // https://developers.cloudflare.com/ai-gateway/configuration/authentication/, "What a gateway-scoped token can access"
  const every = await ofGateway.ask(outside, at, "GET", `${accountOf(at)}/ai-gateway/custom-providers?per_page=1`);
  if (!every.ok && every.code === "store-unavailable") return every;

  const store = await storeOf(ofStore, outside, at);
  if (!store.ok) return store;
  let its = store.value;
  if (its === null) {
    const made = await makeStore(ofStore, outside, at);
    if (!made.ok) return made;
    its = made.value;
  } else {
    const lacksStore = await mayDelete(ofStore, outside, at, `${storesOf(at)}/${its}/secrets`, random);
    if (lacksStore !== null) return lacksStore;
  }
  if (gateway.value.store === null) {
    // Read again, since an update states every setting: one changed while the rest was asked would be undone.
    const latest = await gatewayAt(ofGateway, outside, at);
    if (!latest.ok) return latest;
    if (latest.value.store === null) {
      const given = await giveStore(ofGateway, outside, at, latest.value.settings, its);
      if (!given.ok) return given;
    }
  }
  return { ok: true, endsAt, gateways: every.ok ? "every" : "one" } as const;
}

// ---- keeping it ----

/** Takes the object's own storage, and returns the key kept there. `at` is `null` where the installation has no gateway,
 *  and then none is ever begun. */
export function lastingKeyOver(
  storage: DurableObjectStorage,
  {
    at,
    sealer,
    random,
    ...outside
  }: Outside & {
    readonly at: KeyStoreAt | null;
    readonly sealer: Sealer;
    readonly random: (length: number) => Bytes;
  },
): LastingKeyObject {
  const { now } = outside;
  const kept = () => storage.get<Kept>(KEPT);
  const hasLapsed = ({ endsAt }: Held): boolean => endsAt !== null && Date.parse(endsAt) <= now();

  return {
    async begin() {
      const ticket = await sealer.slip("lasting", {});
      const lapsesAt = now() + LAPSE_MS;
      await storage.put<Awaited>(AWAITED, { ticket: await digestOf(ticket), lapsesAt });
      return { ticket, lapsesAt: new Date(lapsesAt).toISOString() };
    },

    // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
    async give(ticket, key) {
      const digest = await digestOf(ticket);
      const waiting = async (): Promise<Awaited | null> => {
        const awaited = await storage.get<Awaited>(AWAITED);
        return awaited?.ticket === digest ? awaited : null;
      };
      const awaited = await waiting();
      if (awaited === null || at === null) return refused("ticket-unknown");
      if (awaited.lapsesAt <= now()) return refused("ticket-lapsed");
      if (!isToken(key)) return refused("token-malformed");
      const accepted = await tried(outside, { ...at, token: key }, random);
      if (!accepted.ok) return accepted;
      const sealed = await sealer.seal(OWNER, "lasting-key", key);
      const { endsAt, gateways } = accepted;
      const since = new Date(now()).toISOString();
      const held: Held = { state: "held", sealed, serial: base64url(random(12)), since, endsAt, gateways };
      // From this read to what is kept nothing but storage is waited for. While Cloudflare was asked, the same form may
      // have been sent twice, a newer one begun, or the key taken away: then this one is not kept.
      if ((await waiting()) === null) return refused("ticket-unknown");
      await Promise.all([storage.delete(AWAITED), storage.put<Kept>(KEPT, held)]);
      return { ok: true };
    },

    async state(): Promise<LastingKeyStanding> {
      const its = await kept();
      if (its === undefined) return { state: "none" };
      if (its.state === "ended") return its;
      if (hasLapsed(its)) return { state: "ended", why: "lapsed" };
      if ((await sealer.open(OWNER, "lasting-key", its.sealed)) === null) return { state: "ended", why: "unreadable" };
      const { state, since, endsAt, gateways } = its;
      return { state, since, endsAt, gateways };
    },

    async lend() {
      const its = await kept();
      if (its?.state !== "held" || hasLapsed(its)) return refused("lasting-key-absent");
      return { ok: true, sealed: its.sealed, serial: its.serial };
    },

    async doubt(serial) {
      const its = await kept();
      if (at === null || its?.state !== "held" || its.serial !== serial) return false;
      const key = await sealer.open(OWNER, "lasting-key", its.sealed);
      if (key === null) return false;
      // This request takes no right, so a 403 here is of the key itself.
      const { ask } = cloudflare((status) => (status === 401 || status === 403 ? "ended" : "unsure"));
      const said = await ask(outside, { ...at, token: key }, "GET", `${accountOf(at)}/tokens/verify`);
      const status = said.ok && isFields(said.value) ? said.value.status : null;
      const isEnded = said.ok ? status === "disabled" || status === "expired" : said.code === "ended";
      if (!isEnded) return false;
      const still = await kept();
      if (still?.state !== "held" || still.serial !== serial) return false;
      await storage.put<Kept>(KEPT, { state: "ended", why: status === "expired" ? "lapsed" : "refused" });
      return true;
    },

    async drop() {
      await storage.deleteAll();
    },
  };
}

// ---- using it ----

/** What asking Cloudflare by the team's key takes. */
export type ByLastingKey = Outside & Pick<Deps, "lastingKey"> & Pick<Settings, "sealer"> & { readonly at: KeyStoreAt };

/** Asks Cloudflare by the team's key, which is opened here, for this alone. Cloudflare's pages don't say whether a key
 *  that has ended is refused with 401 or 403, and a right that is lacking may be refused alike: so either has Cloudflare
 *  asked for its own word on the key, which alone ends it. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export async function byLastingKey<Answer>(
  { at, sealer, lastingKey, fetch, limit, now }: ByLastingKey,
  use: (outside: Outside, at: At) => Promise<Answer>,
): Promise<Answer | Refused<LastingKeyAbsent>> {
  const its = lastingKey();
  const lent = await its.lend();
  if (!lent.ok) return lent;
  const token = await sealer.open(OWNER, "lasting-key", lent.sealed);
  if (token === null) return refused("lasting-key-absent");
  let isDoubted = false;
  const watched = async (request: Request): Promise<Response> => {
    const response = await fetch(request);
    if (response.status === 401 || response.status === 403) isDoubted = true;
    return response;
  };
  const answer = await use({ fetch: watched, limit, now }, { ...at, token });
  return isDoubted && (await its.doubt(lent.serial)) ? refused("lasting-key-absent") : answer;
}
