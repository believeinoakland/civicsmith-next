// The three cookies of the installer's page. No script can read any of them, and each is sent to this address alone.

/** What each cookie holds.
 *
 *  - `signing_in`: the proof by which a permission that was asked for is had, and what it was asked for. It is taken
 *    away as Cloudflare sends the browser back, or after `SIGNING_IN_SECONDS`.
 *  - `permission`: the permission, until it is given back or the browser is closed.
 *  - `work`: the credential of the work's own (`serving` of `StepName`), by whose digest the lock knows this browser. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export type Cookie = "signing_in" | "permission" | "work";

export const SIGNING_IN_SECONDS = 900;
/** The most characters of a cookie, its name and `=` among them, that every browser keeps. */
const COOKIE_MOST = 4096;

/** The prefix has a browser refuse it but from this very host, over HTTPS. */
const nameOf = (cookie: Cookie): string => `__Host-civicsmith-${cookie}`;

/** A cookie as it is set, or `null` where it is too long for a browser to keep.
 *
 *  Cloudflare's own page sends the browser back, and a browser sends a `Strict` cookie with no request that another
 *  site began: so the proof alone is `Lax`. */
export function kept(cookie: Cookie, value: string): string | null {
  if (nameOf(cookie).length + 1 + value.length > COOKIE_MOST) return null;
  const how = cookie === "signing_in" ? `SameSite=Lax; Max-Age=${SIGNING_IN_SECONDS}` : "SameSite=Strict";
  return `${nameOf(cookie)}=${value}; Path=/; Secure; HttpOnly; ${how}`;
}

export const cleared = (cookie: Cookie): string =>
  `${nameOf(cookie)}=; Path=/; Secure; HttpOnly; SameSite=${cookie === "signing_in" ? "Lax" : "Strict"}; Max-Age=0`;

/** What a request brought of a cookie, or `null`. */
export function brought(request: Request, cookie: Cookie): string | null {
  const head = `${nameOf(cookie)}=`;
  const pairs = (request.headers.get("cookie") ?? "").split(";").map((pair) => pair.trim());
  return pairs.find((pair) => pair.startsWith(head))?.slice(head.length) || null;
}
