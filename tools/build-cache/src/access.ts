// Who may use the cache through its Worker: a run of this repository's own `ci` workflow, for a pull request, which
// shows the short-lived identity token GitHub signs for it. No secret is stored on either side.

export const AUDIENCE = "civicsmith-build-cache";
const ISSUER = "https://token.actions.githubusercontent.com";
export const KEYS_URL = `${ISSUER}/.well-known/jwks`;
/** believeinoakland/civicsmith-next by its id, which a repository made later under the same name would not have. */
const REPOSITORY_ID = "1501071518";
const WORKFLOW = "believeinoakland/civicsmith-next/.github/workflows/ci.yml@";
/** The one event whose runs check anything. GitHub gives a run of a fork's pull request no identity token. */
const EVENT = "pull_request";
/** How far GitHub's clock and the Worker's may differ. */
const LEEWAY_S = 60;

/** Why a caller is refused. `keys_unavailable` alone is no fault of the caller's. */
export type Refusal =
  | "no_token"
  | "malformed_token"
  | "wrong_issuer"
  | "wrong_audience"
  | "expired"
  | "not_yet_valid"
  | "wrong_repository"
  | "wrong_workflow"
  | "wrong_event"
  | "keys_unavailable"
  | "unknown_key"
  | "wrong_signature";

/** One of GitHub's published keys. */
export type SigningKey = JsonWebKey & { readonly kid?: string };

const bytesOf = (part: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(part.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

function objectOf(part: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(bytesOf(part)));
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Null when the `Authorization` header holds a token that may use the cache at `now` (ms), or why it may not. The
 *  claims are read before the signature, so that a stranger's request costs no request for GitHub's keys. */
export async function refusalOf(
  header: string | null,
  now: number,
  keys: () => Promise<readonly SigningKey[]>,
): Promise<Refusal | null> {
  const token = header?.match(/^Bearer (\S+)$/i)?.[1];
  if (token === undefined) return "no_token";
  const [head = "", body = "", signature = "", ...more] = token.split(".");
  const header_ = objectOf(head);
  const claims = objectOf(body);
  if (header_ === null || claims === null || more.length > 0 || header_.alg !== "RS256") return "malformed_token";
  if (claims.iss !== ISSUER) return "wrong_issuer";
  if (claims.aud !== AUDIENCE) return "wrong_audience";
  const seconds = now / 1000;
  if (typeof claims.exp !== "number" || claims.exp + LEEWAY_S <= seconds) return "expired";
  if (typeof claims.nbf === "number" && claims.nbf - LEEWAY_S > seconds) return "not_yet_valid";
  if (claims.repository_id !== REPOSITORY_ID) return "wrong_repository";
  if (typeof claims.workflow_ref !== "string" || !claims.workflow_ref.startsWith(WORKFLOW)) return "wrong_workflow";
  if (claims.event_name !== EVENT) return "wrong_event";

  let published: readonly SigningKey[];
  try {
    published = await keys();
  } catch {
    return "keys_unavailable";
  }
  const jwk = published.find((key) => key.kid !== undefined && key.kid === header_.kid);
  if (jwk === undefined) return "unknown_key";
  try {
    const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    const key = await crypto.subtle.importKey("jwk", jwk, algorithm, false, ["verify"]);
    const signed = new TextEncoder().encode(`${head}.${body}`);
    return (await crypto.subtle.verify(algorithm, key, bytesOf(signature), signed)) ? null : "wrong_signature";
  } catch {
    return "wrong_signature";
  }
}
