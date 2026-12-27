// What a form under a determination holds until it is recorded, one at a time: a part of what the breach did, whether one
// was put right, what cured it, a change for the better, an outcome to carry into a case, or an action to attach; and what
// is read to choose from.

import type { AffectedAsked, Extent, FigureFrom, MeasureAsked } from "@civicsmith/slice-determinations";
import type { AccountabilityPurpose } from "@civicsmith/slice-escalation";
import type { OutcomeCarriedAsked } from "@civicsmith/slice-success-records";
import { type Ask, look } from "@civicsmith/ui-shell";
import {
  askCalculations,
  askLooking,
  askQuestions,
  type Chosen,
  LISTED,
  type Looking,
  type Picked,
} from "./making-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Named, type With, withThings } from "./things.ts";

export type AffectedIs = AffectedAsked["is"];
export type MeasureIs = MeasureAsked["in"];
export type HowKnown = Extent["state"];
/** A figure of the record, with how it is shown. */
export type FigureOn = { readonly key: string; readonly from: FigureFrom; readonly shown: Chosen["shown"] };
export type Telling = {
  readonly form: "harm" | "addressed" | "cure" | "success" | "carry" | "attach";
  /** The part, the record of success or the escalation it is about, `null` for something new. */
  readonly of: string | null;
  readonly project: string;
  readonly office: string;
  readonly looking: Looking;
  /** Passages that show it, and those that show what brought it about. */
  readonly shownBy: readonly Picked[];
  readonly causeBy: readonly Picked[];
  /** Which rule was broken, by `ruleKey`. */
  readonly breach: string | null;
  readonly affected: AffectedIs | null;
  readonly entity: Chosen | null;
  readonly namedIn: readonly Picked[];
  readonly measure: MeasureIs | null;
  readonly how: HowKnown | null;
  readonly figures: readonly FigureOn[];
  /** By what a figure is being chosen, and whose money is looked through. */
  readonly figureBy: "calculation" | "fact" | null;
  readonly moneyOf: Chosen | null;
  /** The question that says the harm came of the act. */
  readonly question: string | null;
  readonly isPutRight: boolean | null;
  readonly carries: OutcomeCarriedAsked | null;
  readonly action: string | null;
  readonly purpose: AccountabilityPurpose | null;
  readonly norms: readonly string[];
  readonly next: number;
};
export const beginning = (
  form: Telling["form"],
  { project, office }: Pick<Telling, "project" | "office">,
  more: Partial<Telling> = {},
): Telling => ({
  form,
  of: null,
  project,
  office,
  looking: null,
  shownBy: [],
  causeBy: [],
  breach: null,
  affected: null,
  entity: null,
  namedIn: [],
  measure: null,
  how: null,
  figures: [],
  figureBy: null,
  moneyOf: null,
  question: null,
  isPutRight: null,
  carries: null,
  action: null,
  purpose: null,
  norms: [],
  next: 0,
  ...more,
});

export type TellingReads = {
  readonly money?: With<Answer<"moneyOf">>;
  readonly compliant?: With<Answer<"determinations">>;
  /** The question chosen, and its answer in the project where that has its own. */
  readonly answered?: Answer<"readQuestion">;
  readonly stance?: Answer<"readStance">;
  readonly fitting?: Answer<"beforeAttaching">;
};
export const namedByMoney = ({ items }: Answer<"moneyOf">): Named => ({ facts: items.map(({ id }) => String(id)) });
export const namedByCompliant = ({ items }: Answer<"determinations">): Named => ({
  determinations: items.map(({ determination }) => String(determination)),
});

/** A rule with the part of it that is meant, as the value of a choice. */
export const ruleKey = ({ norm, portion }: { readonly norm: unknown; readonly portion: unknown }): string =>
  JSON.stringify([norm === null ? null : String(norm), portion === null ? null : String(portion)]);
export const ruleIn = (key: string): { readonly norm: string; readonly portion: string | null } => {
  const [norm, portion] = JSON.parse(key) as readonly [string, string | null];
  return { norm, portion };
};

/** What is asked while a form is open, and no more than it needs yet. */
export function askTelling(telling: Telling | null): object {
  if (telling === null) return {};
  const { form, looking, project, office, how, figureBy, moneyOf, question, breach, of, action, purpose } = telling;
  const isOffered = form === "harm" || form === "addressed" || form === "success";
  const wantsFigure = (form === "harm" && how === "computed") || form === "success";
  const body = looking !== null && ["who", "money"].includes(looking.slot) ? looking.words : "";
  return {
    ...(body === "" ? askLooking(looking) : {}),
    ...(body !== "" && {
      bodies: look(OPS.subjectsNamed, { words: body, kinds: null, after: null, limit: LISTED }),
    }),
    ...(isOffered && { questions: askQuestions(project) }),
    ...(wantsFigure && figureBy === "calculation" && { calculations: askCalculations(project) }),
    ...(wantsFigure &&
      figureBy === "fact" && {
        money: withThings(
          look(OPS.moneyOf, {
            entity: moneyOf?.id ?? office,
            period: null,
            kinds: null,
            phases: null,
            withdrawn: false,
            after: null,
            limit: LISTED,
          }),
          namedByMoney,
        ),
      }),
    ...(form === "harm" &&
      question !== null && {
        answered: look(OPS.readQuestion, { question }),
        stance: look(OPS.readStance, { project, question, after: null, limit: 1 }),
      }),
    ...(form === "cure" &&
      breach !== null && {
        compliant: withThings(
          look(OPS.determinations, {
            project: null,
            event: null,
            office,
            norm: ruleIn(breach).norm,
            finding: null,
            outcome: "compliant",
            superseded: false,
            after: null,
            limit: LISTED,
          }),
          namedByCompliant,
        ),
      }),
    ...(form === "attach" &&
      of !== null &&
      action !== null && {
        fitting: look(OPS.beforeAttaching, {
          escalation: of,
          action,
          purpose,
          norms: telling.norms.map(ruleIn),
        }),
      }),
  } satisfies Readonly<Record<string, Ask<unknown>>>;
}
