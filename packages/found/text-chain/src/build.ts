// Building a chain: appending a step, putting a conversion at its head, a text layer's chain, and a document's chain
// from its parts. Every result is a new chain; no input is changed.
import type { Chain, ChainPart, ChainResult, ChainStrengthens, LayerFields, Step, StepRefused } from "../contract.ts";
import { derivationCap } from "./cap.ts";
import { isDerivation } from "./kinds.ts";
import { isCapLetter, stronger } from "./letters.ts";
import { plainCopy, stepRefusal } from "./read.ts";

/** A copy of a step given in `Step`'s form, judged at `index`. */
function judged(step: Step, index: number): { readonly step: Step } | StepRefused {
  const refused = stepRefusal(step, index);
  return refused ?? { step: plainCopy(step) as Step };
}

// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
export function appendStep(chain: Chain, step: Step): ChainResult | ChainStrengthens {
  const read = judged(step, chain.length);
  if ("ok" in read) return read;
  const next = read.step;
  if (isDerivation(next.step) && isCapLetter(next.cap)) {
    const have = derivationCap(chain);
    if (have.letter !== null && stronger(next.cap, have.letter))
      return { ok: false, code: "chain_strengthens", claimed: next.cap, have: have.letter };
  }
  return { ok: true, chain: [...(plainCopy(chain) as Step[]), next] as readonly Step[] as Chain };
}

// canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
export function convertedChain(conversion: Step, chain: Chain): ChainResult | ChainStrengthens {
  const read = judged(conversion, 0);
  if ("ok" in read) return read;
  const head = read.step;
  const have = derivationCap([head]);
  // canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
  if (have.letter !== null)
    for (const step of chain)
      if (isDerivation(step.step) && isCapLetter(step.cap) && stronger(step.cap, have.letter))
        return { ok: false, code: "chain_strengthens", claimed: step.cap, have: have.letter };
  return { ok: true, chain: [head, ...(plainCopy(chain) as Step[])] as readonly Step[] as Chain };
}

export function layerChain(fields: LayerFields): ChainResult {
  const step: Step = {
    step: "layer",
    tier: fields.tier ?? null,
    container: fields.container ?? null,
    cap: fields.cap ?? null,
    measuredBy: fields.measuredBy ?? null,
    calibration: fields.calibration ?? null,
  };
  const read = judged(step, 0);
  return "ok" in read ? read : { ok: true, chain: [read.step] as readonly Step[] as Chain };
}

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:33jd38 — A document that never reached a text surface carries no chain
export function mergedChain(parts: readonly ChainPart[]): Chain | null {
  const [only] = parts;
  if (only === undefined) return null;
  // A document of one provenance is no mixed document: its chain stays unscoped, as it always read.
  if (parts.length === 1) return only.chain;
  const pagesOf = (part: ChainPart): number[] =>
    [...new Set(part.pages.filter((page) => Number.isInteger(page) && page >= 0))].sort((a, b) => a - b);
  // Parts are named by their pages while they partition the document; only where two share a page is each part's
  // index stamped, so a partitioned chain reads as it always did.
  const seen = new Set<number>();
  let shared = false;
  for (const part of parts)
    for (const page of pagesOf(part)) {
      if (seen.has(page)) shared = true;
      seen.add(page);
    }
  const out: Step[] = [];
  for (const [index, part] of parts.entries()) {
    const pages = pagesOf(part);
    for (const step of plainCopy(part.chain) as Step[])
      out.push(
        isDerivation(step.step)
          ? { ...step, extent: shared ? { kind: "pages", pages, part: index } : { kind: "pages", pages } }
          : step,
      );
  }
  return out as readonly Step[] as Chain;
}
