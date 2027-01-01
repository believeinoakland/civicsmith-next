// The kinds of action and the zone as a combined view of the active profiles has them, which `found/jurisdictions`
// validated.
import type { View } from "@civicsmith/found-jurisdictions";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { EvidenceStated } from "./profile.ts";
import { asJson } from "./values.ts";

type KindStated = {
  readonly kind: string;
  readonly label?: string;
  readonly venue?: { readonly how?: string; readonly facts?: readonly { readonly value: string }[] };
  readonly evidence?: EvidenceStated;
  /** What the profile advises of a kind of the second tier. */
  readonly advisory?: string;
};
export const kindsIn = (view: View): readonly KindStated[] =>
  (view.action_kinds ?? []) as unknown as readonly KindStated[];

/** The zone in which the team's days are read, `null` where the profiles disagree on it. */
export function zoneIn(view: View): string | null {
  const zone = asJson(view.time_zone ?? null) as { readonly value?: JsonValue } | null;
  return typeof zone?.value === "string" ? zone.value : null;
}
