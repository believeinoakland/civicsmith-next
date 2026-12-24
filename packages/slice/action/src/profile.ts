// What the active profiles say of the kinds of action, read afresh each time: a member's kinds with their risk, the
// rules their dates are counted by, the stages their laws have, and the words offices answer in.
import type { GuideState, View } from "@civicsmith/found-jurisdictions";
import type { RiskTier } from "@civicsmith/slice-case-document";
import type { ActionKind, KindShown, OwedBy, TierShown } from "../contract.ts";
import type { Action } from "./action.ts";
import type { ActionState } from "./state.ts";
import { isObject, type Loose } from "./values.ts";

/** The kinds whose rules are the product's own, and whether each seeks evidence. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
const OWN: Readonly<Record<string, boolean>> = { records_request: true, request_for_comment: true, other: false };
export const seeksEvidence = (kind: string): boolean => OWN[kind] === true;
export const RECORDS_REQUEST = "records_request";
export const REQUEST_FOR_COMMENT = "request_for_comment";

const TIERS: Readonly<Record<string, RiskTier>> = {
  "1": "file_freely",
  "2": "file_with_caution",
  "3": "not_without_counsel",
};
const RISK: readonly RiskTier[] = ["file_freely", "file_with_caution", "not_without_counsel", "undetermined"];
export const riskOf = (tier: RiskTier): number => RISK.indexOf(tier);

const listed = (view: View, section: string): readonly Loose[] => {
  const held: unknown = view[section];
  return Array.isArray(held) ? held.filter(isObject) : [];
};
const text = (value: unknown): string | null => (typeof value === "string" ? value : null);

function kindShown(kind: string, entry: Loose | undefined): KindShown {
  return {
    kind: kind as ActionKind,
    tier: TIERS[String(entry?.tier)] ?? "undetermined",
    evidenceSeeking: seeksEvidence(kind),
    recognition: entry?.shape === "recognition",
    venue: isObject(entry?.venue) ? text(entry.venue.name) : null,
    guide: (text(entry?.guide) as GuideState | null) ?? null,
  };
}

/** Every kind of action a member can start, by risk. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:ws0537 — See what actions are available against an office
export function kindsOf(state: ActionState): readonly KindShown[] {
  const entries = new Map(
    listed(state.given.profiles().view, "action_kinds").flatMap((one) =>
      typeof one.kind === "string" ? [[one.kind, one] as const] : [],
    ),
  );
  return [...new Set([...Object.keys(OWN), ...entries.keys()])]
    .map((kind) => kindShown(kind, entries.get(kind)))
    .sort((a, b) => riskOf(a.tier) - riskOf(b.tier));
}
export const kindOf = (state: ActionState, kind: string): KindShown | null =>
  kindsOf(state).find((one) => one.kind === kind) ?? null;

/** What a kind is called in the profiles' own words, or by its key where they call it nothing. */
export const labelOf = (state: ActionState, kind: string): string =>
  text(listed(state.given.profiles().view, "action_kinds").find((one) => one.kind === kind)?.label) ??
  kind.replaceAll("_", " ");

/** The stricter governs; nothing is stricter than what only counsel files; and a member who stated nothing leaves it
 *  undetermined. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export function tierOf(state: ActionState, action: Pick<Action, "kind" | "tier">): TierShown {
  const ofKind = kindOf(state, action.kind)?.tier ?? "undetermined";
  const stated = action.tier;
  const governs = [ofKind, stated].includes("not_without_counsel")
    ? "not_without_counsel"
    : stated === "undetermined" || ofKind === "undetermined"
      ? stated
      : riskOf(ofKind) > riskOf(stated)
        ? ofKind
        : stated;
  return { ofKind, stated, governs };
}

/** A rule that gives a date for a kind of action: its key, what it starts from and whose duty it is. */
export type Rule = {
  readonly rule: string;
  readonly label: string;
  readonly starts: string | null;
  readonly owedBy: OwedBy;
  readonly atVenue: boolean;
};
const OWED: Readonly<Record<string, OwedBy>> = { body: "them", group: "us" };
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
// canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
export function rulesFor(state: ActionState, kind: string): readonly Rule[] {
  const { view } = state.given.profiles();
  const atVenue = listed(view, "action_kinds").some((one) => one.kind === kind && isObject(one.venue));
  return listed(view, "deadlines").flatMap((one) => {
    const rule = text(one.rule);
    if (rule === null || one.applies_to !== kind) return [];
    const owedBy = OWED[String(one.owed_by)] ?? "undetermined";
    return [
      { rule, label: text(one.label) ?? rule, starts: text(one.starts), owedBy, atVenue: atVenue && owedBy === "us" },
    ];
  });
}
/** The kind of action a rule applies to, `null` where it states none or is not held. */
export function kindOfRule(state: ActionState, rule: string): string | null {
  const held = listed(state.given.profiles().view, "deadlines").find((one) => one.rule === rule);
  return text(held?.applies_to);
}

/** What the profiles call each stage a law has; an acknowledgment and an estimate of a fee are an office's own courtesy,
 *  which no law lists. */
const IN_LAW: Readonly<Record<string, string>> = {
  request: "request",
  fee_waiver_request: "fee_waiver_request",
  fee_waiver_decision: "fee_waiver_decision",
  extension: "extension_notice",
  production: "production",
  denial: "denial",
  reconsideration: "appeal",
  reconsideration_decision: "appeal_decision",
};
/** Whether a law the request goes under has a stage; `undetermined` where that can't be told of each of its laws. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
export function stageInLaw(
  state: ActionState,
  laws: readonly { readonly level: string; readonly citation: string | null }[],
  stage: string,
): boolean | "undetermined" {
  const name = IN_LAW[stage];
  if (name === undefined || laws.length === 0) return "undetermined";
  const held = listed(state.given.profiles().view, "records_laws");
  const said = laws.map(({ level, citation }) => {
    const law = held.find((one) => one.level === level && [one.citation, one.name].includes(citation));
    const stages: unknown = law?.stages;
    return Array.isArray(stages) ? stages.some((one) => isObject(one) && one.stage === name) : null;
  });
  if (said.includes(true)) return true;
  return said.includes(null) ? "undetermined" : false;
}

/** Whether a profile lists a status for the kind of action. */
export function isStatus(state: ActionState, kind: string, status: string): boolean {
  const words: unknown = state.given.profiles().view.vocabulary;
  const held: unknown = isObject(words) ? words.response_statuses : null;
  return (
    Array.isArray(held) &&
    held.some((one) => isObject(one) && one.status === status && (one.applies_to ?? kind) === kind)
  );
}
