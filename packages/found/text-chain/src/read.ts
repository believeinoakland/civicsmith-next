// Reading a chain from outside, and judging one step: the shape of the whole before any step, a step's kind before its
// fields, the fields its kind must name before the form of any field, the letter's rules before the letter, and its
// place last.
import type { Chain, ChainResult, Step, StepMisplaced, StepRefused } from "../contract.ts";
import { isDerivation, isStepKind, stepKinds } from "./kinds.ts";
import { isCapLetter } from "./letters.ts";

export type Loose = { readonly [key: string]: unknown };

export const isRecord = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The stored name of each field whose name in a step differs. */
export const storedNames = { measuredBy: "measured_by", textSha256: "text_sha256" } as const;

const textFields = ["engine", "version", "format", "member", "at", "container", "measuredBy", "textSha256"] as const;

const absent = (value: unknown): boolean => value === undefined || value === null;
const nonBlank = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

/** A plain copy of a value from outside, as JSON would store it; `undefined` where it cannot be copied (a cycle, a
 *  hostile getter, a value JSON cannot hold). */
export function plainCopy(value: unknown): unknown {
  try {
    const text = JSON.stringify(value);
    return text === undefined ? undefined : (JSON.parse(text) as unknown);
  } catch {
    return undefined;
  }
}

/** Whether JSON stores the value exactly as given: text, a boolean, `null`, a finite number, and lists and plain
 *  objects of those, with no cycle; `undefined` only as an object's field, which storing leaves out. A value that
 *  passes is what `plainCopy` gives back, so a step judged as given is the step kept. May throw where a field's
 *  getter does. */
function storable(value: unknown, within: readonly object[] = []): boolean {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value !== "object") return false;
  if (within.includes(value)) return false;
  const path = [...within, value];
  if (Array.isArray(value)) {
    if (Object.getPrototypeOf(value) !== Array.prototype) return false;
    for (let i = 0; i < value.length; i++) if (!storable(value[i], path)) return false;
    return true;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  const record = value as Loose;
  for (const key of Object.keys(record)) {
    const field = record[key];
    if (field !== undefined && !storable(field, path)) return false;
  }
  return true;
}

/** Judges one step, named as in `Step`, at `index`; returns the refusal or `null`. Its place is judged apart. */
export function stepRefusal(step: unknown, index: number): StepRefused | null {
  if (!isRecord(step)) return { ok: false, code: "step_shape", index };
  const kind = step.step;
  if (!isStepKind(kind)) return { ok: false, code: "step_unknown", index };
  const declared = stepKinds[kind];
  // canon:e9kdw0 — A chain, never a token
  for (const field of declared.names)
    if (!nonBlank(step[field])) return { ok: false, code: "step_unnamed", index, field };
  for (const field of textFields)
    if (!absent(step[field]) && typeof step[field] !== "string")
      return { ok: false, code: "step_field_invalid", index, field };
  for (const stored of Object.values(storedNames))
    if (Object.hasOwn(step, stored)) return { ok: false, code: "step_field_invalid", index, field: "measuredBy" };
  const tier = step.tier;
  if (!absent(tier) && !(Number.isInteger(tier) && (tier as number) >= 0))
    return { ok: false, code: "step_field_invalid", index, field: "tier" };
  if (!absent(step.calibration) && !nonBlank(step.calibration))
    return { ok: false, code: "step_field_invalid", index, field: "calibration" };
  if (!absent(step.cap)) {
    // canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
    // canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
    if (declared.letter === "never") return { ok: false, code: "letter_on_person", index };
    // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
    if (declared.letter === "calibrated" && absent(step.calibration))
      return { ok: false, code: "letter_uncalibrated", index };
    if (!isCapLetter(step.cap)) return { ok: false, code: "step_field_invalid", index, field: "cap" };
  }
  return null;
}

/** Whether a well-formed step may stand at `index`, after the steps `before`; returns the refusal or `null`. */
// canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export function placeRefusal(before: readonly Step[], step: Step, index: number): StepMisplaced | null {
  const place = stepKinds[step.step].place;
  const misplaced =
    (place === "first" && index > 0) ||
    (place === "after_derivation" && !before.some((earlier) => isDerivation(earlier.step)));
  return misplaced ? { ok: false, code: "step_misplaced", index } : null;
}

/** Takes a step from outside at `index`, named by `named` into `Step`'s form: judged as given, then kept as its copy,
 *  which a step that passes is exactly. A step that cannot be read, or would not be stored as given, is refused for
 *  its shape. Never throws. */
export function takenStep(
  value: unknown,
  index: number,
  named: (step: Loose) => unknown,
): { readonly step: Step } | StepRefused {
  const shape: StepRefused = { ok: false, code: "step_shape", index };
  try {
    if (!isRecord(value)) return shape;
    const refused = stepRefusal(named(value), index);
    if (refused) return refused;
    if (!storable(value)) return shape;
    return { step: named(plainCopy(value) as Loose) as Step };
  } catch {
    return shape;
  }
}

/** The stored step's fields renamed as in `Step`; a stored step already holding a name of `Step`'s form for a renamed
 *  field is returned unrenamed, for `stepRefusal` to refuse. */
function renamed(step: Loose): unknown {
  if (Object.keys(storedNames).some((name) => Object.hasOwn(step, name)))
    return { ...step, [storedNames.measuredBy]: 0 };
  const out: { [key: string]: unknown } = {};
  for (const [key, value] of Object.entries(step)) {
    const name = (Object.keys(storedNames) as (keyof typeof storedNames)[]).find((k) => storedNames[k] === key);
    out[name ?? key] = value;
  }
  return out;
}

export function readChain(value: unknown): ChainResult {
  // canon:e9kdw0 — A chain, never a token
  if (typeof value === "string") return { ok: false, code: "chain_collapsed" };
  let items: readonly unknown[];
  try {
    if (!Array.isArray(value) || value.length === 0) return { ok: false, code: "chain_empty" };
    items = Array.from(value as readonly unknown[]);
  } catch {
    return { ok: false, code: "chain_empty" };
  }
  const steps: Step[] = [];
  for (const [index, item] of items.entries()) {
    const taken = takenStep(item, index, renamed);
    if ("ok" in taken) return taken;
    const misplaced = placeRefusal(steps, taken.step, index);
    if (misplaced) return misplaced;
    steps.push(taken.step);
  }
  return { ok: true, chain: steps as readonly Step[] as Chain };
}
