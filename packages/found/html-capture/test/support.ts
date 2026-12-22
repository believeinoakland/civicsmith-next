// A capture driven through the contract against a fake source, as a caller in the intake tier drives it: no network
// and no store, every outcome scripted.

import { createHash } from "node:crypto";
import {
  beginCapture,
  type CapturePlan,
  type CaptureResult,
  type FetchOutcome,
  finishCapture,
  type KnownAsset,
  type Manifest,
  manifestOf,
  nextFetch,
  normalizeAddress,
  type PartRecord,
  type PlanOptions,
  planJson,
  readPlan,
  resumeCapture,
  reuseDecision,
  settleFetch,
} from "../contract.ts";

export const BASE = "https://example.org/docs/page.html";
export const ORIGIN = "https://example.org";
export const PRIMARY = "p".repeat(64);
export const NOW = "2026-09-26T12:00:00Z";
export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const hex = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
export const isPublic = (u: string): boolean =>
  /^https:\/\//.test(u) && !/^https:\/\/(localhost|10\.|127\.|192\.168\.)/.test(u);

/** What the fake source answers for an address. */
export type Answer =
  | string
  | { readonly bytes: Uint8Array; readonly contentType?: string; readonly status?: number }
  | { readonly ok: false; readonly status?: number; readonly reason?: string };
export type Site = Readonly<Record<string, Answer | (() => Answer)>>;

/** The runtime's refusal of another request, as the caller recognises it. */
export class PlatformLimit extends Error {}

export interface RunOptions extends PlanOptions {
  readonly site?: Site;
  readonly siteLookup?: (addressNorm: string) => KnownAsset | null;
  readonly readBack?: (sha256: string) => string | null;
  readonly now?: string;
  readonly freshWindowMs?: number;
  readonly minDocuments?: number;
  readonly resume?: unknown;
}

export interface Run {
  readonly result: CaptureResult;
  readonly manifest: Manifest;
  readonly companionSha: string;
  readonly plan: CapturePlan;
  readonly resumeState: unknown;
  readonly calls: string[];
  readonly puts: Map<string, Uint8Array>;
  readonly checked: string[];
  rec(path: string): PartRecord[];
  one(path: string): PartRecord | undefined;
}

export const full = (path: string): string => (path.startsWith("http") ? path : ORIGIN + path);

export function run(html: string, options: RunOptions = {}): Run {
  const { site = {}, siteLookup, readBack, now = NOW, freshWindowMs, minDocuments, resume, ...planOptions } = options;
  const calls: string[] = [];
  const puts = new Map<string, Uint8Array>();
  const checked: string[] = [];
  const fence = (u: string): boolean => {
    checked.push(u);
    return isPublic(u);
  };
  let plan: CapturePlan;
  if (resume !== undefined) {
    const r = readPlan(JSON.parse(JSON.stringify(resume)));
    if (!r.ok) throw new Error(r.code);
    plan = r.plan;
    const { limits: _, ...figures } = planOptions;
    const ok = resumeCapture(plan, figures);
    if (!ok.ok) throw new Error(ok.code);
  } else {
    const b = beginCapture({ html, base: BASE }, planOptions);
    if (!b.ok) throw new Error(b.code);
    plan = b.plan;
  }
  for (let step = nextFetch(plan, { fence, at: now }); step; step = nextFetch(plan, { fence, at: now })) {
    const known = siteLookup ? siteLookup(normalizeAddress(step.url)) : null;
    if (known) {
      const d = reuseDecision(step.reference, known, {
        now: Date.parse(now),
        ...(freshWindowMs === undefined ? {} : { freshWindowMs }),
        ...(minDocuments === undefined ? {} : { minDocuments }),
      });
      if (d.reuse) {
        const text = readBack?.(known.sha256);
        settleFetch(plan, { outcome: "reused", known, ...(text == null ? {} : { bytes: enc(text) }) });
        continue;
      }
    }
    calls.push(step.url);
    let outcome: FetchOutcome;
    try {
      const v = site[step.url];
      const a: Answer = v === undefined ? `body of ${step.url}` : typeof v === "function" ? v() : v;
      if (typeof a === "string") {
        const bytes = enc(a);
        outcome = {
          outcome: "fetched",
          bytes,
          sha256: hex(bytes),
          status: 200,
          contentType: step.url.endsWith(".css") ? "text/css" : "image/png",
          fetchedAt: now,
        };
      } else if ("ok" in a) {
        outcome = {
          outcome: "failed",
          status: a.status ?? null,
          ...(a.reason ? { reason: a.reason } : {}),
          fetchedAt: now,
        };
      } else {
        outcome = {
          outcome: "fetched",
          bytes: a.bytes,
          sha256: hex(a.bytes),
          ...(a.status === undefined ? {} : { status: a.status }),
          ...(a.contentType === undefined ? {} : { contentType: a.contentType }),
          fetchedAt: now,
        };
      }
    } catch (e) {
      outcome =
        e instanceof PlatformLimit
          ? { outcome: "platform_limit" }
          : { outcome: "failed", reason: "fetch_failed", fetchedAt: now };
    }
    const { keep } = settleFetch(plan, outcome);
    if (keep && outcome.outcome === "fetched") puts.set(outcome.sha256, outcome.bytes);
  }
  const result = finishCapture(plan, html, { fence, primarySha: PRIMARY, at: now });
  const companionBytes = enc(result.companion);
  const companionSha = hex(companionBytes);
  puts.set(companionSha, companionBytes);
  const manifest = manifestOf(result, {
    primaryFile: "snapshots/page.html",
    primarySha: PRIMARY,
    companionFile: "snapshots/page.html.render.html",
    companionSha,
  });
  const rec = (path: string): PartRecord[] => result.records.filter((r) => r.url === full(path));
  return {
    result,
    manifest,
    companionSha,
    plan,
    resumeState: result.outstanding ? planJson(plan) : null,
    calls,
    puts,
    checked,
    rec,
    one: (path) => rec(path)[0],
  };
}

/** The record for `path`, which the test expects to exist. */
export function must(r: Run, path: string): PartRecord {
  const x = r.one(path);
  if (!x) throw new Error(`no record for ${path}`);
  return x;
}

export const FAILED = ["source_refused", "fetch_failed", "too_large"];
export const REFUSED = ["refused_scheme", "refused_locator", "unresolvable"];
export const SKIPPED = [
  "outside_the_document",
  "third_party",
  "collapsed_srcset_family",
  "cap_reached",
  "budget_exhausted",
  "platform_limit",
  "deferred",
];
