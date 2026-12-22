// A machine reading's per-region confidence, and the floor below which a region's text is discarded.
import type {
  Confidence,
  ConfidencePseudo,
  ConfidenceShape,
  FlooredRegions,
  FloorInvalid,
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

/** The region made undetermined: its anchor kept, every other field dropped, since a reader's field may carry the
 *  text. */
function undetermined<R extends Region>(region: unknown, why: RegionUndetermined): UndeterminedRegion<R> {
  const source = isRecord(region) && Object.hasOwn(region, "source") ? { source: region.source } : {};
  return { ...source, text: null, confidence: "none", undetermined: true, why } as UndeterminedRegion<R>;
}

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
export function applyConfidenceFloor<R extends Region>(
  regions: readonly R[],
  floor: number | null,
): FlooredRegions<R> | FloorInvalid {
  if (floor !== null && !(typeof floor === "number" && floor >= 0 && floor <= 1))
    return { ok: false, code: "floor_invalid" };
  const out: (R | UndeterminedRegion<R>)[] = [];
  let count = 0;
  for (const region of regions) {
    const read = isRecord(region)
      ? confidenceOf(region.confidence)
      : ({ ok: false, code: "confidence_shape" } as const);
    if (!read.ok) {
      out.push(undetermined<R>(region, { code: read.code }));
      count++;
      continue;
    }
    const confidence = read.confidence;
    // A stated `none` has no number to compare: flooring it would invent a judgment. The engine's measured letter
    // carries such a reading.
    if (confidence !== "none" && "value" in confidence && floor !== null && confidence.value < floor) {
      out.push(undetermined<R>(region, { code: "below_floor", value: confidence.value, floor }));
      count++;
      continue;
    }
    out.push({ ...region });
  }
  return { ok: true, regions: out, undetermined: count };
}
