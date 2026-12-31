// What a refusal tells beyond its code, for whoever has to put right what was refused: which field, which limit, why the
// one named can't owe it. A field and a reason are codes, whose words stand at the edge with this package's others.
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import { type amountNamed, TEXT_MAX } from "@civicsmith/substrate-obligation-forms";
import { must } from "./outcome.ts";

/** The package whose own codes say what is wrong with a recurrence. */
const CIVIL_TIME: PackageName = must(parsePackageName("@civicsmith/found-civil-time"), "a package name");

/** A text or a list of an act of obligations', a reason within an obligation's fields, or a key that names an amount, by
 *  the code the edge has its words for. How the fields are written is told as `substrate/obligation-forms` reads them. */
export type Field =
  | NonNullable<ReturnType<typeof amountNamed>>
  | "clause_named"
  | "due_why"
  | "modality"
  | "place"
  | "reason"
  | "source_why";

/** Why the one named may not owe the obligation. */
export type ObligorFault =
  | "acting_for_not_public"
  | "acting_for_not_recorded"
  | "acting_for_unnamed"
  | "no_tie_seen"
  | "not_office_or_body"
  | "own_policy"
  | "person_not_bound"
  | "person_without_law"
  | "sector_not_recorded";

/** A refusal's detail of the facts given, in their order. */
export const tells = (...facts: readonly RefusalFact[]): OffendingItems => ({ facts });

export const field = (code: Field): RefusalFact => ({ name: "field", code });
/** What the call is told went of what was judged, each letter with the day. */
// canon:tnxf4b — The removal of cited material is never silent
export const wentFrom = (removed: readonly RemovedNote[]): readonly RefusalFact[] =>
  removed.flatMap(({ document, on }) => [
    { name: "removed_from", value: document },
    { name: "removed_on", value: on },
  ]);
export const fault = (code: ObligorFault): RefusalFact => ({ name: "reason", code });
export const timeFault = (code: string): RefusalFact => ({ name: "reason", code, owner: CIVIL_TIME });

/** Which text is refused, and of one past its limit its size and the limit, never the text. A text is judged and sized
 *  without the spaces around it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Field, given: unknown): OffendingItems {
  const size = typeof given === "string" ? given.trim().length : 0;
  if (size <= TEXT_MAX) return tells(field(code));
  return tells(field(code), { name: "size", value: size }, { name: "bound", value: TEXT_MAX });
}
