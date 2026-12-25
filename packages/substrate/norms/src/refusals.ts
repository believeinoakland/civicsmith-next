// What a refusal tells beyond its code, in `facts` as `kernel/ops` passes it on, so whoever reads it learns what is wrong.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { refuse } from "./outcome.ts";
import { charactersOf } from "./shapes.ts";
import type { Layer } from "./state.ts";

/** A part named by its code. The owner is always stated, since another package's op may pass the refusal on. */
export const toldPart = (name: "field" | "within", code: C.RefusedPart): RefusalFact => ({
  name,
  code,
  owner: PACKAGE_NAME,
});

/** Refuses a text, naming which of the act's texts it is; of one past its limit it tells the size and the limit, in
 *  characters unless it is given the size as the limit counts it, and never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textRefused(
  field: C.RefusedPart,
  given: unknown,
  max: number,
  size: number = charactersOf(given),
): Refused<"text_malformed", OffendingItems> {
  const over =
    size > max
      ? [
          { name: "size", value: size },
          { name: "bound", value: max },
        ]
      : [];
  return refuse<"text_malformed", OffendingItems>("text_malformed", { facts: [toldPart("field", field), ...over] });
}

/** Refuses a detail its layer's validator refused, with the layer's own code told as that layer's. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function detailRefused(
  layer: Layer,
  code: string,
): Refused<"detail_refused", { readonly layerCode: string } & OffendingItems> {
  return refuse<"detail_refused", { readonly layerCode: string } & OffendingItems>("detail_refused", {
    layerCode: code,
    facts: [{ name: "reason", code, owner: layer.name }],
  });
}
