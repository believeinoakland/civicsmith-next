// What the product and the active profiles say of a kind of action, as they stand at the moment asked. Nothing else here
// compares a kind's word.
import type { GuideState } from "@civicsmith/found-jurisdictions";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { isObject, textOf } from "./values.ts";

/** The product's own kinds, and whether each seeks evidence. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
const OWN: Readonly<Record<C.OwnActionKind, { readonly evidenceSeeking: boolean }>> = Object.freeze({
  records_request: { evidenceSeeking: true },
  request_for_comment: { evidenceSeeking: true },
  other: { evidenceSeeking: false },
});
const isOwn = (kind: string): kind is C.OwnActionKind => Object.hasOwn(OWN, kind);
/** A profile's tiers, by their number. */
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
const TIERS: Readonly<Record<string, RiskTier>> = Object.freeze({
  1: "file_freely",
  2: "file_with_caution",
  3: "not_without_counsel",
});
/** The stages that a profile's laws name in other words than an entry's stage has. A court's filing is no stage of a
 *  request. */
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
const STAGES: Readonly<Record<string, C.SentStage | C.ReceivedStage | null>> = Object.freeze({
  extension_notice: "extension",
  appeal: "reconsideration",
  appeal_decision: "reconsideration_decision",
  court_filing: null,
});

export const listOf = (value: unknown): readonly Readonly<Record<string, unknown>>[] =>
  Array.isArray(value) ? value.filter(isObject) : [];
const orNone = <T>(list: readonly T[]): readonly T[] | null => (list.length === 0 ? null : [...new Set(list)]);

export type Row = Readonly<Record<string, unknown>>;
/** The entry of a kind in the profiles, and those of the records laws it names. */
export const givenOf = (view: Row, kind: string): Row | undefined =>
  listOf(view.action_kinds).find((one) => one.kind === kind);
export function lawsOf(view: Row, given: Row | undefined): readonly Row[] {
  const named = Array.isArray(given?.laws) ? given.laws : [];
  return listOf(view.records_laws).filter((law) => named.includes(law.name));
}

/** What the profiles call a kind; `null` where they differ, which a view tells by joining what each has with "; ". */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function labelOf(given: Row | undefined): string | null {
  const label = textOf(given?.label);
  return listOf(given?.bases).length > 1 && label?.includes("; ") ? null : label;
}

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export function kindNow(state: State, kind: string): ReturnType<typeof C.kindNow> {
  const { view } = state.given.profiles();
  const given = givenOf(view, kind);
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  const own = given?.shape === "records_request" ? given.shape : isOwn(kind) ? kind : null;
  if (given === undefined && own === null) return null;
  const stages = lawsOf(view, given)
    .flatMap((law) => listOf(law.stages))
    .flatMap(({ stage }) =>
      typeof stage !== "string" ? [] : Object.hasOwn(STAGES, stage) ? (STAGES[stage] ?? []) : stage,
    );
  const words = isObject(view.vocabulary) ? listOf(view.vocabulary.response_statuses) : [];
  const statuses = words
    .filter((one) => one.applies_to === undefined || one.applies_to === kind)
    .flatMap(({ status }) => (typeof status === "string" ? [status] : []));
  return {
    kind: kind as C.ActionKind,
    label: labelOf(given),
    tier: TIERS[String(given?.tier)] ?? "undetermined",
    evidenceSeeking: own !== null && OWN[own].evidenceSeeking,
    recognition: given?.shape === "recognition",
    venue: isObject(given?.venue) ? textOf(given.venue.name) : null,
    guide: (textOf(given?.guide) as GuideState | null) ?? null,
    own,
    stages: orNone(stages),
    statuses: orNone(statuses),
  };
}

/** Which risk governs what is filed (`TierShown`). */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export function tierShown(ofKind: RiskTier, stated: RiskTier): C.TierShown {
  const governs = (): RiskTier => {
    const both = [ofKind, stated];
    if (both.includes("not_without_counsel")) return "not_without_counsel";
    if (stated === "undetermined") return "undetermined";
    return both.includes("file_with_caution") ? "file_with_caution" : "file_freely";
  };
  return { ofKind, stated, governs: governs() };
}
/** Whether the law gives a stage to a kind of action; `null` for an entry that is of none. */
export function stageInLaw(state: State, kind: string, stage: string | null): C.EntryShown["stageInLaw"] {
  if (stage === null) return null;
  const stages = kindNow(state, kind)?.stages ?? null;
  return stages === null ? "undetermined" : stages.includes(stage);
}
