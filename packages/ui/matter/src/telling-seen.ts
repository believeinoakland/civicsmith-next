// What an open form about what came of an act holds until it is sent: a part of the harm, whether one was put right, or
// what cured it; and what is asked to choose from. None of these holds an outcome.

import { type Ask, look } from "@civicsmith/ui-shell";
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

/** The determination and the rule it is of, as an op takes them, and the place on the page where the form stands. */
type Begun = Seeking & {
  readonly nth: number;
  readonly place: string;
  readonly determination: string;
  readonly project: string;
  readonly rule: { readonly norm: string; readonly portion: string | null };
};
/** A part of the harm: `revises`, the one it takes the place of, `null` for a new one; `isNothing`, whether that one is
 *  said to have come to nothing, which leaves no amount to choose; and the facts of that one that its fields begin with. */
export type HarmMade = Begun & {
  readonly does: "harm";
  readonly revises: string | null;
  readonly isNothing: boolean;
  readonly affected: AffectedIs | null;
  readonly entity: Chosen | null;
  readonly namedIn: Picked | null;
  readonly measure: MeasureIn | null;
  readonly unit: TimeUnit | null;
  readonly how: HowKnown | null;
  readonly figure: Taken<"recordConsequence">["states"]["extent"] | null;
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
};
export type Telling = HarmMade | RightedMade | CureMade;
export const isTelling = (open: { readonly does: string }): open is Telling =>
  open.does === "harm" || open.does === "righted" || open.does === "cure";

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
export type TellingReads = {
  /** The registry's subjects that the words find. */
  readonly subjects?: Answer<"subjectsNamed">;
  readonly calculations?: Answer<"calculationsOf">;
  /** The questions the project draws on that have an answer; and, of the one that is chosen, that answer: the project's own
   *  where it has one, else the team's. */
  readonly answered?: Answer<"questions">;
  readonly teamAnswer?: Answer<"readQuestion">;
  readonly ownAnswer?: Answer<"readStance">;
  /** Acts of the same office that read as having followed the rule. */
  readonly later?: With<Answer<"determinations">>;
};
/** What is asked while such a form is open, and no more than it needs yet. */
export function askTelling(open: Telling): object {
  const { project, looking } = open;
  const answered = look(OPS.questions, {
    states: ["concluded"],
    about: null,
    project: { project, how: "draws" },
    after: null,
    limit: LISTED,
  });
  if (open.does === "righted") return { answered };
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
  const words = looking?.slot === "who" ? looking.words : "";
  return {
    ...(open.isNothing ? {} : { answered }),
    ...(words !== "" && { subjects: look(OPS.subjectsNamed, { words, kinds: null, after: null, limit: LISTED }) }),
    ...(open.how === "computed" && {
      calculations: look(OPS.calculationsOf, { focus: project, input: null, after: null, limit: LISTED }),
    }),
    ...(open.cameBy !== null && {
      teamAnswer: look(OPS.readQuestion, { question: open.cameBy }),
      ownAnswer: look(OPS.readStance, { project, question: open.cameBy, after: null, limit: 1 }),
    }),
  } satisfies { readonly [K in keyof TellingReads]: Ask<TellingReads[K]> | undefined } as object;
}
