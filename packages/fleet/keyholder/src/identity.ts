// Whose account a sign-in is of, by the provider's signed word on it (OpenID Connect's ID token).

import { type Bytes, bytesOf } from "./seal.ts";
import { type Fields, fieldsOf, isFields } from "./wire.ts";

/** The signatures taken, by the name a token gives them. A token that names another, `none` above all, proves nothing. */
const SIGNATURES = {
  RS256: { import: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, verify: { name: "RSASSA-PKCS1-v1_5" } },
  ES256: { import: { name: "ECDSA", namedCurve: "P-256" }, verify: { name: "ECDSA", hash: "SHA-256" } },
} as const;

/** How far the provider's clock may be from this one. */
const CLOCK_MS = 60_000;

const objectIn = (part: string): Fields | null => {
  const bytes = bytesOf(part);
  return bytes && fieldsOf(new TextDecoder().decode(bytes));
};

/** Takes an ID token and what it must say, with the provider's published keys, and returns the account's id with the
 *  provider, or `null` where the token does not hold. */
export async function subjectOf(
  token: string,
  must: { readonly issuer: string; readonly client: string; readonly nonce: string; readonly now: number },
  published: Fields,
): Promise<string | null> {
  const [headerPart, claimsPart, signaturePart, ...more] = token.split(".");
  if (!headerPart || !claimsPart || !signaturePart || more.length > 0) return null;
  const header = objectIn(headerPart);
  const claims = objectIn(claimsPart);
  const signature = bytesOf(signaturePart);
  if (header === null || claims === null || signature === null) return null;

  const { iss, aud, exp, nonce, sub } = claims;
  const audience = Array.isArray(aud) ? aud : [aud];
  if (iss !== must.issuer || audience.length !== 1 || audience[0] !== must.client || nonce !== must.nonce) return null;
  if (typeof exp !== "number" || exp * 1000 + CLOCK_MS <= must.now) return null;
  if (typeof sub !== "string" || sub === "") return null;

  const signed = new TextEncoder().encode(`${headerPart}.${claimsPart}`);
  const keys = Array.isArray(published.keys) ? published.keys.filter(isFields) : [];
  const key = keys.find((each) => each.kid === header.kid);
  return key !== undefined && (await holds(header.alg, key, signature, signed)) ? sub : null;
}

async function holds(algorithm: unknown, key: Fields, signature: Bytes, signed: Bytes): Promise<boolean> {
  if (algorithm !== "RS256" && algorithm !== "ES256") return false;
  const how = SIGNATURES[algorithm];
  try {
    const verifier = await crypto.subtle.importKey("jwk", key as unknown as JsonWebKey, how.import, false, ["verify"]);
    return await crypto.subtle.verify(how.verify, verifier, signature, signed);
  } catch {
    return false;
  }
}
