// The content-type axis: a registry of the same shape as the stack axis, empty until a composer registers types, and
// its walk over them. A type whose key is held already replaces it in its own slot, so the order a composer registered
// in, which decides, never moves; the walk stops at the first certain detection. What else a document is, which the
// stopping walk cannot see, is asked of every later type in a second pass that changes no verdict.

import type {
  Classification,
  ClassifyContext,
  ClassifyInput,
  Considered,
  ContentRegistry,
  ContentType,
  Registered,
} from "../../contract.ts";
import { confidenceRank } from "../ladder.ts";
import { viewOf } from "./held.ts";
import { CLASSIFY_WHOLE_MAX_CHARS, classificationView, VIEW_LIMITS } from "./view.ts";

/** What a classification answers when no registered type is a fallback: not a content type, it reads nothing, so
 *  reading and assessment claim nothing. */
export const noType: ContentType = Object.freeze({
  key: "unregistered",
  version: 0,
  fallback: true,
  watching: "substance" as const,
  detect: () => ({ match: false, confidence: "none" as const }),
});

/** Over this many characters, `classifyYielding` gives the thread back before each detect. */
export const CLASSIFY_YIELD_AT_CHARS = 256 * 1024;
/** Every detect of one classification shares a count of characters examined; past this many times the text's length
 *  for each registered type (one type's runaway), no further type is asked, and the answer says which it stopped at. */
export const CLASSIFY_WORK_FACTOR = 4;

/** The protective bounds of classification, as the contract states them, from the constants the code reads. */
export const CLASSIFY_LIMITS = Object.freeze({
  wholeMax: CLASSIFY_WHOLE_MAX_CHARS,
  yieldAt: CLASSIFY_YIELD_AT_CHARS,
  workFactor: CLASSIFY_WORK_FACTOR,
  view: VIEW_LIMITS,
});

// What the types are handed: the text bounded to the view over the whole-classification bound, which part of the text
// that is, and the shared work count.
function bounded(input: ClassifyInput, typeCount: number) {
  const whole = typeof input.text === "string" ? input.text : "";
  const over = whole.length > CLASSIFY_WHOLE_MAX_CHARS;
  const v = over ? classificationView(whole, Array.isArray(input.sheets) ? input.sheets : null) : null;
  const text = v ? v.view : whole;
  const work = { chars: 0, limit: CLASSIFY_WORK_FACTOR * text.length * Math.max(1, typeCount) };
  const ctx: ClassifyContext = {
    ...input,
    text,
    view: viewOf(input.view),
    window: { from: 0, to: text.length, of: whole.length },
    work,
  };
  const classifiedOver = v
    ? {
        chars: v.chars,
        of: v.of,
        headChars: v.headChars,
        windows: v.windows,
        sheetHeads: v.sheetHeads,
        headsUsed: v.headsUsed,
      }
    : null;
  return { ctx, work, classifiedOver };
}

// The one walk behind `classify` and `classifyYielding`, yielding before every detect it runs. A detect that throws in
// the main walk leaves it; one in the second pass is recorded as such, a recognizer that cannot answer being a
// different fact from one that answered no.
function* walk(all: readonly ContentType[], input: ClassifyInput): Generator<ContentType, Classification> {
  const { ctx, work, classifiedOver } = bounded(input, all.length);
  const considered: Considered[] = [];
  let best: {
    member: ContentType;
    confidence: Considered["confidence"] & string;
    signals: Considered["signals"];
  } | null = null;
  let stopped: string | null = null;
  for (const m of all) {
    if (work.chars > work.limit) {
      stopped = m.key;
      break;
    }
    yield m;
    const d = m.detect(ctx);
    if (!d.match) continue;
    const signals = d.signals ?? [];
    considered.push({ key: m.key, confidence: d.confidence, signals });
    if (!best || confidenceRank(d.confidence) > confidenceRank(best.confidence))
      best = { member: m, confidence: d.confidence, signals };
    if (d.confidence === "certain") break;
  }
  const fallbacks = new Set(all.filter((m) => m.fallback === true).map((m) => m.key));
  const winner = best?.member ?? all.find((m) => m.fallback === true) ?? noType;
  // What else: the matches the walk already met, and, after a certain winner that stopped it, the types registered
  // after the winner, asked once each.
  const also: Considered[] = considered.filter((c) => c.key !== winner.key && !fallbacks.has(c.key));
  if (best && best.confidence === "certain") {
    const after = all.findIndex((m) => m.key === winner.key) + 1;
    for (const m of all.slice(after)) {
      if (m.key === winner.key || m.fallback === true) continue;
      if (work.chars > work.limit) {
        stopped ??= m.key;
        break;
      }
      yield m;
      try {
        const d = m.detect(ctx);
        if (d.match) also.push({ key: m.key, confidence: d.confidence, signals: d.signals ?? [] });
      } catch {
        also.push({ key: m.key, confidence: null, signals: [], error: "detect_threw" });
      }
    }
  }
  return {
    type: winner,
    confidence: best ? best.confidence : "none",
    signals: best ? best.signals : [],
    considered,
    also,
    ...(classifiedOver ? { classifiedOver } : {}),
    work: { chars: work.chars, limit: work.limit, stoppedBefore: stopped },
    ...(winner === noType
      ? { why: "no_type_registered" as const }
      : !best
        ? { why: "no_type_recognised" as const }
        : {}),
  };
}

function drive(g: Generator<ContentType, Classification>): Classification {
  for (let s = g.next(); ; s = g.next()) if (s.done) return s.value;
}

export function contentRegistry(): ContentRegistry {
  const members: ContentType[] = [];
  return {
    register(type: ContentType): Registered {
      if (!type || typeof type !== "object" || typeof type.key !== "string" || !type.key)
        return { ok: false, code: "no_key" };
      if (typeof type.detect !== "function") return { ok: false, code: "no_detect" };
      const i = members.findIndex((m) => m.key === type.key);
      if (i >= 0) members[i] = type;
      else members.push(type);
      return { ok: true, key: type.key, replaced: i >= 0 };
    },
    all: () => members.slice(),
    classify: (input) => drive(walk(members.slice(), input)),
    async classifyYielding(input, yieldNow) {
      const long = typeof input.text === "string" && input.text.length > CLASSIFY_YIELD_AT_CHARS;
      const g = walk(members.slice(), input);
      for (let s = g.next(); ; s = g.next()) {
        if (s.done) return s.value;
        if (yieldNow && long) {
          try {
            await yieldNow();
          } catch {
            // A yield that fails is no yield; the answer is the same.
          }
        }
      }
    },
    alsoFor(input, selfKey) {
      const ctx: ClassifyContext = {
        ...input,
        text: typeof input.text === "string" ? input.text : "",
        view: viewOf(input.view),
      };
      const out: Considered[] = [];
      for (const m of members) {
        if (m.key === selfKey || m.fallback === true) continue;
        try {
          const d = m.detect(ctx);
          if (d.match) out.push({ key: m.key, confidence: d.confidence, signals: d.signals ?? [] });
        } catch {
          out.push({ key: m.key, confidence: null, signals: [], error: "detect_threw" });
        }
      }
      return out;
    },
  };
}
