// The three digests of one page under one handler, the byte-level comparison built on them, the fidelity of a held
// rendition, and the profile record written onto a capture.
//
// A page has three kinds of region: evidentiary (its substance), presentational (furniture around it) and mechanical
// (machinery rebuilt on every response). The identity digest is the raw bytes'; the rendition digest normalizes the
// mechanical regions (would it look the same?); the evidentiary digest normalizes the presentational ones too (has its
// substance changed?). Normalizing is always on a copy: a misclassification is recoverable and never destroys evidence.

import { type ByteInput, decodeText } from "@civicsmith/found-formats-container";
import type {
  Applied,
  Comparison,
  Confidence,
  Digests,
  Fidelity,
  Identification,
  NormalisingRule,
  Page,
  PageContext,
  ProfileRecord,
  StackHandler,
  Subresource,
} from "../../contract.ts";
import { utf8 } from "../platform.ts";
import { sha256Bytes, sha256Text } from "../sha256.ts";
import { pageFacts } from "./scan.ts";

const PLACEHOLDER = "\u0000BIO-NORMALISED\u0000";

const ENTITY: Readonly<Record<string, string>> = { amp: "&", "#39": "'", quot: '"', lt: "<", gt: ">", nbsp: " " };
/** Decodes the six entities a page's keys are written with, in one pass, so `&amp;lt;` reads `&lt;`. */
export function unescapeHtml(s: string): string {
  return String(s).replace(/&(amp|#39|quot|lt|gt|nbsp);/g, (_, e: string) => ENTITY[e] ?? "");
}

export function bytesOf(input: ByteInput): Uint8Array {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  return Uint8Array.from(input as readonly number[]);
}

interface Normalised {
  readonly text: string;
  readonly found: Applied[];
  readonly bytes: number;
  readonly missed?: true;
}

/** A handler's rules applied to a copy of the text: the middle group of each match normalized, and what was touched. */
export function applyRules(text: string, rules: readonly NormalisingRule[]): Normalised {
  let out = String(text);
  const found: Applied[] = [];
  for (const rule of rules) {
    let count = 0;
    let bytes = 0;
    for (const re of rule.patterns) {
      if (!(re instanceof RegExp)) continue;
      out = out.replace(re, (whole: string, pre?: string, mid?: string, post?: string) => {
        if (!mid || !mid.length) return whole;
        count++;
        bytes += mid.length;
        return (pre ?? "") + PLACEHOLDER + (post ?? "");
      });
    }
    if (count) found.push({ rule: rule.key, region: rule.region, count, bytes });
  }
  return { text: out, found, bytes: found.reduce((n, f) => n + f.bytes, 0) };
}

/** Everything outside a handler's declared boundary normalized as presentational. A boundary that does not match
 *  normalizes nothing, and says so: a missed boundary is never read as a page with no content. */
export function applyBoundary(text: string, boundary: RegExp | null): Normalised {
  if (!(boundary instanceof RegExp)) return { text, found: [], bytes: 0 };
  const m = boundary.exec(String(text));
  const inner = m?.[1];
  if (!inner) return { text, found: [], bytes: 0, missed: true };
  const outside = String(text).length - inner.length;
  return {
    text: PLACEHOLDER + inner + PLACEHOLDER,
    found: [{ rule: "outside_the_document", region: "presentational", count: 1, bytes: outside }],
    bytes: outside,
  };
}

// The encoding the caller knows: its `charset`, else the charset of its content type or of the response's header.
function declaredCharset(ctx: PageContext): string | undefined {
  if (typeof ctx.charset === "string" && ctx.charset) return ctx.charset;
  const ct = String(ctx.contentType ?? ctx.headers?.["content-type"] ?? "");
  const m = /;\s*charset\s*=\s*"?([^";\s]+)/i.exec(ct);
  return m?.[1];
}

const tryRules = (h: StackHandler, page: Page): readonly NormalisingRule[] => {
  try {
    const r = h.rules ? h.rules(page) : [];
    return Array.isArray(r) ? r : [];
  } catch {
    return [];
  }
};
const tryBoundary = (h: StackHandler, page: Page): RegExp | null => {
  try {
    return h.boundary ? h.boundary(page) : null;
  } catch {
    return null;
  }
};

export function digests(input: ByteInput, handler: StackHandler, ctx: PageContext = {}): Digests {
  const bytes = bytesOf(input);
  const identity = sha256Bytes(bytes);
  if (!handler.textual) return { identity, rendition: identity, evidentiary: identity, applied: [], textual: false };
  const declared = declaredCharset(ctx);
  const dec = decodeText(bytes, {
    declared: declared ?? null,
    kind: "html",
    name: ctx.name ?? ctx.locator ?? declared ?? null,
  });
  // An encoding that cannot be decoded is compared byte for byte, never on replacement characters.
  if (!dec.ok)
    return {
      identity,
      rendition: identity,
      evidentiary: identity,
      applied: [],
      textual: false,
      undecodable: { code: dec.code, name: dec.name },
      why: "encoding_unsupported",
    };
  const text = dec.text;
  // The handler's rules are chosen from what the caller knows of the page (its address, and the text it passes, if
  // any), never from each capture's own text, so two captures compared are normalized by the same rules.
  const page: Page = {
    context: ctx,
    facts: pageFacts({ ...(typeof ctx.text === "string" ? { text: ctx.text } : {}) }),
  };
  const rules = tryRules(handler, page);
  // Machinery first: a token can sit inside the document's boundary, and normalizing the boundary first would hide it.
  const r1 = applyRules(
    text,
    rules.filter((r) => r.region === "mechanical"),
  );
  const b = applyBoundary(r1.text, tryBoundary(handler, page));
  // A declared boundary that missed normalizes nothing beyond the machinery; only a handler declaring none uses its
  // presentational rules.
  const r2 = b.found.length
    ? b
    : b.missed
      ? { text: r1.text, found: [], bytes: 0 }
      : applyRules(
          r1.text,
          rules.filter((r) => r.region === "presentational"),
        );
  return {
    identity,
    rendition: sha256Bytes(utf8(r1.text)),
    evidentiary: sha256Text(r2.text),
    applied: [...r1.found, ...r2.found],
    boundaryMissed: b.missed === true,
    mechanicalBytes: r1.bytes,
    presentationalBytes: r2.bytes,
    textual: true,
    encoding: {
      name: dec.encoding,
      assumed: dec.assumed,
      replaced: dec.replaced,
      replacedRatio: dec.replacedRatio,
      disagree: dec.disagree,
    },
  };
}

// canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
export function compare(
  before: ByteInput,
  after: ByteInput,
  handler: StackHandler,
  ctx: PageContext = {},
  confidence: Confidence = "none",
): Comparison {
  const a = digests(before, handler, ctx);
  const b = digests(after, handler, ctx);
  const base = {
    handler: handler.key,
    confidence,
    artifacts: [...new Set([...a.applied, ...b.applied].map((x) => x.rule))],
    applied: a.applied,
    digests: { before: a, after: b },
  };
  if (a.identity === b.identity) return { ...base, verdict: "identical", evidentiaryChange: false };
  // Without a certain handler the narrowing rules are not trusted: silence is safer than a wrong "unchanged".
  if (confidence !== "certain" && !handler.conservative)
    return { ...base, verdict: "undetermined", evidentiaryChange: null };
  if (a.evidentiary !== b.evidentiary) return { ...base, verdict: "changed", evidentiaryChange: true };
  if (a.rendition !== b.rendition) return { ...base, verdict: "restyled", evidentiaryChange: false };
  return { ...base, verdict: "unchanged", evidentiaryChange: false };
}

export function fidelity(
  manifest: { readonly subresources?: readonly Subresource[] } | null,
  handler: StackHandler,
): Fidelity {
  const all = manifest && Array.isArray(manifest.subresources) ? manifest.subresources : [];
  const parts = all.filter((p): p is Subresource => !!p && typeof p === "object");
  // A handler that cannot say is answered in the safe direction: not ignorable, and critical.
  const ignorable = (p: Subresource): boolean => {
    try {
      return !!handler.ignorable?.(p);
    } catch {
      return false;
    }
  };
  const critical = (p: Subresource): boolean => {
    try {
      return handler.renderCritical ? !!handler.renderCritical(p) : true;
    } catch {
      return true;
    }
  };
  const missing = parts.filter((p) => !p.ok && !ignorable(p));
  if (!missing.length) return { level: "faithful", missing: [], critical: [] };
  const crit = missing.filter(critical);
  if (crit.length) return { level: "insufficient", missing, critical: crit };
  return { level: "degraded", missing, critical: [] };
}

// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
export function profileRecord(id: Identification, at: string): ProfileRecord {
  return {
    handler: id.handler.key,
    handlerVersion: id.handler.version,
    confidence: id.confidence,
    signals: id.signals,
    documentKind: id.kind ?? "unknown",
    considered: id.considered,
    at,
    note: id.why ?? null,
  };
}
