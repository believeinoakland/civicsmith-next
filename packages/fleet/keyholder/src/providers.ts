// The providers the keyholder serves, as data. Each fact is the provider's own, from the page named above its row. A
// provider with a program of its own connects through that program and has no row here.

import type { ProviderId, ProviderRoute, ProviderRow, RouteName } from "../contract.ts";
import { deepFreeze } from "./freeze.ts";

const DAY = 86_400_000;

const route = (name: string, method: ProviderRoute["method"], url: string): ProviderRoute => ({
  name: name as RouteName,
  method,
  url,
});

/** What an answer may say of itself beside its kind, whoever the provider: when to ask again, and its own reference. */
const COMMON_HEADERS = ["content-type", "retry-after", "retry-after-ms", "x-request-id"] as const;

const RATE_HEADERS = ["limit", "remaining", "reset"].flatMap((figure) => [
  `x-ratelimit-${figure}-requests`,
  `x-ratelimit-${figure}-tokens`,
]);

// https://developers.openai.com/siwc/token-sharing-open-source/sign-in, with its pages on accounts and sessions, tokens,
// errors, and models and inference.
const chatgpt: ProviderRow = {
  id: "openai-chatgpt" as ProviderId,
  ways: ["sign-in"],
  credential: { header: "authorization", prefix: "Bearer " },
  routes: [
    route("responses", "POST", "https://api.openai.com/v1/responses"),
    route("models", "GET", "https://api.openai.com/v1/models"),
  ],
  answerHeaders: [...COMMON_HEADERS, ...RATE_HEADERS, "openai-processing-ms"],
  signIn: {
    registration: "client-or-self",
    authorize: {
      url: "https://auth.openai.com/api/accounts/authorize",
      returnParameter: "redirect_uri",
      parameters: { response_type: "code", resource: "https://api.openai.com/v1" },
      declinedWithState: true,
    },
    exchange: {
      url: "https://auth.openai.com/api/accounts/oauth/token",
      body: "form",
      parameters: { grant_type: "authorization_code", resource: "https://api.openai.com/v1" },
      gives: "tokens",
    },
    scopes: ["openid", "profile", "email", "offline_access", "resource.invoke", "chatgpt.tokens.use.direct"],
    needs: "chatgpt.tokens.use.direct",
    renew: {
      parameters: { grant_type: "refresh_token", resource: "https://api.openai.com/v1" },
      endedCodes: [
        "invalid_refresh_token",
        "token_expired",
        "refresh_token_expired",
        "refresh_token_invalidated",
        "refresh_token_reused",
      ],
      idleMs: 30 * DAY,
    },
    // Its pages do not say whether ending one sign-in of an account leaves the account's others.
    revoke: { listedAt: "https://auth.openai.com/.well-known/openid-configuration", apart: false },
    identity: { issuer: "https://auth.openai.com", keys: "https://auth.openai.com/.well-known/jwks.json" },
    self: {
      client: "dynamic_agent_client",
      nameParameter: "agent_name_hint",
      hostParameter: "ext_agent_host_id",
      issuedParameter: "client_id",
      returnTo: "http://127.0.0.1:1455/auth/callback",
    },
  },
};

// https://openrouter.ai/docs/guides/overview/auth/oauth. The sign-in gives a key of the person's own, which lasts until
// they end it or the end they chose for it.
const openrouter: ProviderRow = {
  id: "openrouter" as ProviderId,
  ways: ["sign-in"],
  credential: { header: "authorization", prefix: "Bearer " },
  routes: [
    route("chat-completions", "POST", "https://openrouter.ai/api/v1/chat/completions"),
    route("responses", "POST", "https://openrouter.ai/api/v1/responses"),
    route("models", "GET", "https://openrouter.ai/api/v1/models"),
  ],
  answerHeaders: [...COMMON_HEADERS],
  signIn: {
    registration: "none",
    authorize: {
      url: "https://openrouter.ai/auth",
      returnParameter: "callback_url",
      parameters: {},
      declinedWithState: false,
    },
    exchange: {
      url: "https://openrouter.ai/api/v1/auth/keys",
      body: "json",
      parameters: { code_challenge_method: "S256" },
      gives: "key",
    },
    scopes: [],
    needs: null,
    renew: null,
    revoke: null,
    identity: null,
    self: null,
  },
};

// https://huggingface.co/docs/hub/oauth and https://huggingface.co/docs/inference-providers.
const huggingface: ProviderRow = {
  id: "huggingface" as ProviderId,
  ways: ["sign-in", "entered"],
  credential: { header: "authorization", prefix: "Bearer " },
  routes: [
    route("chat-completions", "POST", "https://router.huggingface.co/v1/chat/completions"),
    route("models", "GET", "https://router.huggingface.co/v1/models"),
  ],
  answerHeaders: [...COMMON_HEADERS],
  signIn: {
    registration: "client",
    authorize: {
      url: "https://huggingface.co/oauth/authorize",
      returnParameter: "redirect_uri",
      parameters: { response_type: "code" },
      declinedWithState: true,
    },
    exchange: {
      url: "https://huggingface.co/oauth/token",
      body: "form",
      parameters: { grant_type: "authorization_code" },
      gives: "tokens",
    },
    scopes: ["inference-api"],
    needs: "inference-api",
    renew: { parameters: { grant_type: "refresh_token" }, endedCodes: [], idleMs: null },
    revoke: { at: "https://huggingface.co/oauth/revoke", apart: true },
    identity: null,
    self: null,
  },
};

// https://api-dashboard.search.brave.com/api-reference/web/search/post and
// https://api-dashboard.search.brave.com/documentation/guides/rate-limiting. It searches the web and has no AI here; it
// says when a limit ends by a header of its own.
const braveSearch: ProviderRow = {
  id: "brave-search" as ProviderId,
  ways: ["entered"],
  credential: { header: "x-subscription-token", prefix: "" },
  routes: [route("web-search", "POST", "https://api.search.brave.com/res/v1/web/search")],
  answerHeaders: ["content-type", "x-ratelimit-reset"],
  signIn: null,
};

export const providers: readonly ProviderRow[] = deepFreeze([chatgpt, openrouter, huggingface, braveSearch]);
