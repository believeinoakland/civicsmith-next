// The plan of a capture: the work list of parts in fetch-priority order, the record of each part taken up, the links,
// and the bounds. The caller fetches; the plan decides what, records what became of it, and makes the companion.

import type {
  CaptureCounts,
  CaptureLimits,
  CapturePlan,
  CaptureResult,
  Classified,
  FetchOutcome,
  FetchStep,
  FinishContext,
  LinkRecord,
  LinkType,
  Manifest,
  PartKind,
  PartReason,
  PartRecord,
  PlanOptions,
  PlanRefusal,
  Reference,
  Region,
  SrcsetFamily,
  StepContext,
} from "../contract.ts";
import { classifyReference, fragmentOf, normalizeAddress, normalizeCitation, originOf } from "./address.ts";
import { type ClassifyLink, placeholderFor, type Resolve, renderCompanion, UNAVAILABLE } from "./companion.ts";
import { captureLimits, pageBounds } from "./limits.ts";
import { linkWrapper } from "./links.ts";
import { cssReferences } from "./markup.ts";
import { parseUrl, utf8Text } from "./platform.ts";
import { fetchPolicy, fetchPriority, partFetchSpread } from "./policy.ts";
import { scanWithBase } from "./scan.ts";

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Rec = Mutable<PartRecord> & { rewrite?: { ref: string; sha256: string | null }[] };
type Link = Mutable<LinkRecord>;

/** A reference waiting in the work list: relative to `against`, found at `depth`, named by the stylesheet `owner`
 *  (null for the page), and, once held back, the address it is retried at. */
interface Item {
  readonly ref: string;
  readonly kind: PartKind;
  readonly where: string;
  readonly depth: number;
  readonly from: string | null;
  readonly against: string;
  readonly region: Region;
  readonly regionBasis: string;
  readonly family?: SrcsetFamily;
  readonly owner: string | null;
  readonly retryUrl?: string;
}

interface Live {
  base: string;
  docBase: string;
  baseHost: string | null;
  limits: CaptureLimits;
  platform: { ceiling: number | null; margin: number; spent: number };
  queue: Map<number, { items: (Item | undefined)[]; head: number }>;
  queued: number;
  records: Rec[];
  byUrl: Map<string, number>;
  refToUrl: Map<string, string | null>;
  chrome: Map<string, string>;
  pending: Pending | null;
  outstanding: Item[];
  links: Link[];
  asOf: string | null;
  attempted: number;
  discovered: number;
  spent: number;
  platformHit: boolean;
  observedCeiling: number | null;
  overBound: number;
  references: number;
  steps: number;
}

/** The step given and not yet settled, with the place of the record it replaces where it takes up an address again. */
interface Pending {
  readonly item: Item;
  readonly stem: Rec;
  readonly at?: number;
}

const live = (p: CapturePlan): Live => p as unknown as Live;
const sealed = (l: Live): CapturePlan => l as unknown as CapturePlan;

const isCount = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;

function push(l: Live, item: Item): void {
  const p = fetchPriority(item);
  let list = l.queue.get(p);
  if (!list) {
    list = { items: [], head: 0 };
    l.queue.set(p, list);
  }
  list.items.push(item);
  l.queued++;
}

// One list per priority, so taking the next item never reads the whole work list: a page naming tens of thousands of
// references would otherwise make taking them quadratic.
function shift(l: Live): Item | undefined {
  let best: { items: (Item | undefined)[]; head: number } | null = null;
  let at = Number.POSITIVE_INFINITY;
  for (const [p, list] of l.queue) {
    l.steps++;
    if (list.head < list.items.length && p < at) [at, best] = [p, list];
  }
  if (!best) return undefined;
  l.queued--;
  const item = best.items[best.head];
  best.items[best.head++] = undefined;
  return item;
}

function remaining(l: Live): Item[] {
  const out: Item[] = [];
  for (const p of [...l.queue.keys()].sort((a, b) => a - b)) {
    const list = l.queue.get(p);
    if (list) for (let i = list.head; i < list.items.length; i++) if (list.items[i]) out.push(list.items[i] as Item);
  }
  return out;
}

function platformFigures(
  o: Omit<PlanOptions, "limits">,
): { ok: true; value: Live["platform"] } | { ok: false; code: "limit_invalid"; limit: string } {
  const ceiling = o.platformCeiling ?? null;
  const margin = o.platformMargin ?? 5;
  const spent = o.alreadySpent ?? 1;
  if (ceiling !== null && !isCount(ceiling)) return { ok: false, code: "limit_invalid", limit: "platformCeiling" };
  if (!isCount(margin)) return { ok: false, code: "limit_invalid", limit: "platformMargin" };
  if (!isCount(spent)) return { ok: false, code: "limit_invalid", limit: "alreadySpent" };
  return { ok: true, value: { ceiling, margin, spent } };
}

// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export function beginCapture(
  page: { readonly html: string; readonly base: string },
  options: PlanOptions = {},
): { readonly ok: true; readonly plan: CapturePlan } | PlanRefusal {
  const limits: Mutable<CaptureLimits> = { ...captureLimits };
  for (const k of ["count", "partBytes", "budgetBytes", "cssDepth"] as const) {
    const v = options.limits?.[k];
    if (v === undefined) continue;
    if (!isCount(v) || v > captureLimits[k]) return { ok: false, code: "limit_invalid", limit: k };
    limits[k] = v;
  }
  const figures = platformFigures(options);
  if (!figures.ok) return figures;
  const baseUrl = parseUrl(String(page.base));
  if (!baseUrl) return { ok: false, code: "base_invalid" };
  const { scan, base } = scanWithBase(page.html);
  if (!scan.ok) return scan;
  // A page's own <base href> is the address its references resolve against, as a browser resolves them; one that is
  // not a web address is ignored, as a browser ignores it.
  const declared = base ? parseUrl(base, String(page.base)) : null;
  const docBase =
    declared && (declared.protocol === "http:" || declared.protocol === "https:") ? declared.toString() : page.base;
  const l: Live = {
    base: page.base,
    docBase,
    baseHost: baseUrl.hostname.toLowerCase() || null,
    limits,
    platform: figures.value,
    queue: new Map(),
    queued: 0,
    records: [],
    byUrl: new Map(),
    refToUrl: new Map(),
    chrome: new Map(scan.chrome.map((c) => [c.href, c.basis])),
    pending: null,
    outstanding: [],
    links: [],
    asOf: null,
    attempted: 0,
    discovered: 0,
    spent: 0,
    platformHit: false,
    observedCeiling: null,
    overBound: 0,
    references: scan.references.length,
    steps: 0,
  };
  for (const r of scan.references)
    push(l, {
      ref: r.ref,
      kind: r.kind,
      where: r.where,
      depth: 1,
      from: null,
      against: docBase,
      region: r.region,
      regionBasis: r.regionBasis,
      ...(r.family ? { family: r.family } : {}),
      owner: null,
    });
  return { ok: true, plan: sealed(l) };
}

const referenceOf = (item: Item): Reference => ({
  ref: item.ref,
  kind: item.kind,
  where: item.where,
  region: item.region,
  regionBasis: item.regionBasis,
  ...(item.family ? { family: item.family } : {}),
});

const stepOf = (p: Pending): FetchStep => ({
  url: p.stem.url,
  reference: referenceOf(p.item),
  depth: p.item.depth,
  from: p.item.from,
});

// Every way out of a reference lands here, so each is recorded once and the stylesheet that named it learns what it
// resolved to, a failure included: a part not held must not keep its live address in the stylesheet's rewrite. A
// record taken up again replaces the one it had, in its place; any other is found by its address when `key` says so.
function record(l: Live, item: Item, rec: Rec, at?: number, key = true): void {
  if (at !== undefined) l.records[at] = rec;
  else {
    if (key && !l.byUrl.has(rec.url)) l.byUrl.set(rec.url, l.records.length);
    l.records.push(rec);
  }
  rewrite(l, item, rec.ok && rec.sha256 ? rec.sha256 : null);
}

// A record that says only that this capture chose not to fetch an address: the document's boundary, the fetch count or
// the budget. Another reference to the same address that the capture would fetch takes it up again.
const RETAKEN: ReadonlySet<PartReason | undefined> = new Set([
  "third_party",
  "outside_the_document",
  "collapsed_srcset_family",
  "cap_reached",
  "budget_exhausted",
]);

function rewrite(l: Live, item: Item, sha256: string | null): void {
  if (item.owner === null) return;
  const at = l.byUrl.get(item.owner);
  const owner = at === undefined ? undefined : l.records[at];
  if (owner?.rewrite) owner.rewrite.push({ ref: item.ref, sha256 });
}

// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
export function nextFetch(plan: CapturePlan, context: StepContext): FetchStep | null {
  const l = live(plan);
  if (l.pending) return stepOf(l.pending);
  const { fence, at } = context;
  const ceiling =
    l.platform.ceiling === null
      ? Number.POSITIVE_INFINITY
      : Math.max(0, l.platform.ceiling - l.platform.margin - l.platform.spent);
  for (let item = shift(l); item; item = shift(l)) {
    l.discovered++;
    const cls: Classified = classifyReference(item.ref, item.against, fence);
    // Only the page's own references go here: a relative reference in a stylesheet resolves against the stylesheet.
    if (item.depth === 1 && !l.refToUrl.has(item.ref)) l.refToUrl.set(item.ref, cls.ok ? cls.url : null);
    const org = cls.ok ? originOf(cls.url, l.baseHost) : ({ origin: "unknown", host: null } as const);
    const stem: Rec = {
      url: cls.url,
      addressNorm: normalizeAddress(cls.url),
      ref: item.ref,
      kind: item.kind,
      via: item.where,
      from: item.from,
      depth: item.depth,
      region: item.region,
      regionBasis: item.regionBasis,
      origin: org.origin,
      host: org.host,
      ...(org.origin === "same_site" ? { approximate: true as const } : {}),
      ...(item.family ? { family: item.family } : {}),
      consideredAt: at,
      ok: false,
      status: null,
    };
    if (!cls.ok) {
      record(
        l,
        item,
        {
          ...stem,
          reason: cls.code,
          ...(cls.code === "unresolvable" ? { final: true as const } : {}),
          ...(cls.code === "refused_scheme" ? { scheme: cls.scheme } : {}),
        },
        undefined,
        false,
      );
      continue;
    }
    // One address is one record: a second reference resolves to what the first holds, and is taken up again only
    // where the first was not fetched by this capture's choice and this one would be.
    const pol = fetchPolicy(referenceOf(item), org.origin);
    const prior = l.byUrl.get(cls.url);
    const held = prior === undefined ? undefined : l.records[prior];
    if (held && !(pol.fetch && RETAKEN.has(held.reason))) {
      rewrite(l, item, held.ok && held.sha256 ? held.sha256 : null);
      continue;
    }
    const slot = held ? prior : undefined;
    // A reference the document does not need is recorded and not fetched: the record still says the page asked.
    if (!pol.fetch) {
      record(l, item, { ...stem, reason: pol.code });
      continue;
    }
    // Once the runtime has refused, every further request is refused too: the rest is outstanding, not failed. It is
    // tried again, so it is never what a later reference resolves to.
    if (l.platformHit || l.attempted >= ceiling) {
      l.outstanding.push({ ...item, retryUrl: cls.url });
      record(l, item, { ...stem, reason: "deferred" }, slot, false);
      continue;
    }
    if (l.attempted >= l.limits.count) {
      record(l, item, { ...stem, reason: "cap_reached", bound: l.limits.count }, slot);
      continue;
    }
    if (l.spent >= l.limits.budgetBytes) {
      record(l, item, { ...stem, reason: "budget_exhausted", bound: l.limits.budgetBytes }, slot);
      continue;
    }
    l.pending = slot === undefined ? { item, stem } : { item, stem, at: slot };
    return stepOf(l.pending);
  }
  return null;
}

// A stylesheet's own references are how backgrounds and fonts arrive, so they are followed, one level, each relative
// to the stylesheet and in its region; past the references bound they are counted, never held.
function follow(l: Live, item: Item, rec: Rec, bytes: Uint8Array | undefined): void {
  const css = item.kind === "stylesheet" || rec.contentType === "text/css";
  if (!css || !bytes || item.depth >= l.limits.cssDepth) return;
  rec.rewrite = [];
  for (const c of cssReferences(utf8Text(bytes))) {
    if (l.references >= pageBounds.references.bound) {
      l.overBound++;
      continue;
    }
    l.references++;
    push(l, {
      ref: c.url,
      kind: c.kind,
      where: `url() in ${rec.url}`,
      depth: item.depth + 1,
      from: rec.url,
      against: rec.url,
      region: rec.region,
      regionBasis: rec.regionBasis,
      owner: rec.url,
    });
  }
}

const mediaType = (ct: string | undefined): string | undefined => {
  const t = (ct ?? "").split(";")[0]?.trim().toLowerCase();
  return t ? t : undefined;
};

// canon:mqs8ht — A failed supporting file is recorded as failed
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export function settleFetch(plan: CapturePlan, outcome: FetchOutcome): { readonly keep: boolean } {
  const l = live(plan);
  const p = l.pending;
  if (!p) throw new Error("settleFetch: no step was given to settle");
  const { item, stem, at } = p;
  if (outcome.outcome === "fetched" && (!(outcome.bytes instanceof Uint8Array) || typeof outcome.sha256 !== "string"))
    throw new TypeError("settleFetch: a fetched outcome carries its bytes and their digest");
  if (outcome.outcome === "reused" && typeof outcome.known?.sha256 !== "string")
    throw new TypeError("settleFetch: a reused outcome carries the digest the record holds");
  l.pending = null;
  switch (outcome.outcome) {
    case "platform_limit": {
      l.attempted++;
      // The count at which the runtime said no is worth more than any documented figure: it came from this account,
      // on this plan, now. The caller records it and passes it back as the ceiling.
      if (!l.platformHit) {
        l.platformHit = true;
        l.observedCeiling = l.attempted + l.platform.spent;
      }
      l.outstanding.push({ ...item, retryUrl: stem.url });
      const rec: Rec = { ...stem, status: 0, reason: "platform_limit" };
      record(l, item, rec, at);
      return { keep: false };
    }
    case "failed": {
      l.attempted++;
      // The failed bucket is closed: a code the caller names that is not the source's answer, such as a host cooling
      // off, is a failed fetch with that code kept beside it; an unexplained failure is the source's.
      const named = outcome.reason;
      const reason: PartReason =
        named === "source_refused" || named === "fetch_failed" ? named : named ? "fetch_failed" : "source_refused";
      const rec: Rec = {
        ...stem,
        status: outcome.status ?? null,
        reason,
        ...(named && named !== reason ? { fetchReason: named } : {}),
        fetchedAt: outcome.fetchedAt,
      };
      record(l, item, rec, at);
      return { keep: false };
    }
    case "fetched": {
      l.attempted++;
      const size = outcome.bytes.length;
      if (size > l.limits.partBytes) {
        const rec: Rec = {
          ...stem,
          status: outcome.status ?? 200,
          reason: "too_large",
          size,
          bound: l.limits.partBytes,
          fetchedAt: outcome.fetchedAt,
        };
        record(l, item, rec, at);
        return { keep: false };
      }
      l.spent += size;
      const ct = mediaType(outcome.contentType);
      const rec: Rec = {
        ...stem,
        ok: true,
        status: outcome.status ?? 200,
        sha256: outcome.sha256,
        size,
        ...(ct ? { contentType: ct } : {}),
        fetchedAt: outcome.fetchedAt,
        fetchedThisCapture: true,
      };
      record(l, item, rec, at);
      follow(l, item, rec, outcome.bytes);
      return { keep: true };
    }
    case "reused": {
      const k = outcome.known;
      const ct = mediaType(k.contentType);
      // A reader must never be led to believe a byte was verified against the source in this capture when it was not.
      const rec: Rec = {
        ...stem,
        ok: true,
        sha256: k.sha256,
        ...(isCount(k.size) ? { size: k.size } : {}),
        ...(ct ? { contentType: ct } : {}),
        fetchedThisCapture: false,
        reusedFrom: k.lastFetchedBy ?? null,
        reusedFromFetchedAt: k.lastFetched ?? null,
        reusedStableSince: k.stableSince ?? null,
        reusedSeenInDocuments: k.documents ?? 0,
      };
      record(l, item, rec, at);
      follow(l, item, rec, outcome.bytes);
      return { keep: false };
    }
  }
}

const RETAINED: ReadonlySet<PartReason | undefined> = new Set([
  "source_refused",
  "fetch_failed",
  "too_large",
  "platform_limit",
]);

function rekey(l: Live): void {
  l.byUrl.clear();
  l.records.forEach((r, i) => {
    if ((r.ok || RETAINED.has(r.reason) || RETAKEN.has(r.reason)) && !l.byUrl.has(r.url)) l.byUrl.set(r.url, i);
  });
}

export function resumeCapture(
  plan: CapturePlan,
  options: Omit<PlanOptions, "limits"> = {},
): { readonly ok: true } | { readonly ok: false; readonly code: "limit_invalid"; readonly limit: string } {
  const l = live(plan);
  const figures = platformFigures(options);
  if (!figures.ok) return figures;
  l.platform = figures.value;
  l.platformHit = false;
  l.observedCeiling = null;
  l.attempted = 0;
  // A held-back part is tried again, so its earlier row goes: leaving it would count it twice.
  const retry = new Set(l.outstanding.map((o) => o.retryUrl));
  const before = l.records.length;
  l.records = l.records.filter(
    (r) => !((r.reason === "deferred" || r.reason === "platform_limit") && retry.has(r.url)),
  );
  l.discovered -= before - l.records.length;
  rekey(l);
  const items = l.outstanding;
  l.outstanding = [];
  for (const { retryUrl: _, ...item } of items) push(l, item);
  return { ok: true };
}

function countOf(records: readonly Rec[], reasons: readonly PartReason[]): number {
  return records.filter((r) => !r.ok && r.reason !== undefined && reasons.includes(r.reason)).length;
}

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:08b9zg — No live link survives in a render companion, and no address is lost
// canon:2c79mb — Every link is put in one of four partitions
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export function finishCapture(plan: CapturePlan, html: string, context: FinishContext): CaptureResult {
  const l = live(plan);
  const { fence, primarySha } = context;
  l.asOf ??= context.at;
  const asOf = l.asOf;

  // A script resolves to the dead placeholder though its bytes are held: it is captured, never referenced.
  const resolve: Resolve = (ref, kind) => {
    const trimmed = String(ref ?? "").trim();
    if (!trimmed) return null;
    if (kind === "script") return UNAVAILABLE;
    let abs: string | null;
    if (l.refToUrl.has(trimmed)) abs = l.refToUrl.get(trimmed) ?? null;
    else {
      const c = classifyReference(trimmed, l.docBase, fence);
      abs = c.ok ? c.url : null;
    }
    if (abs === null) return UNAVAILABLE;
    const at = l.byUrl.get(abs);
    const rec = at === undefined ? undefined : l.records[at];
    if (!rec || rec.kind === "script" || !rec.ok || !rec.sha256) return UNAVAILABLE;
    return placeholderFor(rec.sha256);
  };

  // canon:07z5wt — Site furniture is a classification on a link, never a deletion
  // Every link says whether it sat in furniture, and says so explicitly when it did not; one citation written two ways
  // is one link, contained when any of its writings was.
  const contain = (link: Link, basis: string | null): void => {
    if (basis) {
      if (link.chrome !== true) {
        link.chrome = true;
        link.chromeBasis = basis;
      }
    } else if (link.chrome !== true) {
      link.chrome = false;
      link.chromeBasis = null;
    }
  };
  const seen = new Map(l.links.map((x) => [`${x.type}\u0000${x.citation ?? x.address ?? x.ref}`, x]));
  const classifyLink: ClassifyLink = (ref) => {
    const raw = String(ref ?? "").trim();
    const basis = l.chrome.get(raw) ?? null;
    // Keyed on the citation, so links into two parts of one report are two links.
    const note = (type: LinkType, address: string | null, extra: Partial<Link>): void => {
      const key = `${type}\u0000${extra.citation ?? address ?? raw}`;
      const had = seen.get(key);
      if (had) {
        contain(had, basis);
        return;
      }
      const o = address ? originOf(address, l.baseHost) : null;
      const link: Link = {
        ref: raw,
        type,
        address,
        asOf,
        ...(o
          ? { origin: o.origin, host: o.host, ...(o.origin === "same_site" ? { approximate: true as const } : {}) }
          : {}),
        ...extra,
        chrome: false,
        chromeBasis: null,
      };
      contain(link, basis);
      seen.set(key, link);
      l.links.push(link);
    };
    if (!raw) return { type: "refused", wrapper: linkWrapper.refused(), address: null };
    // An in-page anchor is an element of this very page, decided for good.
    if (raw.startsWith("#")) {
      note("anchor", l.base, { fragment: fragmentOf(raw), citation: normalizeCitation(l.base + raw) });
      return { type: "anchor", wrapper: linkWrapper.anchor(raw), address: null };
    }
    const cls = classifyReference(raw, l.docBase, fence);
    if (!cls.ok) {
      note("refused", cls.url, { reason: cls.code, ...(cls.code === "refused_scheme" ? { scheme: cls.scheme } : {}) });
      return { type: "refused", wrapper: linkWrapper.refused(), address: null };
    }
    const citation = normalizeCitation(parseUrl(raw, l.docBase)?.toString() ?? cls.url);
    const at = l.byUrl.get(cls.url);
    const held = at === undefined ? undefined : l.records[at];
    if (held?.ok && held.sha256) {
      note("intra", cls.url, { sha256: held.sha256, fragment: fragmentOf(raw), citation });
      return { type: "intra", wrapper: linkWrapper.intra(held.sha256), address: cls.url };
    }
    note("deferred", cls.url, { heldAtCapture: false, fragment: fragmentOf(raw), citation });
    return { type: "deferred", wrapper: linkWrapper.deferred(cls.url), address: cls.url };
  };
  // A link restored from an earlier finish keeps its containment.
  for (const x of l.links) contain(x, l.chrome.get(String(x.ref ?? "").trim()) ?? null);

  const companion = renderCompanion(html, { resolve, classifyLink, primarySha, at: asOf });
  const records = l.records.map((r): PartRecord => (r.rewrite ? { ...r, rewrite: [...r.rewrite] } : { ...r }));
  const links = l.links.map((x): LinkRecord => ({ ...x }));
  const held = l.records.filter((r) => r.ok);
  const reused = held.filter((r) => r.fetchedThisCapture === false).length;
  const byReason = (reason: PartReason): number => l.records.filter((r) => r.reason === reason).length;
  const byOrigin = (o: string): number => l.records.filter((r) => r.origin === o).length;
  const byType = (t: LinkType): number => l.links.filter((x) => x.type === t).length;
  const counts: CaptureCounts = {
    fetched: held.length,
    failed: countOf(l.records, ["source_refused", "fetch_failed", "too_large"]),
    refused: countOf(l.records, ["refused_scheme", "refused_locator", "unresolvable"]),
    skipped: countOf(l.records, [
      "outside_the_document",
      "third_party",
      "collapsed_srcset_family",
      "cap_reached",
      "budget_exhausted",
      "platform_limit",
      "deferred",
    ]),
    platformLimited: byReason("platform_limit"),
    deferred: byReason("deferred"),
    reused,
    scriptsHeldUnreferenced: held.filter((r) => r.kind === "script").length,
    bytes: l.spent,
    notFetched: {
      third_party: byReason("third_party"),
      outside_the_document: byReason("outside_the_document"),
      collapsed_srcset_family: byReason("collapsed_srcset_family"),
    },
    byOrigin: {
      same_host: byOrigin("same_host"),
      same_site: byOrigin("same_site"),
      third_party: byOrigin("third_party"),
    },
    links: {
      anchor: byType("anchor"),
      intra: byType("intra"),
      deferred: byType("deferred"),
      refused: byType("refused"),
    },
  };
  const truncated = byReason("cap_reached") > 0;
  const budgetExhausted = byReason("budget_exhausted") > 0;
  const outstanding = l.outstanding.length + (l.pending ? 1 : 0) + l.queued;
  return {
    companion,
    records,
    links,
    counts,
    limits: { ...l.limits },
    discovered: l.discovered,
    attempted: l.attempted,
    truncated,
    budgetExhausted,
    referencesOverBound: l.overBound,
    outstanding,
    complete:
      !l.platformHit &&
      !truncated &&
      !budgetExhausted &&
      counts.deferred === 0 &&
      outstanding === 0 &&
      l.overBound === 0,
    platform: {
      limited: l.platformHit,
      observedCeiling: l.observedCeiling,
      ceilingUsed: l.platform.ceiling,
      spent: l.attempted + l.platform.spent,
    },
    spread: partFetchSpread(records),
    generated: asOf,
  };
}

// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export function manifestOf(
  result: CaptureResult,
  files: {
    readonly primaryFile: string;
    readonly primarySha: string;
    readonly companionFile: string;
    readonly companionSha: string;
  },
): Manifest {
  return {
    version: 1,
    derived: true,
    of: files.primaryFile,
    ofSha256: files.primarySha,
    render: files.companionFile,
    renderSha256: files.companionSha,
    placeholderScheme: "about:capture#<sha256>",
    unavailable: UNAVAILABLE,
    generated: result.generated,
    limits: result.limits,
    discovered: result.discovered,
    attempted: result.attempted,
    truncated: result.truncated,
    budgetExhausted: result.budgetExhausted,
    referencesOverBound: result.referencesOverBound,
    outstanding: result.outstanding,
    complete: result.complete,
    platform: result.platform,
    partFetchSpread: result.spread,
    counts: result.counts,
    subresources: result.records,
    links: result.links,
  };
}

/** How many priority lists taking up the work list has read: constant per reference taken, whatever the list's length. */
export const queueSteps = (plan: CapturePlan): number => live(plan).steps;

// ---- storing a plan ----

const PLAN_VERSION = "found/html-capture plan 1";

export function planJson(plan: CapturePlan): unknown {
  const l = live(plan);
  return {
    version: PLAN_VERSION,
    base: l.base,
    docBase: l.docBase,
    limits: { ...l.limits },
    platform: { ...l.platform },
    queue: remaining(l),
    records: l.records,
    refToUrl: [...l.refToUrl],
    chrome: [...l.chrome],
    pending: l.pending,
    outstanding: l.outstanding,
    links: l.links,
    asOf: l.asOf,
    attempted: l.attempted,
    discovered: l.discovered,
    spent: l.spent,
    platformHit: l.platformHit,
    observedCeiling: l.observedCeiling,
    overBound: l.overBound,
    references: l.references,
  };
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const optional = (o: Obj, k: string, check: (v: unknown) => boolean): boolean => !(k in o) || check(o[k]);
const strOrNull = (v: unknown): boolean => v === null || isStr(v);
const KINDS: ReadonlySet<unknown> = new Set(["stylesheet", "css-asset", "font", "icon", "image", "media", "script"]);
const REGIONS: ReadonlySet<unknown> = new Set(["body", "furniture"]);
const REASONS: ReadonlySet<unknown> = new Set([
  "refused_scheme",
  "unresolvable",
  "refused_locator",
  "third_party",
  "outside_the_document",
  "collapsed_srcset_family",
  "source_refused",
  "fetch_failed",
  "too_large",
  "cap_reached",
  "budget_exhausted",
  "deferred",
  "platform_limit",
]);
const ORIGINS: ReadonlySet<unknown> = new Set(["same_host", "same_site", "third_party", "unknown"]);
const TYPES: ReadonlySet<unknown> = new Set(["anchor", "intra", "deferred", "refused"]);

const isFamily = (v: unknown): boolean => isObj(v) && isCount(v.size) && typeof v.collapsed === "boolean";

function isItem(v: unknown): v is Item {
  return (
    isObj(v) &&
    isStr(v.ref) &&
    KINDS.has(v.kind) &&
    isStr(v.where) &&
    isCount(v.depth) &&
    strOrNull(v.from) &&
    isStr(v.against) &&
    REGIONS.has(v.region) &&
    isStr(v.regionBasis) &&
    strOrNull(v.owner) &&
    optional(v, "family", isFamily) &&
    optional(v, "retryUrl", isStr)
  );
}

function isRecord(v: unknown): v is Rec {
  if (!isObj(v)) return false;
  return (
    (v.status === null || isCount(v.status)) &&
    ["url", "addressNorm", "ref", "via", "regionBasis", "consideredAt"].every((k) => isStr(v[k])) &&
    KINDS.has(v.kind) &&
    strOrNull(v.from) &&
    isCount(v.depth) &&
    REGIONS.has(v.region) &&
    ORIGINS.has(v.origin) &&
    strOrNull(v.host) &&
    typeof v.ok === "boolean" &&
    optional(v, "approximate", (x) => x === true) &&
    optional(v, "family", isFamily) &&
    optional(v, "reason", (x) => REASONS.has(x)) &&
    optional(v, "final", (x) => x === true) &&
    ["scheme", "fetchReason", "sha256", "contentType", "fetchedAt"].every((k) => optional(v, k, isStr)) &&
    ["bound", "size", "reusedSeenInDocuments"].every((k) => optional(v, k, isCount)) &&
    optional(v, "fetchedThisCapture", (x) => typeof x === "boolean") &&
    ["reusedFrom", "reusedFromFetchedAt", "reusedStableSince"].every((k) => optional(v, k, strOrNull)) &&
    optional(v, "rewrite", (x) => Array.isArray(x) && x.every((w) => isObj(w) && isStr(w.ref) && strOrNull(w.sha256)))
  );
}

function isLink(v: unknown): v is Link {
  return (
    isObj(v) &&
    isStr(v.ref) &&
    TYPES.has(v.type) &&
    strOrNull(v.address) &&
    isStr(v.asOf) &&
    optional(v, "origin", (x) => ORIGINS.has(x)) &&
    optional(v, "host", strOrNull) &&
    optional(v, "approximate", (x) => x === true) &&
    optional(v, "fragment", strOrNull) &&
    ["citation", "sha256", "scheme"].every((k) => optional(v, k, isStr)) &&
    optional(v, "heldAtCapture", (x) => x === false) &&
    optional(v, "reason", (x) => x === "refused_scheme" || x === "unresolvable" || x === "refused_locator") &&
    typeof v.chrome === "boolean" &&
    strOrNull(v.chromeBasis)
  );
}

const pairs = (v: unknown, value: (x: unknown) => boolean): v is [string, unknown][] =>
  Array.isArray(v) && v.every((p) => Array.isArray(p) && p.length === 2 && isStr(p[0]) && value(p[1]));

export function readPlan(
  value: unknown,
): { readonly ok: true; readonly plan: CapturePlan } | { readonly ok: false; readonly code: "plan_unreadable" } {
  const bad = { ok: false, code: "plan_unreadable" } as const;
  if (!isObj(value) || value.version !== PLAN_VERSION || !isStr(value.base) || !isStr(value.docBase)) return bad;
  const base = parseUrl(value.base);
  if (!parseUrl(value.docBase)) return bad;
  const lim = value.limits;
  const pf = value.platform;
  if (!base || !isObj(lim) || !isObj(pf)) return bad;
  const limits = { count: lim.count, partBytes: lim.partBytes, budgetBytes: lim.budgetBytes, cssDepth: lim.cssDepth };
  for (const k of ["count", "partBytes", "budgetBytes", "cssDepth"] as const) {
    const v = limits[k];
    if (!isCount(v) || v > captureLimits[k]) return bad;
  }
  if (!(pf.ceiling === null || isCount(pf.ceiling)) || !isCount(pf.margin) || !isCount(pf.spent)) return bad;
  const { queue, records, outstanding, links, pending } = value;
  if (!Array.isArray(queue) || !queue.every(isItem)) return bad;
  if (!Array.isArray(records) || !records.every(isRecord)) return bad;
  if (!Array.isArray(outstanding) || !outstanding.every(isItem)) return bad;
  if (!Array.isArray(links) || !links.every(isLink)) return bad;
  if (!pairs(value.refToUrl, strOrNull) || !pairs(value.chrome, isStr)) return bad;
  const pendingAt = (p: Obj): boolean =>
    !("at" in p) || (isCount(p.at) && p.at < records.length && RETAKEN.has((records[p.at] as Rec).reason));
  if (!(pending === null || (isObj(pending) && isItem(pending.item) && isRecord(pending.stem) && pendingAt(pending))))
    return bad;
  const n = ["attempted", "discovered", "spent", "overBound", "references"] as const;
  if (!n.every((k) => isCount(value[k]))) return bad;
  if (!strOrNull(value.asOf) || typeof value.platformHit !== "boolean") return bad;
  if (!(value.observedCeiling === null || isCount(value.observedCeiling))) return bad;
  const l: Live = {
    base: value.base,
    docBase: value.docBase,
    baseHost: base.hostname.toLowerCase() || null,
    limits: limits as CaptureLimits,
    platform: { ceiling: pf.ceiling, margin: pf.margin, spent: pf.spent },
    queue: new Map(),
    queued: 0,
    records: records.map((r) => ({ ...r, ...(r.rewrite ? { rewrite: [...r.rewrite] } : {}) })),
    byUrl: new Map(),
    refToUrl: new Map(value.refToUrl as [string, string | null][]),
    chrome: new Map(value.chrome as [string, string][]),
    pending: pending === null ? null : (pending as unknown as Pending),
    outstanding: [...outstanding],
    links: links.map((x) => ({ ...x })),
    asOf: value.asOf as string | null,
    attempted: value.attempted as number,
    discovered: value.discovered as number,
    spent: value.spent as number,
    platformHit: value.platformHit,
    observedCeiling: value.observedCeiling as number | null,
    overBound: value.overBound as number,
    references: value.references as number,
    steps: 0,
  };
  rekey(l);
  for (const item of queue) push(l, item);
  return { ok: true, plan: sealed(l) };
}
