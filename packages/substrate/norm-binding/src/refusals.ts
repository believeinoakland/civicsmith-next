// What a refusal of a text tells beyond its code, in `facts` as `kernel/ops` passes it on, so whoever reads it learns
// what is wrong.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { RefusedPart } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { NORMS_PACKAGE, PACKAGE_NAME } from "./declare.ts";
import { refuse } from "./outcome.ts";
import { charactersOf } from "./shapes.ts";

/** A part named by its code, which is norms' own, told as norms'. */
export const toldPart = (name: "field" | "within", code: RefusedPart): RefusalFact => ({
  name,
  code,
  owner: NORMS_PACKAGE,
});

/** Refuses a text, naming which of the act's texts it is; of one past its limit it tells the size and the limit, in
 *  characters, and never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textRefused(
  field: "citation" | "reason" | "issuer_name" | C.ProposalText,
  given: unknown,
  max: number,
): Refused<"text_malformed", OffendingItems> {
  const which: RefusalFact =
    field === "why" ? { name: "field", code: field, owner: PACKAGE_NAME } : toldPart("field", field);
  const size = charactersOf(given);
  const over =
    size > max
      ? [
          { name: "size", value: size },
          { name: "bound", value: max },
        ]
      : [];
  return refuse<"text_malformed", OffendingItems>("text_malformed", { facts: [which, ...over] });
}

/** Refuses a reliance, or an office as outside, telling on which of its grounds. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
const refusedFor = <K extends string>(code: K, reason: string): Refused<K, OffendingItems> =>
  refuse<K, OffendingItems>(code, { facts: [{ name: "reason", code: reason, owner: PACKAGE_NAME }] });
export const relianceRefused = (why: C.RelianceRefusedFor) => refusedFor<C.RelianceRefused>("reliance_refused", why);
export const outsideRefused = (why: C.OutsideRefusedFor) => refusedFor<C.OutsideRefused>("outside_refused", why);
