// What an open form about what came of an act holds until it is sent: a part of the harm, whether one was put right, what
// cured it, what changed for the better, or that one of these goes into a case; and what is asked to choose from. None of
// these holds what the evidence shows of a rule.

import { askChosen, type Chosen as ChosenRead, type Found, lookForWhom } from "@civicsmith/ui-apart";
import { type Ask, look, type View } from "@civicsmith/ui-shell";
import { LISTED, type Seeking } from "./choosing-seen.ts";
import type { Chosen, Picked } from "./making-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import type { Rule } from "./rule-seen.ts";
import { type Named, type With, withThings } from "./things.ts";

type Part = Answer<"consequencesOf">["parts"][number];
export type AffectedIs = Part["affected"]["is"];
export type MeasureIn = Part["measure"]["in"];
export type TimeUnit = Extract<Part["measure"], { readonly in: "time" }>["unit"];
export type HowKnown = Part["extent"]["state"];
export type PutRight = NonNullable<Part["addressed"][number]["how"]>;

/** The determination and its project, as an op takes them, and the place on the page where the form stands. */
type OnAct = Seeking & {
  readonly nth: number;
  readonly place: string;
  readonly determination: string;
  readonly project: string;
};
/** The same with the rule it is of. */
type Begun = OnAct & {
  readonly rule: { readonly norm: string; readonly portion: string | null };
};
/** A figure of the record: by which calculation or which fact about money it comes, and how it is shown. */
export type FigureMade = {
  readonly from: { readonly calculation: string } | { readonly fact: string };
  readonly shown: View;
};
/** Where a figure is looked for: among the project's calculations, or among the facts about the money of somebody or
 *  something, of which `factsAfter` is the page, and `factsFrom` the year that they are listed from, with that as the op
 *  takes it, `null` where what was written is no year: with nothing written all of them are listed (`isListed`). */
export type FigureSeeking = {
  readonly figureBy: "calculation" | "fact" | null;
  readonly moneyOf: Chosen | null;
  readonly factsAfter: string | null;
  readonly factsFrom: { readonly words: string; readonly period: Taken<"moneyOf">["period"] } | null;
};
/** Whether the facts about the money are listed: from the year on that was written, or all of them where none was. */
export const isListed = ({ factsFrom }: Pick<FigureSeeking, "factsFrom">): boolean =>
  factsFrom === null || factsFrom.words === "" || factsFrom.period !== null;
export const NO_FIGURE: FigureSeeking = { figureBy: null, moneyOf: null, factsAfter: null, factsFrom: null };
/** The choice of whose money it is, as it is looked for. */
export const MONEY_OF = "money-of";
/** A part of the harm: `revises`, the one it takes the place of, `null` for a new one; `isNothing`, whether that one is
 *  said to have come to nothing, which leaves no amount to choose; and the facts of that one that its fields begin with. */
export type HarmMade = Begun &
  FigureSeeking & {
    readonly does: "harm";
    readonly revises: string | null;
    readonly isNothing: boolean;
    readonly affected: AffectedIs | null;
    readonly entity: Chosen | null;
    readonly namedIn: Picked | null;
    readonly measure: MeasureIn | null;
    readonly unit: TimeUnit | null;
    readonly how: HowKnown | null;
    readonly figure: FigureMade | null;
    readonly shownBy: readonly Picked[];
    /** The questions that the part it takes the place of rested on. */
    readonly shownByQuestions: readonly string[];
    readonly cameBy: string | null;
    readonly was: {
      readonly says: string;
      readonly currency: string;
      readonly each: string;
      readonly least: string;
      readonly most: string;
      readonly from: string;
      readonly to: string;
    };
  };
export type RightedMade = Begun & {
  readonly does: "righted";
  readonly of: { readonly consequence: string };
  readonly isPutRight: boolean | null;
  readonly how: PutRight | null;
  readonly shownBy: readonly Picked[];
};
export type CureMade = Begun & {
  readonly does: "cure";
  readonly office: string;
  readonly by: "followed" | "undone" | null;
  readonly later: Chosen | null;
  readonly passage: Picked | null;
  /** That it was refused since what was chosen doesn't show that it was put right, for want of something on the timeline. */
  readonly isNoCure: boolean;
};
/** Words that stood in the record of which this takes the place, with the mark of the draft they began as. */
export type Was = Pick<Answer<"readSuccess">["success"]["says"], "words" | "drafted"> | null;
/** What changed for the better: `replaces`, the record it takes the place of, `null` for a new one, with the words that its
 *  fields begin with; each figure has a key of its own, by which its label is asked. */
export type SuccessMade = OnAct &
  FigureSeeking & {
    readonly does: "success";
    readonly replaces: string | null;
    readonly shownBy: readonly Picked[];
    readonly shownByQuestions: readonly string[];
    readonly causeBy: readonly Picked[];
    readonly figures: readonly (FigureMade & { readonly key: string; readonly label: Was })[];
    /** Counts the figures that were added. */
    readonly next: number;
    readonly was: { readonly says: Was; readonly on: string; readonly sequence: Was };
  };
/** What goes into a case's next edition, by its id. */
export type Outcome = Taken<"carryOutcome">["what"];
export type CarryMade = OnAct & {
  readonly does: "carry";
  readonly what: Outcome;
  /** Of a harm put right, the statement that the member read as they opened the form: the words go with that one alone. */
  readonly statement: string | null;
  readonly into: string | null;
};
export type Telling = HarmMade | RightedMade | CureMade | SuccessMade | CarryMade;
const TELLS: readonly string[] = ["harm", "righted", "cure", "success", "carry"] satisfies readonly Telling["does"][];
export const isTelling = (open: { readonly does: string }): open is Telling => TELLS.includes(open.does);

export const NOTHING_WAS: HarmMade["was"] = {
  says: "",
  currency: "USD",
  each: "",
  least: "",
  most: "",
  from: "",
  to: "",
};
export const harmPlace = ({ norm, portion }: Pick<Rule, "norm" | "portion">): string =>
  `harm ${String(norm)} ${portion === null ? "" : String(portion)}`;
export const partPlace = ({ consequence }: Pick<Part, "consequence">): string => `part ${String(consequence)}`;
export const curePlace = (rule: Pick<Rule, "norm" | "portion">): string => `cure ${harmPlace(rule)}`;

/** The acts that a cure may be chosen from name their events. */
export const namedByLater = ({ items }: Answer<"determinations">): Named => ({
  events: items.flatMap(({ act: { event } }) => (event === null ? [] : [String(event)])),
});
/** Whose money each fact is of, and the document that it was read from. */
export const namedByFacts = ({ items }: Answer<"moneyOf">): Named => ({
  labels: items
    .flatMap(({ payer, payee }) => [payer, payee])
    .flatMap((side) => (side.stated ? (side.entity ?? side.fund ?? side.account ?? []) : []))
    .map(String),
  documents: items.flatMap(({ source }) => ("passage" in source ? [String(source.passage.document)] : [])),
});
export type TellingReads = {
  /** The registry's subjects that the words find. */
  readonly subjects?: Found;
  /** What tells whom it reached, and whose money was chosen, from another of their name. */
  readonly whoApart?: ChosenRead;
  readonly moneyApart?: ChosenRead;
  readonly calculations?: Answer<"calculationsOf">;
  /** The facts about the money of whom the member chose. */
  readonly facts?: With<Answer<"moneyOf">>;
  /** The team's zone, in which a year begins, and a day. */
  readonly zone?: Answer<"teamZone">;
  /** The questions the project draws on that have an answer; and, of the one that is chosen, that answer: the project's own
   *  where it has one, else the team's. */
  readonly answered?: Answer<"questions">;
  readonly teamAnswer?: Answer<"readQuestion">;
  readonly ownAnswer?: Answer<"readStance">;
  /** Acts of the same office that read as having followed the rule. */
  readonly later?: With<Answer<"determinations">>;
};
const askSubjects = (words: string, now: () => number): object =>
  words === "" ? {} : { subjects: lookForWhom(words, null, now, LISTED) };
/** What a figure is chosen from. */
const askFigure = (
  { project, figureBy, moneyOf, factsAfter, factsFrom, looking }: OnAct & FigureSeeking,
  now: () => number,
): object => ({
  ...(looking?.slot === MONEY_OF && askSubjects(looking.words, now)),
  ...(figureBy === "calculation" && {
    calculations: look(OPS.calculationsOf, { focus: project, input: null, after: null, limit: LISTED }),
  }),
  ...(figureBy === "fact" &&
    moneyOf !== null && { zone: look(OPS.teamZone, {}), moneyApart: askChosen(moneyOf.id, now) }),
  ...(figureBy === "fact" &&
    moneyOf !== null &&
    isListed({ factsFrom }) && {
      facts: withThings(
        look(OPS.moneyOf, {
          entity: moneyOf.id,
          period: factsFrom?.period ?? null,
          kinds: null,
          phases: null,
          withdrawn: false,
          after: factsAfter,
          limit: LISTED,
        }),
        namedByFacts,
      ),
    }),
});
/** What is asked while such a form is open, and no more than it needs yet. */
export function askTelling(open: Telling, now: () => number): object {
  const { project, looking } = open;
  const answered = look(OPS.questions, {
    states: ["concluded"],
    about: null,
    project: { project, how: "draws" },
    after: null,
    limit: LISTED,
  });
  if (open.does === "carry") return {};
  if (open.does === "righted") return { answered };
  if (open.does === "success") return { answered, ...askFigure(open, now) };
  if (open.does === "cure")
    return {
      ...(open.by === "followed" && {
        later: withThings(
          look(OPS.determinations, {
            project: null,
            event: null,
            office: open.office,
            norm: open.rule.norm,
            finding: null,
            outcome: null,
            reads: "followed",
            superseded: false,
            after: null,
            limit: LISTED,
          }),
          namedByLater,
        ),
      }),
    };
  return {
    ...(open.isNothing ? {} : { answered }),
    ...(looking?.slot === "who" && askSubjects(looking.words, now)),
    ...(open.entity !== null && { whoApart: askChosen(open.entity.id, now) }),
    ...(open.how === "computed" && askFigure(open, now)),
    ...(open.cameBy !== null && {
      teamAnswer: look(OPS.readQuestion, { question: open.cameBy }),
      ownAnswer: look(OPS.readStance, { project, question: open.cameBy, after: null, limit: 1 }),
    }),
  } satisfies { readonly [K in keyof TellingReads]: Ask<TellingReads[K]> | undefined } as object;
}
