// A machine reading's per-region confidence, and the floor below which a region's text is discarded.
import type {
  Confidence,
  ConfidencePseudo,
  ConfidenceShape,
  FlooredRegions,
  Region,
  RegionUndetermined,
  UndeterminedRegion,
} from "../contract.ts";
import { isRecord } from "./read.ts";

// The fence is on the basis, never on the value: a figure a model reported about itself and one an engine computed
// are the same number, told apart only by who produced it.
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
export function confidenceOf(
  value: unknown,
): { readonly ok: true; readonly confidence: Confidence } | ConfidencePseudo | ConfidenceShape {
  if (value === "none") return { ok: true, confidence: "none" };
  if (!isRecord(value)) return { ok: false, code: "confidence_shape" };
  let basis: unknown;
  let figure: unknown;
  try {
    basis = value.basis;
    figure = value.value;
  } catch {
    return { ok: false, code: "confidence_shape" };
  }
  if (basis === "none") return { ok: true, confidence: { basis: "none" } };
  if (basis !== "engine") return { ok: false, code: "confidence_pseudo" };
  if (typeof figure !== "number" || !(figure >= 0 && figure <= 1)) return { ok: false, code: "confidence_shape" };
  return { ok: true, confidence: { basis: "engine", value: figure } };
}

/** The region with its text discarded, every other field kept. */
function undetermined<R extends Region>(region: R, why: RegionUndetermined): UndeterminedRegion<R> {
  const {
    text: _text,
    confidence: _confidence,
    undetermined: _u,
    why: _w,
    ...rest
  } = region as R & {
    readonly undetermined?: unknown;
    readonly why?: unknown;
  };
  return { ...rest, text: null, confidence: "none", undetermined: true, why } as unknown as UndeterminedRegion<R>;
}

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
export function applyConfidenceFloor<R extends Region>(regions: readonly R[], floor: number | null): FlooredRegions<R> {
  const out: (R | UndeterminedRegion<R>)[] = [];
  let count = 0;
  for (const region of regions) {
    const read = confidenceOf(region.confidence);
    if (!read.ok) {
      out.push(undetermined(region, { code: read.code }));
      count++;
      continue;
    }
    const confidence = read.confidence;
    // A stated `none` has no number to compare: flooring it would invent a judgment. The engine's measured letter
    // carries such a reading.
    if (confidence !== "none" && "value" in confidence && floor !== null && confidence.value < floor) {
      out.push(undetermined(region, { code: "below_floor", value: confidence.value, floor }));
      count++;
      continue;
    }
    out.push({ ...region });
  }
  return { regions: out, undetermined: count };
}
