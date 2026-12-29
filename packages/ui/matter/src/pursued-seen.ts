// What is read of whether the team pursues what the evidence shows here, and of the escalation where there is one.

import { type Ask, each, look, type Reading, refreshed, taken } from "@civicsmith/ui-shell";
import { LISTED } from "./choosing-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Rule, ruleKey } from "./rule-seen.ts";
import { type Named, plain, type With, withThings } from "./things.ts";

export type Escalation = Answer<"readEscalation">["escalation"];
export type Whether = Answer<"whetherEscalated">;
export type BeforeIt = Answer<"beforeEscalating">;

type Pursued = Escalation["exit"]["norms"][number];
/** Of an escalation, its determination, and the answers to the questions of each rule it pursues that this leaves out. */
type LeftOut = {
  readonly given: Answer<"readEscalation">;
  readonly each: readonly Reading<{
    readonly given: Answer<"readDetermination">;
    readonly each: readonly Reading<Answer<"readNormAnswers">>[];
  }>[];
};
/** Whether a determination leaves out a rule. */
export const isLeftOut = (norms: readonly Pick<Rule, "norm" | "portion">[], one: Pick<Rule, "norm" | "portion">) =>
  !norms.some((each) => ruleKey(each) === ruleKey(one));
/** One escalation, what was done to it, and the rules of it that its determination leaves out. */
type OfEscalation =
  | { readonly of: "it"; readonly is: With<Answer<"readEscalation">> }
  | { readonly of: "history"; readonly is: Answer<"escalationHistory"> }
  | { readonly of: "left"; readonly is: LeftOut };
/** Those of the determination, the newest first; and of the newest, all that is read. */
export type Escalations = {
  readonly given: Answer<"escalations">;
  readonly each: readonly Reading<OfEscalation>[];
};
export type PursuitReads = {
  readonly whether: Whether;
  readonly before: BeforeIt;
  readonly escalations: Escalations;
};

/** What an escalation names: each rule it pursues, though the determination leaves it out by now, and what settled it. */
export const namedByEscalation = ({ escalation: { exit } }: Answer<"readEscalation">): Named => {
  const cured = exit.norms.flatMap(({ settled }) =>
    settled !== null && "cured" in settled && "undone" in settled.cured.by ? [plain(settled.cured.by.undone)] : [],
  );
  const changes = exit.norms.flatMap(({ settled }) =>
    settled !== null && "noBreach" in settled ? settled.noBreach.changes : [],
  );
  return {
    norms: exit.norms.map(({ norm }) => String(norm)),
    pieces: cured,
    documents: changes.flatMap(({ by }) => by.flatMap(({ documents }) => documents.map(String))),
  };
};
const askLeftOut = (escalation: string): Ask<LeftOut> =>
  each(look(OPS.readEscalation, { escalation }), ({ escalation: { determination, exit } }) => [
    each(
      look(OPS.readDetermination, { determination: String(determination) }),
      ({ determination: { project, act, norms } }) =>
        act.event === null
          ? []
          : exit.norms
              .filter((one) => isLeftOut(norms, one))
              .map(({ norm, portion }: Pursued) =>
                look(OPS.readNormAnswers, {
                  project: String(project),
                  event: String(act.event),
                  office: String(act.office),
                  norm: String(norm),
                  portion: portion === null ? null : String(portion),
                }),
              ),
    ),
  ]);
/** One escalation, whole; with the acts on it, and the rules that its determination leaves out. */
export const askEscalation = (escalation: string): readonly Ask<OfEscalation>[] => [
  taken(
    withThings(refreshed(look(OPS.readEscalation, { escalation })), namedByEscalation),
    (is): OfEscalation => ({ of: "it", is }),
  ),
  taken(
    look(OPS.escalationHistory, { escalation, after: null, limit: LISTED }),
    (is): OfEscalation => ({ of: "history", is }),
  ),
  taken(askLeftOut(escalation), (is): OfEscalation => ({ of: "left", is })),
];
const listOf = (determination: string): Ask<Answer<"escalations">> =>
  look(OPS.escalations, { project: null, determination, stage: null, state: null, after: null, limit: LISTED });

export const askWhether = (determination: string): Ask<Whether> => look(OPS.whetherEscalated, { determination });
export const askBefore = (determination: string): Ask<BeforeIt> =>
  refreshed(look(OPS.beforeEscalating, { determination }));
/** The determination's escalations, and `which` of them whole: the one the address names, else the newest. */
export const askEscalations = (determination: string, which: string | null): Ask<Escalations> =>
  each(listOf(determination), ({ items }) => {
    const shown = which ?? items[0]?.escalation ?? null;
    return shown === null ? [] : askEscalation(String(shown));
  });
