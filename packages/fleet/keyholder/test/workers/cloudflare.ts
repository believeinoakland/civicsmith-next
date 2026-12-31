// A stand-in for the one Cloudflare account of a case: its tokens, its AI gateway, its store of secrets and its custom
// providers, as Cloudflare's own pages describe them. Each request names its page. Where a page doesn't say with what
// status something is refused, that is said here. No token and no key in it is a real one.

import assert from "node:assert/strict";
import { type Behaviour, STORE_AT, STORE_TOKEN } from "./world.ts";

export const ACCOUNT = `https://api.cloudflare.com/client/v4/accounts/${STORE_AT.account}`;
export const GATEWAY = `${ACCOUNT}/ai-gateway/gateways/${STORE_AT.gateway}`;
export const KEYS = `${GATEWAY}/provider_configs`;
export const PROVIDERS = `${ACCOUNT}/ai-gateway/custom-providers`;
export const STORES = `${ACCOUNT}/secrets_store/stores`;
export const VERIFY = `${ACCOUNT}/tokens/verify`;
export const INTERNAL_ID = "59bbdef5-49fc-4cc1-a2bc-ea6c027dc7b9";

/** What an account's token may do: over the store of secrets, and over every gateway or this one alone. */
export type Token = {
  readonly status?: "active" | "disabled" | "expired";
  readonly expires_on?: string;
  readonly store?: "edit" | "read" | null;
  readonly gateways?: "every" | "one" | "every, to read" | "one, to read" | null;
};
type Entry = Readonly<Record<string, unknown>> & { readonly id: string };
type Settings = Record<string, unknown>;

/** What an update of a gateway takes, by https://developers.cloudflare.com/api/ai-gateway/gateways/methods/update/. */
const REQUIRED = [
  "cache_invalidate_on_update",
  "cache_ttl",
  "collect_logs",
  "rate_limiting_interval",
  "rate_limiting_limit",
];
const OPTIONAL = [
  ...["authentication", "byok_only", "dlp", "guardrails", "log_classification", "log_management"],
  ...["log_management_strategy", "logpush", "logpush_public_key", "multiprovider_enabled", "otel"],
  ...["rate_limiting_technique", "retry_backoff", "retry_delay", "retry_max_attempts", "spend_limits", "store_id"],
  ...["stripe", "workers_ai_billing_mode", "zdr"],
];

/** A gateway as it is read, by https://developers.cloudflare.com/api/ai-gateway/gateways/methods/get/, and the tag of its
 *  account, which Cloudflare's own client has beside that. */
export const gatewayOf = (naming: "id" | "internal_id", store: string | null = STORE_AT.store): Settings => ({
  account_tag: STORE_AT.account,
  id: STORE_AT.gateway,
  internal_id: INTERNAL_ID,
  created_at: "2045-12-01T00:00:00Z",
  modified_at: "2045-12-01T00:00:00Z",
  is_default: false,
  secret_name_format: naming,
  secret_name_prefix: naming === "id" ? `${STORE_AT.gateway}_` : `cf-aig-${INTERNAL_ID}-`,
  store_id: store,
  authentication: true,
  cache_invalidate_on_update: false,
  cache_ttl: null,
  collect_logs: true,
  rate_limiting_interval: 60,
  rate_limiting_limit: 0,
  spend_limits: { enabled: false, rules: [] },
});

const said = (result: unknown, status = 200) => Response.json({ success: true, result }, { status });
const no = (status: number) => Response.json({ success: false, errors: [{ code: 7003 }], result: null }, { status });

/** An account, with one token that may do all the keyholder asks, one gateway and one store, unless the case gives
 *  others. What is in it may be read and changed while a case runs. */
export function cloudflare(
  given: {
    readonly keys?: Entry[];
    readonly secrets?: Entry[];
    readonly providers?: Entry[];
    readonly stores?: Entry[];
    readonly gateway?: Settings;
    readonly tokens?: Readonly<Record<string, Token>>;
  } = {},
) {
  const account = {
    keys: given.keys ?? [],
    secrets: given.secrets ?? [],
    providers: given.providers ?? [],
    stores: given.stores ?? [{ id: STORE_AT.store, name: "default_secrets_store" }],
    gateway: given.gateway ?? gatewayOf("id"),
    tokens: new Map<string, Token>(Object.entries(given.tokens ?? { [STORE_TOKEN]: {} })),
  };
  const { keys, secrets, providers, stores, tokens } = account;
  let made = 0;
  const fresh = (kind: string) => `${kind}-${++made}`;

  const answer: Behaviour = ({ url, method, headers, body }) => {
    if (!url.startsWith("https://api.cloudflare.com/")) return null;
    const at = new URL(url);
    const base = `${at.origin}${at.pathname}`;
    const asked: unknown = body === "" ? null : JSON.parse(body);
    const token = tokens.get((headers.get("authorization") ?? "").replace("Bearer ", ""));
    const { status = "active", store = "edit", gateways = "every" } = token ?? {};

    /** A page of a list. */
    const page = (entries: readonly Entry[], ...searched: readonly string[]) => {
      const search = at.searchParams.get("search") ?? "";
      const found = entries.filter((each) =>
        search === "" ? true : searched.some((name) => String(each[name] ?? "").includes(search)),
      );
      const size = Number(at.searchParams.get("per_page") ?? 20);
      const from = (Number(at.searchParams.get("page") ?? 1) - 1) * size;
      return said(found.slice(from, from + size));
    };
    const taken = (list: Entry[], of: string): Entry | null => {
      const index = list.findIndex(({ id }) => base === `${of}/${id}`);
      return index < 0 ? null : (list.splice(index, 1)[0] ?? null);
    };

    // https://developers.cloudflare.com/api/accounts/tokens/methods/verify/ : of one that isn't the account's it says
    // only that the status is 4XX.
    if (token === undefined) return no(401);
    if (base === VERIFY && method === "GET")
      return said({ id: "token-1", status, ...(token.expires_on ? { expires_on: token.expires_on } : {}) });
    if (status !== "active") return no(401);

    // Each request's page names the permissions it takes, and not the status of a token without them: 403 is taken.
    if (base.startsWith(STORES)) {
      if (store === null || (store === "read" && method !== "GET")) return no(403);
      // https://developers.cloudflare.com/api/secrets-store/stores/methods/list/
      if (base === STORES && method === "GET") return page(stores, "name");
      // https://developers.cloudflare.com/api/secrets-store/stores/methods/create/ ; an account has one
      // (https://developers.cloudflare.com/secrets-store/manage-secrets/, "Limits").
      if (base === STORES && method === "POST") {
        if (stores.length > 0) return no(409);
        const { name } = asked as { readonly name: string };
        assert.equal(typeof name, "string");
        const created = { id: "store-made", name };
        stores.push(created);
        return said(created);
      }
      const of = `${STORES}/${stores[0]?.id}/secrets`;
      // https://developers.cloudflare.com/api/secrets-store/secrets/methods/list/
      if (base === of && method === "GET")
        return page(
          secrets.map(({ value: _, ...each }) => each as Entry),
          "name",
        );
      // https://developers.cloudflare.com/api/secrets-store/secrets/methods/create/
      if (base === of && method === "POST") {
        assert.ok(Array.isArray(asked) && asked.length === 1);
        const [{ name, value, scopes = null }] = asked as [{ name: string; value: string; scopes?: string[] }];
        assert.ok(typeof name === "string" && typeof value === "string");
        // The store holds 100, and a name stands once: with what status it refuses isn't said.
        if (secrets.length >= 100 || secrets.some((each) => each.name === name)) return no(400);
        const secret = { id: fresh("secret"), name, value, scopes, status: "pending" };
        secrets.push(secret);
        const { value: _, ...shown } = secret;
        return said([shown]);
      }
      // https://developers.cloudflare.com/api/secrets-store/secrets/methods/delete/
      if (method === "DELETE") return taken(secrets, of) === null ? no(404) : said({ status: "deleted" }, 202);
      return no(404);
    }

    if (gateways === null || (gateways.endsWith("to read") && method !== "GET")) return no(403);
    if (base.startsWith(PROVIDERS)) {
      // https://developers.cloudflare.com/ai-gateway/configuration/authentication/, "What a gateway-scoped token can
      // access": custom providers belong to the account.
      if (gateways.startsWith("one")) return no(403);
      // https://developers.cloudflare.com/api/ai-gateway/custom-providers/methods/list/
      if (base === PROVIDERS && method === "GET") return page(providers, "id", "name", "slug");
      // https://developers.cloudflare.com/api/ai-gateway/custom-providers/methods/create/ : off unless it is made on.
      if (base === PROVIDERS && method === "POST") {
        const { name, slug, base_url, enable = false } = asked as Record<string, unknown>;
        if (providers.some((each) => each.slug === slug)) return no(409);
        const provider = { id: fresh("provider"), name, slug, base_url, enable };
        providers.push(provider);
        return said(provider);
      }
      if (method === "DELETE") {
        const gone = taken(providers, PROVIDERS);
        return gone === null ? no(404) : said(gone);
      }
      return no(404);
    }

    if (base === GATEWAY && method === "GET") return said(account.gateway);
    // https://developers.cloudflare.com/api/ai-gateway/gateways/methods/update/ : what is left out stays only where
    // the page says so, of the store and of `authentication`; of the rest it says nothing, so here it is lost.
    if (base === GATEWAY && method === "PUT") {
      const put = asked as Settings;
      if (REQUIRED.some((name) => put[name] === undefined)) return no(400);
      const { id, internal_id, created_at, is_default, secret_name_format, secret_name_prefix } = account.gateway;
      const { account_tag, store_id, authentication } = account.gateway;
      const fixed = { account_tag, id, internal_id, created_at, is_default, secret_name_format, secret_name_prefix };
      // Beside what the page has, it takes a setting that it told of itself: one newer than the page.
      for (const name of Object.keys(put)) {
        const isNewer = Object.hasOwn(account.gateway, name) && name !== "modified_at" && !Object.hasOwn(fixed, name);
        assert.ok(isNewer || [...REQUIRED, ...OPTIONAL].includes(name), name);
      }
      account.gateway = { ...fixed, modified_at: "2046-01-01T12:00:00Z", store_id, authentication, ...put };
      return said(account.gateway);
    }
    // https://developers.cloudflare.com/api/ai-gateway/gateways/providers/methods/list/
    if (base === KEYS && method === "GET") return page(keys);
    // https://developers.cloudflare.com/api/ai-gateway/gateways/providers/methods/create/ : "The key must already be a
    // secret in the Secrets Store configured on the gateway", "This request does not store the key", "The request fails
    // if the secret's value differs". A secret serves the gateway only where its scopes say so
    // (https://developers.cloudflare.com/secrets-store/access-control/, "Secret scopes").
    if (base === KEYS && method === "POST") {
      const { alias, provider_slug: slug, default_config, secret } = asked as Record<string, unknown>;
      assert.ok(typeof alias === "string" && typeof slug === "string" && typeof default_config === "boolean");
      const { secret_name_format: naming, store_id: its } = account.gateway;
      if (naming === "internal_id" && slug.startsWith("custom-")) return no(400);
      const secret_name =
        naming === "id" ? `${STORE_AT.gateway}_${slug}_${alias}` : `cf-aig-${INTERNAL_ID}-${slug}-${alias}`;
      const there = its === stores[0]?.id ? secrets.find(({ name }) => name === secret_name) : undefined;
      if (there === undefined || (secret !== undefined && secret !== there.value)) return no(400);
      if (Array.isArray(there.scopes) && !there.scopes.includes("ai_gateway")) return no(400);
      const key = { id: fresh("key"), alias, provider_slug: slug, default_config, secret_name };
      keys.push(key);
      return said({ ...key, gateway_id: STORE_AT.gateway, secret_id: there.id, secret_preview: "****" });
    }
    // https://developers.cloudflare.com/api/ai-gateway/gateways/providers/methods/delete/ : and the key's secret with it.
    if (method === "DELETE" && base.startsWith(`${KEYS}/`)) {
      const gone = taken(keys, KEYS);
      if (gone === null) return no(404);
      const its = secrets.findIndex(({ name }) => name === gone.secret_name);
      if (its >= 0) secrets.splice(its, 1);
      return said(gone);
    }
    return no(404);
  };
  return { answer, account };
}
