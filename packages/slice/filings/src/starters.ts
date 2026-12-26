// The starter templates, read from the active profiles read as one. They are Civicsmith's own: nothing of one is kept
// here but what members said of it, by its name, its number and the digest of its words (the contract's head, "one
// spelling").
import type { View } from "@civicsmith/found-jurisdictions";
import type { JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ActionKind } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import type { EvidenceStated } from "./profile.ts";
import { asJson, fingerprintOf } from "./values.ts";

/** A review as a profile states it. */
export type ReviewStated = {
  readonly reviewer: string;
  readonly kind: "member" | "professional" | "lawyer";
  readonly version: number;
  readonly scope: string;
  readonly whole: boolean;
  readonly outcome: "no_concerns" | "concerns" | "changes_requested";
  readonly at: string;
  readonly organisation?: string;
  readonly credential?: string;
};
/** A template and a kind as a combined view has them, which `found/jurisdictions` validated. */
type TemplateStated = {
  readonly id: string;
  readonly version: number;
  readonly use: "file" | "brief";
  readonly purpose?: string;
  readonly name?: string;
  readonly text: string;
  readonly notes: string;
  readonly authored_by: string;
  readonly contributors: readonly string[];
  readonly reviews: readonly ReviewStated[];
  readonly sources: readonly C.TemplateSource[];
  readonly approved_by?: string;
  readonly bases: readonly { readonly profile: string }[];
};
type KindStated = {
  readonly kind: string;
  readonly label?: string;
  readonly venue?: { readonly how?: string; readonly facts?: readonly { readonly value: string }[] };
  readonly evidence?: EvidenceStated;
  /** What the profile advises of a kind of the second tier. */
  readonly advisory?: string;
  readonly templates?: readonly TemplateStated[];
  readonly template?: TemplateStated;
};
export const kindsIn = (view: View): readonly KindStated[] =>
  (view.action_kinds ?? []) as unknown as readonly KindStated[];

/** A starter template, in the one version its profile holds now. */
export type Starter = {
  readonly template: string;
  readonly version: number;
  readonly digest: Sha256Hex;
  readonly kind: ActionKind;
  readonly use: C.TemplateUse;
  readonly purpose: C.TextPurpose["for"] | null;
  readonly profiles: readonly string[];
  /** The name its profile gives it, or else what that calls the kind. */
  readonly title: string;
  readonly words: string;
  readonly notes: string;
  readonly by: string;
  readonly contributors: readonly string[];
  readonly reviews: readonly ReviewStated[];
  readonly sources: readonly C.TemplateSource[];
  readonly approvedBy: string | null;
};
/** What texts a starter one is offered for, by what its profile gives it for: any but the two that a text may be for
 *  besides is one that an action sends as its own. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
const purposeOf = ({ use, purpose }: TemplateStated): Starter["purpose"] => {
  if (use === "brief") return null;
  return purpose === "account" || purpose === "chance_to_fix" ? purpose : "action";
};
/** Every starter template of the active profiles, by its name. One they disagree on is in no view, so none is here. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export function startersIn(view: View): ReadonlyMap<string, Starter> {
  const starters = new Map<string, Starter>();
  for (const { kind, label, templates, template } of kindsIn(view))
    for (const one of templates ?? (template === undefined ? [] : [template]))
      if (!starters.has(one.id))
        starters.set(one.id, {
          ...{ template: one.id, version: one.version, digest: fingerprintOf(one.text), kind: kind as ActionKind },
          ...{ use: one.use === "brief" ? "brief" : "send", purpose: purposeOf(one) },
          profiles: [...new Set(one.bases.map(({ profile }) => profile))],
          ...{ title: one.name ?? label ?? one.id, words: one.text, notes: one.notes, by: one.authored_by },
          ...{ contributors: one.contributors, reviews: one.reviews, approvedBy: one.approved_by ?? null },
          sources: one.sources.map(({ citation, basis }) => ({ citation, basis })),
        });
  return starters;
}

/** Whether a kind's venue is a court, as its profile says it is filed there. */
// canon:20c81h — Certification of an output by a licensed professional, and court-petition templates, are not yet offered
export const goesToCourt = (view: View, kind: string): boolean =>
  kindsIn(view).some((one) => one.kind === kind && one.venue?.how === "court");
/** The zone in which the team's days are read, `null` where the profiles disagree on it. */
export function zoneIn(view: View): string | null {
  const zone = asJson(view.time_zone ?? null) as { readonly value?: JsonValue } | null;
  return typeof zone?.value === "string" ? zone.value : null;
}
