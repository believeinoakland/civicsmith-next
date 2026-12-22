// The derivation cap: computed from the steps, for the whole document or for one page of it.
import type { Extent } from "@civicsmith/found-passages";
import type { Cap, CapLetter, Coverage, Step } from "../contract.ts";
import { isDerivation } from "./kinds.ts";
import { isCapLetter, weaker } from "./letters.ts";
import { isRecord } from "./read.ts";

/** What a step covers. Absent or `null` is the whole document; a list of pages must be non-empty whole numbers at or
 *  above zero, with a part index that is one where stated; anything else cannot be read off. */
export function coverageOf(step: Step): Coverage {
  const extent = step.extent;
  if (extent === undefined || extent === null) return "all";
  if (
    isRecord(extent) &&
    extent.kind === "pages" &&
    Array.isArray(extent.pages) &&
    extent.pages.length > 0 &&
    extent.pages.every((page) => Number.isInteger(page) && page >= 0) &&
    (extent.part === undefined || (Number.isInteger(extent.part) && (extent.part as number) >= 0))
  )
    return extent.pages as readonly number[];
  return "unreadable";
}

/** Which part a scoped step belongs to: its stated part index, or else its pages, which name a part while the
 *  parts partition the document. */
export function partKeyOf(step: Step, pages: readonly number[]): string {
  const part = isRecord(step.extent) ? step.extent.part : undefined;
  return Number.isInteger(part) ? `#${part as number}` : pages.join(",");
}

const letterOf = (step: Step): CapLetter | null => (isCapLetter(step.cap) ? step.cap : null);

// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
export function stepCovers(step: Step, page: number): boolean | null {
  const coverage = coverageOf(step);
  if (coverage === "unreadable") return null;
  return coverage === "all" || coverage.includes(page);
}

/** The page an extent lies on, or `null` where it lies on no one page. */
export function pageOf(at: Extent | undefined): number | null {
  if (at === undefined) return null;
  if (at.kind === "pdf-page") return at.page;
  if (at.kind === "image" && typeof at.page === "number") return at.page;
  return null;
}

// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
export function derivationCap(chain: readonly Step[], at?: Extent): Cap {
  // canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
  const derivations = chain.filter((step) => isDerivation(step.step));
  // canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
  if (derivations.some((step) => coverageOf(step) === "unreadable"))
    return { letter: null, undetermined: "unreadable_pages" };
  const page = pageOf(at);
  const bounding = page === null ? derivations : derivations.filter((step) => stepCovers(step, page) === true);
  if (page !== null && bounding.length === 0) return { letter: null, undetermined: "not_covered" };
  let cap: CapLetter | null = null;
  for (const step of bounding) {
    const letter = letterOf(step);
    if (letter) {
      cap = cap === null ? letter : weaker(cap, letter);
      continue;
    }
    // canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
    // canon:xzdsjw — A mixed document's cap is undetermined unless every part is measured
    // canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
    // canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
    return page === null && coverageOf(step) !== "all"
      ? { letter: null, undetermined: "unmeasured_part" }
      : { letter: null, undetermined: "unmeasured_step", step: step.step };
  }
  return cap === null ? { letter: null, undetermined: "none_measured" } : { letter: cap };
}
