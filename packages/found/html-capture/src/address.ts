// Resolving, fencing, comparing and placing addresses.

import type { Classified, Fence, Origin } from "../contract.ts";
import { parseUrl } from "./platform.ts";

// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
// The scheme is read from the parsed address, after the parser has dropped the tabs, line breaks and leading controls
// a browser drops: read from the text as written, `java\tscript:` would pass. Only the web's own schemes are carried.
export function classifyReference(ref: string, base: string, fence: Fence): Classified {
  const u = parseUrl(ref, base);
  if (!u) return { ok: false, code: "unresolvable", final: true, url: ref };
  const scheme = u.protocol.toLowerCase();
  if (scheme !== "http:" && scheme !== "https:") return { ok: false, code: "refused_scheme", scheme, url: ref };
  const clean = u.toString().split("#")[0] ?? "";
  if (!fence(clean)) return { ok: false, code: "refused_locator", url: clean };
  return { ok: true, url: clean };
}

// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// Only what cannot change which resource is named is touched: a trailing slash, a cache-busting parameter or a path's
// case may each name another resource, and a comparison that misses looks exactly like "not captured". Parameter
// order is the one liberty, since the common civic portals' order carries no meaning.
export function normalizeAddress(url: string): string {
  const u = parseUrl(String(url));
  if (!u) return String(url).trim();
  u.hash = "";
  u.protocol = u.protocol.toLowerCase();
  u.hostname = u.hostname.toLowerCase();
  if ((u.protocol === "https:" && u.port === "443") || (u.protocol === "http:" && u.port === "80")) u.port = "";
  const q = u.search.slice(1);
  if (q) {
    const dec = (x: string): string => {
      try {
        return decodeURIComponent(x.replace(/\+/g, " "));
      } catch {
        return x;
      }
    };
    const parts = q.split("&").map((p) => {
      const i = p.indexOf("=");
      return { p, k: dec(i === -1 ? p : p.slice(0, i)), v: dec(i === -1 ? "" : p.slice(i + 1)) };
    });
    const cmp = (x: string, y: string): number => (x < y ? -1 : x > y ? 1 : 0);
    parts.sort((x, y) => cmp(x.k, y.k) || cmp(x.v, y.v));
    u.search = `?${parts.map((x) => x.p).join("&")}`;
  }
  return u.toString();
}

export function normalizeCitation(url: string): string {
  const raw = String(url ?? "").trim();
  const hash = raw.indexOf("#");
  if (hash === -1) return normalizeAddress(raw);
  const frag = raw.slice(hash + 1).trim();
  return normalizeAddress(raw.slice(0, hash)) + (frag ? `#${frag}` : "");
}

export function fragmentOf(url: string): string | null {
  const raw = String(url ?? "").trim();
  const hash = raw.indexOf("#");
  if (hash === -1) return null;
  return raw.slice(hash + 1).trim() || null;
}

// With no public suffix list the site is the host's last two labels: right for most civic hosts, wrong under a
// two-label suffix, and said to be approximate so a better rule can be applied later to the host kept beside it. An IP
// address has no labels to share, so it is its own site; an address with no host is no one's.
const isIpLiteral = (h: string): boolean => h.startsWith("[") || /^[0-9.]+$/.test(h);

export function originOf(url: string, baseHost: string | null): Origin {
  const u = typeof url === "string" ? parseUrl(url) : null;
  if (!u || !u.hostname) return { origin: "unknown", host: null };
  const h = u.hostname.toLowerCase();
  const b = String(baseHost ?? "").toLowerCase();
  if (h === b) return { origin: "same_host", host: h };
  const tail = (x: string): string => x.split(".").slice(-2).join(".");
  if (b && !isIpLiteral(h) && !isIpLiteral(b) && tail(h) === tail(b))
    return { origin: "same_site", host: h, approximate: true };
  return { origin: "third_party", host: h };
}
