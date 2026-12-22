// Reading a chain from outside, and judging one step: the shape of the whole before any step, a step's kind before its
// fields, the fields its kind must name before the form of any field, and the letter's rules before the letter.
import type { Chain, ChainResult, Step, StepRefused } from "../contract.ts";
import { isStepKind, stepKinds } from "./kinds.ts";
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

/** Judges one step, already copied and named as in `Step`, at `index`; returns the refusal or `null`. */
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
    if (declared.letter === "never") return { ok: false, code: "letter_on_person", index };
    // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
    if (declared.letter === "calibrated" && absent(step.calibration))
      return { ok: false, code: "letter_uncalibrated", index };
    if (!isCapLetter(step.cap)) return { ok: false, code: "step_field_invalid", index, field: "cap" };
  }
  return null;
}

/** The stored step's fields renamed as in `Step`; a stored step already holding a name of `Step`'s form for a renamed
 *  field is returned unrenamed, for `stepRefusal` to refuse. */
function renamed(step: unknown): unknown {
  if (!isRecord(step)) return step;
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
  const copy = Array.isArray(value) ? plainCopy(value) : undefined;
  if (!Array.isArray(copy) || copy.length === 0) return { ok: false, code: "chain_empty" };
  const steps = copy.map(renamed);
  for (const [index, step] of steps.entries()) {
    const refused = stepRefusal(step, index);
    if (refused) return refused;
  }
  return { ok: true, chain: steps as readonly Step[] as Chain };
}
