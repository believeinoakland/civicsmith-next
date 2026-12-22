// What a chain says: the calibrations it rests on, whether it is a transcription, its last step, how a page was
// read, and the rungs of the extraction ladder it evidences.
import type { Extent } from "@civicsmith/found-passages";
import type { Chain, ChainKind, Coverage, Step, StepKind, TierEvidence } from "../contract.ts";
import { coverageOf, pageOf, partKeyOf } from "./cap.ts";
import { isDerivation, stepKinds } from "./kinds.ts";

export function calibrationsOf(chain: Chain): readonly string[] {
  const out: string[] = [];
  for (const step of chain)
    if (typeof step.calibration === "string" && !out.includes(step.calibration)) out.push(step.calibration);
  return out;
}

export const isTranscribed = (chain: Chain): boolean => chain.some((step) => isDerivation(step.step));

// A chain names one step at least, so its last entry is always a step.
export const terminalStep = (chain: Chain): StepKind => (chain[chain.length - 1] as Step).step;

// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
export function chainKindFor(chain: Chain, at: Extent): ChainKind | null {
  const page = pageOf(at);
  if (page === null) return null;
  const derivations = chain.filter((step) => isDerivation(step.step));
  // canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
  if (derivations.some((step) => coverageOf(step) === "unreadable")) return null;
  // Walked from the end: an unscoped step met before any part read every page last and answers alone; one met after
  // a part is history the parts came after.
  const byPart = new Map<string, StepKind>();
  for (let i = derivations.length - 1; i >= 0; i--) {
    const step = derivations[i];
    if (step === undefined) continue;
    const coverage = coverageOf(step);
    if (coverage === "all") {
      if (byPart.size === 0) return step.step;
      break;
    }
    if (coverage === "unreadable") continue;
    const key = partKeyOf(step, coverage);
    if (coverage.includes(page) && !byPart.has(key)) byPart.set(key, step.step);
  }
  const kinds = new Set(byPart.values());
  if (kinds.size === 0) return null;
  return kinds.size === 1 ? ([...kinds][0] as StepKind) : "mixed";
}

/** Two coverages of one rung together: a step over every page covers every page whatever the other covers, and pages
 *  that cannot be read off absorb a list, so a rung never narrows to what happened to read. */
function union(a: Coverage, b: Coverage): Coverage {
  if (a === "all" || b === "all") return "all";
  if (a === "unreadable" || b === "unreadable") return "unreadable";
  return [...new Set([...a, ...b])].sort((x, y) => x - y);
}

// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
export function tiersEvidenced(chain: Chain): readonly TierEvidence[] {
  // Kept in the order the rungs first ran, which is the chain's: a reader walks them cumulatively.
  const byTier = new Map<number | null, TierEvidence>();
  for (const step of chain) {
    const declared = stepKinds[step.step].tier;
    if (declared === null) continue;
    const tier = declared === "step" ? (Number.isInteger(step.tier) ? (step.tier as number) : null) : declared;
    const had = byTier.get(tier);
    const covers = coverageOf(step);
    byTier.set(tier, {
      tier,
      steps: [...(had?.steps ?? []), step.step],
      covers: had ? union(had.covers, covers) : covers,
    });
  }
  return [...byTier.values()];
}
