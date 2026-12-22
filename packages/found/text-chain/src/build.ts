// Building a chain: appending a step, putting a conversion at its head, a text layer's chain, and a document's chain
// from its parts. Every result is a new chain; no input is changed.
import type { Chain, ChainPart, ChainResult, ChainStrengthens, LayerFields, Step, StepMisplaced } from "../contract.ts";
import { coverageOf, derivationCap, partKeyOf } from "./cap.ts";
import { isDerivation, stepKinds } from "./kinds.ts";
import { isCapLetter, stronger } from "./letters.ts";
import { placeRefusal, plainCopy, takenStep } from "./read.ts";

/** A step given in `Step`'s form keeps its names. */
const asGiven = (step: unknown): unknown => step;

// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
export function appendStep(chain: Chain, step: Step): ChainResult | ChainStrengthens {
  const read = takenStep(step, chain.length, asGiven);
  if ("ok" in read) return read;
  const next = read.step;
  const misplaced = placeRefusal(chain, next, chain.length);
  if (misplaced) return misplaced;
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
  const read = takenStep(conversion, 0, asGiven);
  if ("ok" in read) return read;
  const head = read.step;
  if (stepKinds[head.step].place !== "first") return { ok: false, code: "step_misplaced", index: 0 };
  for (const [index, step] of chain.entries()) {
    const misplaced = placeRefusal([head, ...chain.slice(0, index)], step, index + 1);
    if (misplaced) return misplaced;
  }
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
  const read = takenStep(step, 0, asGiven);
  return "ok" in read ? read : { ok: true, chain: [read.step] as readonly Step[] as Chain };
}

/** A part's pages: whole numbers at or above zero, once each, ascending; `null` where any page is not one, so the
 *  part's pages cannot be read off. */
function pagesOf(part: ChainPart): number[] | null {
  if (!part.pages.every((page) => Number.isInteger(page) && page >= 0)) return null;
  return [...new Set(part.pages)].sort((a, b) => a - b);
}

/** A step of the joined chain: kept as it is, stamped with the pages of the part it falls in (`key`), or stamped
 *  with pages that cannot be read off. */
type Placed =
  | { readonly as: "kept"; readonly step: Step }
  | { readonly as: "part"; readonly step: Step; readonly key: string; readonly pages: readonly number[] }
  | { readonly as: "unreadable"; readonly step: Step; readonly extent: unknown };

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:33jd38 — A document that never reached a text surface carries no chain
export function mergedChain(parts: readonly ChainPart[]): Chain | StepMisplaced | null {
  const [only] = parts;
  if (only === undefined) return null;
  // A document of one provenance is no mixed document: its chain stays unscoped.
  if (parts.length === 1) return only.chain;
  const placed: Placed[] = [];
  for (const [index, part] of parts.entries()) {
    const partPages = pagesOf(part);
    for (const step of plainCopy(part.chain) as Step[]) {
      // canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
      if (index > 0 && stepKinds[step.step].place === "first")
        return { ok: false, code: "step_misplaced", index: placed.length };
      if (!isDerivation(step.step)) {
        placed.push({ as: "kept", step });
        continue;
      }
      const own = coverageOf(step);
      // canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
      if (own === "unreadable") placed.push({ as: "kept", step });
      else if (partPages === null)
        placed.push({
          as: "unreadable",
          step,
          extent: { kind: "pages", pages: part.pages.map((page) => (Number.isFinite(page) ? page : null)) },
        });
      else if (own === "all") placed.push({ as: "part", step, key: `${index}`, pages: partPages });
      // A step the part's own chain scoped keeps its pages within the part's, as a part of its own.
      else
        placed.push({
          as: "part",
          step,
          key: `${index}/${partKeyOf(step, own)}`,
          pages: partPages.filter((page) => own.includes(page)),
        });
    }
  }
  // Parts are numbered in the order they first appear; a part's index is stamped only where two share a page.
  const numbers = new Map<string, number>();
  const holders = new Map<number, number>();
  let shared = false;
  for (const entry of placed) {
    if (entry.as !== "part") continue;
    const number = numbers.get(entry.key) ?? numbers.size;
    numbers.set(entry.key, number);
    for (const page of entry.pages) {
      const holder = holders.get(page);
      if (holder !== undefined && holder !== number) shared = true;
      holders.set(page, number);
    }
  }
  const out = placed.map((entry): Step => {
    if (entry.as === "kept") return entry.step;
    if (entry.as === "unreadable") return { ...entry.step, extent: entry.extent };
    const part = numbers.get(entry.key) ?? 0;
    return {
      ...entry.step,
      extent: shared ? { kind: "pages", pages: entry.pages, part } : { kind: "pages", pages: entry.pages },
    };
  });
  return out as readonly Step[] as Chain;
}
