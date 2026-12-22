// A document's chain composed from the parts of its reading. A held chain is taken apart into the parts it was merged
// from, each over the pages still held, so that pages kept from an earlier reading and pages read now make one chain
// in parts, and a second merge never stamps a stamped step.

import type { Producer } from "@civicsmith/found-formats-pdf";
import {
  type Chain,
  type ChainStrengthens,
  canonicalChain,
  convertedChain,
  mergedChain,
  readChain,
  type Step,
  type StepMisplaced,
  type StepPages,
  type StepRefused,
  stepCovers,
  stepKinds,
} from "@civicsmith/found-text-chain";
import type { ReadPart } from "../../contract.ts";

type Refused = { readonly ok: false; readonly why: StepRefused | StepMisplaced | ChainStrengthens };
type Part = { readonly chain: Chain; readonly pages: readonly number[] };

/** The steps, named as stored, as a chain. */
function chainOf(stored: readonly unknown[]): Chain | StepRefused {
  const read = readChain(stored);
  if (read.ok) return read.chain;
  if (read.code === "chain_empty" || read.code === "chain_collapsed")
    return { ok: false, code: "step_shape", index: 0 };
  return read;
}

const isChain = (value: Chain | StepRefused): value is Chain => !("ok" in value);

/** An OCR product named by the file's own metadata, as its step. The file writes one string for the product and any
 *  version of it, which stays whole in `engine`; a step must name a version, so its version is stated as unstated. */
// canon:e9kdw0 — A chain, never a token
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
const productStep = (producer: Producer | null): readonly unknown[] =>
  producer?.determination === "ocr" && producer.ocr !== null
    ? [
        {
          step: "ocr",
          engine: producer.ocr.engine,
          version: "unstated",
          cap: null,
          field: producer.ocr.field,
          marker: producer.ocr.marker,
        },
      ]
    : [];

/** The steps, as stored, by which a part of this reading was read. */
function stepsOf(part: Exclude<ReadPart, { readonly by: "held" }>): readonly unknown[] {
  switch (part.by) {
    case "layer":
      // A layer is itself a transcription nobody measured, whoever made it.
      // canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
      return [
        { step: "layer", tier: part.tier, container: part.container, cap: null, calibration: null, measured_by: null },
        ...productStep(part.producer),
      ];
    case "ocr": {
      const measured = { cap: part.cap, measured_by: part.measuredBy, calibration: part.calibration };
      return [
        { step: "pixels", ...measured },
        { step: "ocr", engine: part.engine, version: part.version, ...measured },
      ];
    }
    case "model":
      // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
      // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
      return [
        { step: "pixels", cap: null },
        { step: "ai_transcription", engine: part.model, version: part.version, cap: null },
      ];
  }
}

/** A part of a held chain while its steps are gathered. */
type Gathered = { readonly pages: readonly number[]; readonly steps: unknown[] };

/** A held chain's parts over the pages kept, and the conversion at its head, which stands before every part. A step of
 *  no page is of every part; a check, which reads no page, follows the last. */
function heldParts(
  chain: Chain,
  kept: readonly number[],
): { readonly parts: readonly Part[]; readonly conversion: Step | null } | StepRefused {
  const stored = JSON.parse(canonicalChain(chain)) as readonly { readonly [field: string]: unknown }[];
  const placed: { readonly key: string | null; readonly step: unknown }[] = [];
  const gathered = new Map<string, Gathered>();
  const checks: unknown[] = [];
  let conversion: Step | null = null;
  for (const [index, step] of chain.entries()) {
    const { extent, ...bare } = stored[index] ?? {};
    if (stepKinds[step.step].place === "first") conversion = step;
    else if (stepKinds[step.step].role === "verification") checks.push(stored[index]);
    else if (extent === undefined || extent === null) placed.push({ key: null, step: bare });
    else {
      // A step whose pages cannot be read off is a part of its own over all of them and keeps its extent.
      // canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
      const readable = stepCovers(step, 0) !== null;
      const { pages, part } = extent as StepPages;
      const key = !readable ? JSON.stringify(extent) : part === undefined ? pages.join(",") : `#${part}`;
      if (!gathered.has(key)) {
        const own = new Set(readable ? pages : kept);
        gathered.set(key, { pages: kept.filter((page) => own.has(page)), steps: [] });
      }
      placed.push({ key, step: readable ? bare : stored[index] });
    }
  }
  if (gathered.size === 0) gathered.set("", { pages: kept, steps: [] });
  for (const { key, step } of placed)
    for (const [of, part] of gathered) if (key === null || key === of) part.steps.push(step);
  const held = [...gathered.values()].filter((part) => part.pages.length > 0 && part.steps.length > 0);
  held.at(-1)?.steps.push(...checks);
  const parts: Part[] = [];
  for (const { pages, steps } of held) {
    const made = chainOf(steps);
    if (!isChain(made)) return made;
    parts.push({ chain: made, pages });
  }
  return { parts, conversion };
}

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
// canon:33jd38 — A document that never reached a text surface carries no chain
export function composeChain(
  parts: readonly ReadPart[],
  conversion: Step | null,
): { readonly ok: true; readonly chain: Chain | null } | Refused {
  // Pages read the same way are one part, whichever reading read them: a document read by one method alone, some of it
  // earlier and some now, has a chain that names no pages.
  const joined = new Map<string, { readonly chain: Chain; readonly pages: Set<number> }>();
  const join = ({ chain, pages }: Part): void => {
    const key = canonicalChain(chain);
    const same = joined.get(key);
    if (same === undefined) joined.set(key, { chain, pages: new Set(pages) });
    else for (const page of pages) same.pages.add(page);
  };
  let head = conversion;
  const [only] = parts;
  const pageless = parts.length === 1 && only?.by === "layer" && only.pages.length === 0;
  for (const part of parts) {
    if (part.pages.length === 0 && !pageless) continue;
    if (part.by === "held") {
      const held = heldParts(part.chain, part.pages);
      if ("ok" in held) return { ok: false, why: held };
      head ??= held.conversion;
      for (const one of held.parts) join(one);
      continue;
    }
    const chain = chainOf(stepsOf(part));
    if (!isChain(chain)) return { ok: false, why: chain };
    join({ chain, pages: part.pages });
  }
  const merged = mergedChain([...joined.values()].map(({ chain, pages }) => ({ chain, pages: [...pages] })));
  if (merged === null) return { ok: true, chain: null };
  if ("ok" in merged) return { ok: false, why: merged };
  if (head === null) return { ok: true, chain: merged };
  // canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
  const converted = convertedChain(head, merged);
  if (converted.ok) return { ok: true, chain: converted.chain };
  if (converted.code === "chain_empty" || converted.code === "chain_collapsed")
    return { ok: false, why: { ok: false, code: "step_shape", index: 0 } };
  return { ok: false, why: converted };
}
