// What a capture fetches, in what order, what it may reuse, and when its held parts were fetched.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ClockSpread,
  KnownAsset,
  Origin,
  PartFetchSpread,
  PartKind,
  PartRecord,
  Policy,
  Reference,
  ReuseDecision,
  ReuseOptions,
  SpreadClock,
} from "../contract.ts";

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
// Support is limited to what a faithful rendition of the document needs. Stylesheets and what they name are kept in
// any region: one stylesheet lays out navigation and article together, and telling which rules serve which needs a
// layout engine. Images are where the region earns its place: a logo in the footer is the site's, a figure in the
// body the document's. Another party's script, image or media is advertising or analytics by the same test.
export function fetchPolicy(reference: Reference, origin: Origin["origin"]): Policy {
  if (reference.family?.collapsed) return { fetch: false, code: "collapsed_srcset_family" };
  const k = reference.kind;
  if (k === "stylesheet" || k === "css-asset" || k === "font" || k === "icon") return { fetch: true, why: "layout" };
  if (origin === "third_party" && (k === "script" || k === "image" || k === "media"))
    return { fetch: false, code: "third_party" };
  if (k === "script") return { fetch: true, why: "served_with_the_page" };
  if (reference.region === "furniture") return { fetch: false, code: "outside_the_document" };
  return { fetch: true, why: "in_the_document" };
}

// Under a fetch count, which parts are fetched decides whether the capture renders as the page or as unstyled text:
// stylesheets first, since nothing else matters without them, then what they name, the document's images, and scripts
// last, since they are held and never rendered. A cut then costs the least necessary part.
const PRIORITY: Readonly<Record<PartKind, number>> = {
  stylesheet: 0,
  "css-asset": 1,
  font: 1,
  icon: 2,
  image: 3,
  media: 4,
  script: 5,
};

export function fetchPriority(reference: Pick<Reference, "kind" | "region">): number {
  return (PRIORITY[reference.kind] ?? 3) * 2 + (reference.region === "furniture" ? 1 : 0);
}

// A stylesheet is how the site looked and every page on it shares it; an image in the document is what that document
// showed, and a copy fetched days ago shown as this capture's would mislead. A script is held as evidence of what was
// served that day, so an older copy would be a false statement about the source.
export const reusableKinds: readonly PartKind[] = Object.freeze(["stylesheet", "css-asset", "font", "icon"]);

// The condition is recency of fetch, not length of stability: a fresh instance has no stability history, and the
// ceiling bites hardest in its first days. An asset on one page only is that page's own, whatever directory it sits
// in, so it must be seen on the floor of distinct pages; captures that name no page never count toward it.
export function reuseDecision(
  reference: Pick<Reference, "kind">,
  known: KnownAsset | null,
  options: ReuseOptions,
): ReuseDecision {
  const { now, freshWindowMs = readBounds.capture.reuse_age_ms.standard, minDocuments = 2 } = options;
  if (!known?.sha256) return { reuse: false, why: "not_seen_before" };
  if (!reusableKinds.includes(reference.kind)) return { reuse: false, why: "evidence_is_always_fetched" };
  const pages = known.documents ?? 0;
  if (pages < minDocuments)
    return {
      reuse: false,
      why:
        pages + (known.documentsUndetermined ?? 0) >= minDocuments
          ? "shared_across_documents_undetermined"
          : "not_yet_shared_across_documents",
    };
  const seen = Date.parse(known.lastFetched ?? "");
  if (!Number.isFinite(seen)) return { reuse: false, why: "no_fetch_record" };
  const age = now - seen;
  if (age > freshWindowMs) return { reuse: false, why: "last_seen_served_too_long_ago", ageMs: age };
  const stable = Date.parse(known.stableSince ?? "");
  return {
    reuse: true,
    fetchedAgeMs: age,
    stableForMs: Number.isFinite(stable) ? now - stable : null,
    changes: known.changes ?? 0,
  };
}

// A part fetched in this capture is stamped by the capturing invocation's clock; a reused part's instant is when an
// earlier capture's fetch was filed, by another process's clock marking another event, so the two are never ordered.
export function partFetchSpread(records: readonly PartRecord[]): PartFetchSpread {
  const acc: Record<SpreadClock, [number, string][]> = { capture: [], record: [] };
  let undetermined = 0;
  let parts = 0;
  for (const r of records ?? []) {
    if (!r?.ok) continue;
    parts++;
    const clock: SpreadClock = r.fetchedThisCapture === false ? "record" : "capture";
    const at = clock === "record" ? r.reusedFromFetchedAt : r.fetchedAt;
    const ms = typeof at === "string" ? Date.parse(at) : Number.NaN;
    if (typeof at !== "string" || !Number.isFinite(ms)) {
      undetermined++;
      continue;
    }
    acc[clock].push([ms, at]);
  }
  const clocks: { capture?: ClockSpread; record?: ClockSpread } = {};
  for (const k of ["capture", "record"] as const) {
    const s = acc[k].sort((a, b) => a[0] - b[0]);
    const first = s[0];
    const last = s[s.length - 1];
    if (first && last) clocks[k] = { parts: s.length, earliest: first[1], latest: last[1], spanMs: last[0] - first[0] };
  }
  const named = (["capture", "record"] as const).filter((k) => clocks[k]);
  const one = named.length === 1 && named[0] ? named[0] : null;
  const only = one ? clocks[one] : undefined;
  return {
    parts,
    undetermined,
    clocks,
    state: named.length === 0 ? "no_instants" : one ? "one_clock" : "two_clocks_not_compared",
    clock: one,
    earliest: only ? only.earliest : null,
    latest: only ? only.latest : null,
  };
}
