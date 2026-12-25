// A document's chain composed from the parts of its reading. A held chain is taken apart page by page, each page
// still held under the steps that read it, so that pages kept from an earlier reading and pages read now make one chain
// in parts, and a second merge never stamps a stamped step.

import { type FormatKey, formatRows } from "@civicsmith/found-formats";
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

type Composed = { readonly ok: true; readonly chain: Chain };
type Refused = { readonly ok: false; readonly why: StepRefused | StepMisplaced | ChainStrengthens };

/** The steps, named as stored, as a chain. */
function chainOf(stored: readonly unknown[]): Chain | StepRefused {
  const read = readChain(stored);
  if (read.ok) return read.chain;
  if (read.code === "chain_empty" || read.code === "chain_collapsed")
    return { ok: false, code: "step_shape", index: 0 };
  return read;
}

const isChain = (value: Chain | StepRefused): value is Chain => !("ok" in value);

/** A chain with its document's conversion put before it, if there was one. */
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
function headed(conversion: Step | null, chain: Chain): Composed | Refused {
  if (conversion === null) return { ok: true, chain };
  const converted = convertedChain(conversion, chain);
  if (converted.ok) return { ok: true, chain: converted.chain };
  if (converted.code === "chain_empty" || converted.code === "chain_collapsed")
    return { ok: false, why: { ok: false, code: "step_shape", index: 0 } };
  return { ok: false, why: converted };
}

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
    case "model": {
      // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
      // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
      // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
      const measured = { cap: part.cap, measured_by: part.measuredBy, calibration: part.calibration };
      return [
        { step: "pixels", ...measured },
        { step: "ai_transcription", engine: part.model, version: part.version, ...measured },
      ];
    }
  }
}

type Stored = { readonly [field: string]: unknown };

/** One step of a held chain: as stored, and without its extent where its pages can be read off; the pages it names
 *  (`null` for one that names none, or whose pages cannot be read off); the part it belongs to, by its stamp (`null`
 *  for a step of no part). */
interface HeldStep {
  readonly stored: Stored;
  readonly bare: Stored;
  readonly pages: ReadonlySet<number> | null;
  readonly key: string | null;
  readonly check: boolean;
  readonly rewrites: boolean;
}

const storedSteps = (chain: Chain): readonly Stored[] => JSON.parse(canonicalChain(chain)) as readonly Stored[];

const isCheck = (step: Step): boolean => stepKinds[step.step].role === "verification";

function heldSteps(chain: Chain): readonly HeldStep[] {
  const stored = storedSteps(chain);
  return chain.map((step, index): HeldStep => {
    const as = stored[index] ?? {};
    const { extent, ...bare } = as;
    const scoped = extent !== undefined && extent !== null;
    // canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
    const readable = stepCovers(step, 0) !== null;
    const { pages, part } = (scoped && readable ? extent : { pages: [] }) as StepPages;
    const check = isCheck(step);
    const stamp = readable ? (part === undefined ? pages.join() : `#${part}`) : JSON.stringify(extent);
    return {
      stored: as,
      bare: readable ? bare : as,
      pages: scoped && readable ? new Set(pages) : null,
      key: scoped && !check ? stamp : null,
      check,
      rewrites: stepKinds[step.step].place === "after_derivation",
    };
  });
}

/** The steps that read one page, by index, apart for each part that covers it. A step of no part is of every part begun
 *  before it, and the history of those begun after it; so is a rewrite over pages of its own, which has nothing to
 *  rewrite but the text those parts gave. */
function readingsOf(page: number, steps: readonly HeldStep[]): readonly (readonly number[])[] {
  const history: number[] = [];
  const parts = new Map<string, number[]>();
  for (const [index, { key, pages, rewrites }] of steps.entries()) {
    if (pages !== null && !pages.has(page)) continue;
    const own = key === null ? undefined : parts.get(key);
    if (own !== undefined) own.push(index);
    else if (parts.size > 0 && (key === null || rewrites)) for (const part of parts.values()) part.push(index);
    else if (key === null) history.push(index);
    else parts.set(key, [...history, index]);
  }
  return (parts.size > 0 ? [...parts.values()] : [history]).filter((of) => of.some((index) => !steps[index]?.check));
}

/** In the chain's order: by the first step in which two readings differ, the shorter first. */
function byStep(a: readonly number[], b: readonly number[]): number {
  const at = a.findIndex((index, i) => index !== b[i]);
  return at < 0 ? a.length - b.length : (a[at] ?? 0) - (b[at] ?? -1);
}

/** A member's check over those of the pages `over` it was made on, or `null` where none is left. One that names no page
 *  goes on naming none only while the document (`all` its pages) is no more than what the member saw. */
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
function checkOver(step: HeldStep, over: readonly number[], all: number): Stored | null {
  const { stored, pages: own } = step;
  if (own === null && (over.length === all || (stored.extent !== undefined && stored.extent !== null))) return stored;
  const pages = own === null ? over : over.filter((page) => own.has(page));
  if (pages.length === own?.size) return stored;
  return pages.length === 0 ? null : { ...stored, extent: { kind: "pages", pages } };
}

/**
 * A held chain's parts over the pages kept, each page under exactly the steps that read it, and the checks that follow
 * its last derivation, which stand once after all its parts. `unchanged` are the kept pages no other part reads: a check
 * of any other was made on a text that is no longer the page's. `all` counts the document's pages.
 */
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
function heldParts(
  chain: Chain,
  kept: readonly number[],
  unchanged: ReadonlySet<number>,
  all: number,
): { readonly parts: readonly { readonly steps: readonly Stored[]; readonly pages: number[] }[]; checks: Stored[] } {
  // The conversion heads the document's chain and is put back there.
  const steps = heldSteps(chain).filter((_, index) => !isConversion(chain[index]));
  const last = steps.findLastIndex((step) => !step.check);
  const readings = new Map<string, { readonly of: readonly number[]; readonly pages: number[] }>();
  const reading = steps.slice(0, last + 1);
  for (const page of kept)
    for (const of of readingsOf(page, reading)) {
      const key = of.join();
      const same = readings.get(key);
      if (same === undefined) readings.set(key, { of, pages: [page] });
      else same.pages.push(page);
    }
  const over = (pages: readonly number[]): readonly number[] => pages.filter((page) => unchanged.has(page));
  const present = (step: Stored | null): step is Stored => step !== null;
  return {
    parts: [...readings.values()]
      .sort((a, b) => byStep(a.of, b.of))
      .map(({ of, pages }) => ({
        pages,
        steps: of
          .flatMap((index) => steps[index] ?? [])
          .map((step) => (step.check ? checkOver(step, over(pages), all) : step.bare))
          .filter(present),
      })),
    checks: steps
      .slice(last + 1)
      .map((step) => checkOver(step, over(kept), all))
      .filter(present),
  };
}

const isConversion = (step: Step | undefined): step is Step =>
  step !== undefined && stepKinds[step.step].place === "first";

/** Whether two steps state one conversion; its letter and calibration may have been measured since. */
const sameConversion = (a: Step, b: Step): boolean =>
  a.engine === b.engine && (a.version ?? null) === (b.version ?? null) && a.format === b.format;

/** The formats read by pages. A `layer` part of one that lists no page is a document with no text; of any other, a
 *  document without pages. */
const readByPages: ReadonlySet<FormatKey> = new Set(
  formatRows.filter((row) => row.readBy === "pages").map((row) => row.format),
);

/** The one part's chain over its pages alone, for a document some page of which no step read. */
// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
const stamped = (chain: Chain, pages: readonly number[]): readonly Stored[] =>
  storedSteps(chain).map((step, index) => {
    const of = chain[index];
    const named = step.extent !== undefined && step.extent !== null;
    return of === undefined || named || isCheck(of) ? step : { ...step, extent: { kind: "pages", pages } };
  });

const ascending = (pages: Iterable<number>): number[] => [...new Set(pages)].sort((a, b) => a - b);

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
export function composeChain(
  parts: readonly ReadPart[],
  conversion: Step | null,
): { readonly ok: true; readonly chain: Chain | null } | Refused {
  // canon:33jd38 — A document that never reached a text surface carries no chain
  const read = parts.filter(
    (part) => part.pages.length > 0 || (part.by === "layer" && !readByPages.has(part.container)),
  );
  const readers = new Map<number, number>();
  for (const part of read) for (const page of new Set(part.pages)) readers.set(page, (readers.get(page) ?? 0) + 1);
  const heads = read.flatMap((part) => (part.by === "held" ? part.chain.filter(isConversion) : []));
  const head = conversion ?? heads[0] ?? null;
  // Pages read the same way are one part, whichever reading read them: a document read by one method alone, some of it
  // earlier and some now, has a chain that names no pages.
  const joined = new Map<string, { readonly chain: Chain; readonly pages: Set<number> }>();
  /** Joins a part, or refuses it with the place of its step in the document's chain. */
  const join = (stored: readonly unknown[], pages: readonly number[]): StepRefused | null => {
    const chain = chainOf(stored);
    if (!isChain(chain)) return { ...chain, index: chain.index + placed() };
    const key = canonicalChain(chain);
    const same = joined.get(key);
    if (same === undefined) joined.set(key, { chain, pages: new Set(pages) });
    else for (const page of pages) same.pages.add(page);
    return null;
  };
  /** The steps standing so far. */
  const placed = (): number => [...joined.values()].reduce((n, { chain }) => n + chain.length, head === null ? 0 : 1);
  const checks: Stored[] = [];
  for (const part of read) {
    if (part.by !== "held") {
      const refused = join(stepsOf(part), part.pages);
      if (refused !== null) return { ok: false, why: refused };
      continue;
    }
    // canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
    const own = part.chain.find(isConversion);
    if (own !== undefined && head !== null && !sameConversion(own, head))
      return { ok: false, why: { ok: false, code: "step_misplaced", index: placed() } };
    const kept = ascending(part.pages);
    const held = heldParts(part.chain, kept, new Set(kept.filter((page) => readers.get(page) === 1)), readers.size);
    for (const { steps, pages } of held.parts) {
      const refused = join(steps, pages);
      if (refused !== null) return { ok: false, why: refused };
    }
    checks.push(...held.checks);
  }
  const all = [...joined.values()].map(({ chain, pages }) => ({ chain, pages: ascending(pages) }));
  const merged = mergedChain(all);
  if (merged === null) return { ok: true, chain: null };
  if ("ok" in merged) return { ok: false, why: merged };
  const [only] = all;
  const whole = all.length > 1 || only === undefined || only.pages.length === readers.size;
  const made = chainOf([...(whole ? storedSteps(merged) : stamped(merged, only.pages)), ...checks]);
  if (!isChain(made)) return { ok: false, why: made };
  return headed(head, made);
}

/** The chain of one picture beside a document's text, as an engine read it: its pixels, then the engine, with no letter,
 *  since the engine was measured on pages. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
export function pictureChain(
  { name, version }: { readonly name: string; readonly version: string },
  conversion: Step | null,
): Composed | Refused {
  const made = chainOf([
    { step: "pixels", cap: null },
    { step: "ocr", engine: name, version, cap: null },
  ]);
  return isChain(made) ? headed(conversion, made) : { ok: false, why: made };
}
