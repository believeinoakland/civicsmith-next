// What the active profiles state of a kind of action and of the law around it, for what is prepared of one. The view
// holds it as `found/jurisdictions` validated it, and a fact that its profiles disagree on isn't in it.
import type { View } from "@civicsmith/found-jurisdictions";
import type { GradeLetter } from "@civicsmith/kernel-dimension";
import { kindsIn } from "./starters.ts";

/** A grade as a profile states what a venue makes of it; `coattested`, where it is said, is whether another party's copy
 *  has to bear the piece out. */
export type GradeStated = { readonly grade: GradeLetter; readonly coattested?: boolean };
/** What a kind's venue asks of evidence. */
export type EvidenceStated = {
  readonly standard: string;
  readonly accepts: readonly GradeStated[];
  readonly contestable?: readonly GradeStated[];
};
type LegalFact = {
  readonly trigger: string;
  readonly statement: string;
  readonly citation: string;
  readonly applies_to?: readonly string[];
};

/** What the profiles state of a kind, `null` where they list none by that key. */
export const kindIn = (view: View, kind: string) => kindsIn(view).find((one) => one.kind === kind) ?? null;

/** Whether the profiles state what a kind's venue asks of evidence. */
export const statesStandard = (view: View, kind: string): boolean => (kindIn(view, kind)?.evidence ?? null) !== null;

const factsIn = (view: View): readonly LegalFact[] => (view.legal_facts ?? []) as unknown as readonly LegalFact[];
const CAMPAIGN = "pending_measure_or_candidate";
/** The legal facts that bear on a kind: those a profile gives for it by name. One given for no kind belongs to another
 *  moment, such as a recording, and is shown there. */
// canon:g620gz — Legal facts are shown with their citations at the moment they matter
export const legalFactsOf = (view: View, kind: string): readonly LegalFact[] =>
  factsIn(view).filter((one) => one.trigger !== CAMPAIGN && one.applies_to?.includes(kind) === true);
/** What the profiles state of campaign spending, for a kind. */
// canon:y8zgab — When an action's text names a pending measure or a candidate, the campaign-spending rule is shown once
export const campaignRules = (view: View, kind: string): readonly LegalFact[] =>
  factsIn(view).filter((one) => one.trigger === CAMPAIGN && one.applies_to?.includes(kind) !== false);
