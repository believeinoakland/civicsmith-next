// The wrappers a link becomes in the render companion, and their reading back.

import type { LinkType } from "../contract.ts";

const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

export const linkTypes: readonly LinkType[] = Object.freeze(["anchor", "intra", "deferred", "refused"]);

const CAPTURE = "about:capture#";
const LINK = "about:link#";
const REFUSED = "about:link#refused";

// canon:08b9zg — No live link survives in a render companion, and no address is lost
// canon:6ptqqv — Whether a deferred link's target is held is decided at read time
// A deferred link carries one wrapper whatever the store holds, since the companion is immutable and the store is not;
// a lone surrogate would make the encoding throw, so it becomes U+FFFD as a URL parser makes it.
export const linkWrapper = Object.freeze({
  anchor: (fragment: string): string => fragment,
  intra: (sha256: string): string => `${CAPTURE}${sha256}`,
  deferred: (url: string): string => `${LINK}${encodeURIComponent(String(url).replace(LONE_SURROGATE, "\uFFFD"))}`,
  refused: (): string => REFUSED,
});

export function readLinkWrapper(
  value: string,
):
  | { readonly type: "refused" }
  | { readonly type: "deferred"; readonly url: string }
  | { readonly type: "intra"; readonly sha256: string }
  | { readonly type: "anchor"; readonly fragment: string }
  | null {
  const s = String(value ?? "");
  if (s === REFUSED) return { type: "refused" };
  if (s.startsWith(LINK)) {
    try {
      return { type: "deferred", url: decodeURIComponent(s.slice(LINK.length)) };
    } catch {
      return { type: "refused" };
    }
  }
  if (s.startsWith(CAPTURE)) return { type: "intra", sha256: s.slice(CAPTURE.length) };
  if (s.startsWith("#")) return { type: "anchor", fragment: s };
  return null;
}
