// The one confidence ladder and the one registry shape every axis uses.

import type { Confidence, Considered, Recogniser, Recognition, Registry } from "../contract.ts";

const RANK: Readonly<Record<Confidence, number>> = { none: 0, possible: 1, likely: 2, certain: 3 };

export const confidences: readonly Confidence[] = Object.freeze(["certain", "likely", "possible", "none"]);

/** Where a confidence sits on the ladder; anything that is not one ranks with `none`. */
export function confidenceRank(c: unknown): number {
  return typeof c === "string" && Object.hasOwn(RANK, c) ? (RANK[c as Confidence] ?? 0) : 0;
}

// canon:rt43pb — A registry holds one axis's recognizers in order, the first certain match wins, and its fallback is the conservative one
// canon:0sz3k9 — Every axis uses one recognizer shape
export function makeRegistry<C, M extends Recogniser<C>>(): Registry<C, M> {
  const members: M[] = [];
  const fallbackMember = (): M | null =>
    members.find((m) => m.fallback === true) ?? members[members.length - 1] ?? null;
  return {
    register(m: M): M {
      members.push(m);
      return m;
    },
    all: () => members.slice(),
    fallbackMember,
    recognise(ctx: C): Recognition<M> {
      const considered: Considered[] = [];
      let best: { member: M; confidence: Confidence; signals: Considered["signals"] } | null = null;
      for (const m of members) {
        const d = m.detect(ctx);
        if (!d.match) continue;
        const signals = d.signals ?? [];
        considered.push({ key: m.key, confidence: d.confidence, signals });
        if (!best || confidenceRank(d.confidence) > confidenceRank(best.confidence))
          best = { member: m, confidence: d.confidence, signals };
        if (d.confidence === "certain") break;
      }
      if (!best) return { member: fallbackMember(), confidence: "none", signals: [], considered, matched: false };
      return { member: best.member, confidence: best.confidence, signals: best.signals, considered, matched: true };
    },
  };
}
