// What is said to a provider's sign-in service, as its row has it: the page a person opens, a code exchanged, a token
// renewed, a token withdrawn, and the account's identity. Every address is the row's own, and none is redirected.

import type { ProviderSignIn, ProviderUnavailable, Refused, RegistrationRefused } from "../contract.ts";
import type { Outside, Registered } from "./deps.ts";
import { subjectOf } from "./identity.ts";
import { SIGN_IN_WAIT_MS, TOKEN_MAX, TOKEN_MIN } from "./limits.ts";
import { type Fields, fieldsOf, isFields } from "./wire.ts";

/** Who the installation is to the provider: its client id, `null` where the provider asks for none, and its secret. */
export type Client = { readonly id: string | null; readonly secret: string | null };

/** What a sign-in or a renewal gives: the token calls are made with, the one that renews it, when the first ends in
 *  milliseconds since 1970, the scopes given, and the ID token, each `null` where the provider did not say. */
export type Tokens = {
  readonly access: string;
  readonly refresh: string | null;
  readonly endsAt: number | null;
  readonly scopes: readonly string[] | null;
  readonly identity: string | null;
};

type Given<Code extends string> =
  { readonly ok: true; readonly tokens: Tokens } | Refused<Code | RegistrationRefused | ProviderUnavailable>;

const UNAVAILABLE = { ok: false, code: "provider-unavailable" } as const;

/** Whether text could be a token: printable, without a space; and without a backslash, which no bearer token has and by
 *  which one repeated inside JSON is known (`withhold.ts`). */
export const isToken = (value: unknown): value is string =>
  typeof value === "string" &&
  value.length >= TOKEN_MIN &&
  value.length <= TOKEN_MAX &&
  /^[\x21-\x5b\x5d-\x7e]+$/.test(value);

const isClientRefusal = (code: string | null) => code === "invalid_client" || code === "unauthorized_client";

/** Asks one of the provider's addresses. Returns its status and the JSON object it answered, if any, or `null` where it
 *  did not answer, or answered that it could not or to ask elsewhere. */
async function ask(
  { fetch, limit }: Outside,
  url: string,
  init: RequestInit = {},
): Promise<{ readonly status: number; readonly fields: Fields | null } | null> {
  try {
    const signal = limit(SIGN_IN_WAIT_MS);
    const response = await fetch(new Request(url, { ...init, redirect: "manual", signal }));
    const { status } = response;
    const answered = (status >= 200 && status < 300) || (status >= 400 && status < 500);
    if (!answered || status === 408 || status === 429) {
      await response.body?.cancel();
      return null;
    }
    return { status, fields: fieldsOf(await response.text()) };
  } catch {
    return null;
  }
}

/** A request with OAuth's form, from this client. */
function form(client: Client, values: Readonly<Record<string, string>>): RequestInit {
  const body = new URLSearchParams(values);
  const headers: Record<string, string> = { accept: "application/json" };
  if (client.id !== null && client.secret !== null) {
    headers.authorization = `Basic ${btoa(`${encodeURIComponent(client.id)}:${encodeURIComponent(client.secret)}`)}`;
  } else if (client.id !== null) {
    body.set("client_id", client.id);
  }
  return { method: "POST", headers, body };
}

/** The provider's own code for a refusal, whichever of the usual forms it has. */
function errorOf(fields: Fields | null): string | null {
  const error = isFields(fields?.error) ? fields.error.code : fields?.error;
  return typeof error === "string" ? error : null;
}

function tokensOf(fields: Fields | null, now: number): Tokens | null {
  if (fields === null || !isToken(fields.access_token)) return null;
  const { refresh_token: refresh, expires_in: lasts, scope, id_token: identity } = fields;
  return {
    access: fields.access_token,
    refresh: isToken(refresh) ? refresh : null,
    endsAt: typeof lasts === "number" && lasts > 0 ? now + lasts * 1000 : null,
    scopes: typeof scope === "string" ? scope.split(" ") : null,
    identity: typeof identity === "string" ? identity : null,
  };
}

/** Whether this installation can offer a provider's sign-in with the registration it was given. */
export const canSignIn = (signIn: ProviderSignIn, registered: Registered | undefined): boolean =>
  signIn.registration === "none" || registered?.by === "client" || (registered !== undefined && signIn.self !== null);

/** What one sign-in needs, beside its row. `nameHint` and `host` are for one that registers the installation itself. */
export type Page = {
  readonly client: string | null;
  readonly returnTo: string;
  readonly state: string;
  readonly challenge: string;
  readonly nonce: string;
  readonly nameHint: string | null;
  readonly host: string;
};

/** The page the person opens. */
export function pageOf(signIn: ProviderSignIn, page: Page): string {
  const { authorize, self } = signIn;
  const url = new URL(authorize.url);
  const query = url.searchParams;
  for (const [name, value] of Object.entries(authorize.parameters)) query.set(name, value);
  query.set(authorize.returnParameter, page.returnTo);
  query.set("state", page.state);
  query.set("code_challenge", page.challenge);
  query.set("code_challenge_method", "S256");
  if (signIn.scopes.length > 0) query.set("scope", signIn.scopes.join(" "));
  if (signIn.identity !== null) query.set("nonce", page.nonce);
  if (page.client !== null) query.set("client_id", page.client);
  if (self !== null) query.set(self.hostParameter, page.host);
  if (self !== null && page.nameHint !== null) query.set(self.nameParameter, page.nameHint);
  return url.href;
}

/** Exchanges the code a sign-in brought. */
export async function exchange(
  outside: Outside,
  signIn: ProviderSignIn,
  client: Client,
  brought: { readonly code: string; readonly verifier: string; readonly returnTo: string },
): Promise<Given<"sign-in-refused">> {
  const { url, body, parameters, gives } = signIn.exchange;
  const values = { ...parameters, code: brought.code, code_verifier: brought.verifier };
  const answer = await ask(
    outside,
    url,
    body === "form"
      ? form(client, { ...values, redirect_uri: brought.returnTo })
      : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values) },
  );
  if (answer === null) return UNAVAILABLE;
  if (answer.status >= 400) {
    return { ok: false, code: isClientRefusal(errorOf(answer.fields)) ? "registration-refused" : "sign-in-refused" };
  }
  const fields = gives === "key" ? { access_token: answer.fields?.key } : answer.fields;
  const tokens = tokensOf(fields, outside.now());
  return tokens === null ? UNAVAILABLE : { ok: true, tokens };
}

/** Trades the renewing token for the next. */
export async function renew(
  outside: Outside,
  signIn: ProviderSignIn,
  client: Client,
  refresh: string,
): Promise<Given<"sign-in-ended">> {
  const answer = await ask(
    outside,
    signIn.exchange.url,
    form(client, { ...signIn.renew?.parameters, refresh_token: refresh }),
  );
  if (answer === null) return UNAVAILABLE;
  if (answer.status >= 400) {
    const code = errorOf(answer.fields);
    if (code === "invalid_grant" || (code !== null && signIn.renew?.endedCodes.includes(code))) {
      return { ok: false, code: "sign-in-ended" };
    }
    return isClientRefusal(code) ? { ok: false, code: "registration-refused" } : UNAVAILABLE;
  }
  const tokens = tokensOf(answer.fields, outside.now());
  return tokens === null ? UNAVAILABLE : { ok: true, tokens };
}

/** Asks the provider to withdraw a token, twice at most, and returns whether it confirmed. */
export async function withdraw(
  outside: Outside,
  signIn: ProviderSignIn,
  client: Client,
  token: string,
  kind: "refresh_token" | "access_token",
): Promise<"confirmed" | "not-confirmed" | "not-offered"> {
  if (signIn.revoke === null) return "not-offered";
  for (let tries = 0; tries < 2; tries++) {
    const url = "at" in signIn.revoke ? signIn.revoke.at : await listed(outside, signIn.revoke.listedAt);
    if (url === null) continue;
    const answer = await ask(outside, url, form(client, { token, token_type_hint: kind }));
    if (answer !== null) return answer.status < 300 ? "confirmed" : "not-confirmed";
  }
  return "not-confirmed";
}

/** The withdrawing address a provider's published configuration names, or `null`. One on another origin is not
 *  followed: a token goes only where the provider's row leads. */
async function listed(outside: Outside, configuration: string): Promise<string | null> {
  const endpoint = (await ask(outside, configuration))?.fields?.revocation_endpoint;
  const url = typeof endpoint === "string" ? URL.parse(endpoint) : null;
  return url !== null && url.origin === new URL(configuration).origin ? url.href : null;
}

/** Whose account a sign-in is of: its id with the provider. */
export async function identify(
  outside: Outside,
  identity: { readonly issuer: string; readonly keys: string },
  token: string | null,
  client: string | null,
  nonce: string,
): Promise<{ readonly ok: true; readonly subject: string } | Refused<"identity-not-proven" | ProviderUnavailable>> {
  if (token === null || client === null) return { ok: false, code: "identity-not-proven" };
  const published = (await ask(outside, identity.keys))?.fields ?? null;
  if (published === null) return UNAVAILABLE;
  const must = { issuer: identity.issuer, client, nonce, now: outside.now() };
  const subject = await subjectOf(token, must, published);
  return subject === null ? { ok: false, code: "identity-not-proven" } : { ok: true, subject };
}
