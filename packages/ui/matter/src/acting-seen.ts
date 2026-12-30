// What is read as an action is attached to the stage an escalation stands at, and as the office's replies are judged.

import { type Ask, each, look, type Reading, refreshed } from "@civicsmith/ui-shell";
import { LISTED } from "./choosing-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";

type Escalation = Answer<"readEscalation">["escalation"];
export type Purpose = NonNullable<Taken<"attachAction">["purpose"]>;

/** The action being attached to an escalation, and what for, `""` while either isn't chosen; `null` while none is. */
export type Attaching = {
  readonly escalation: string;
  readonly action: string;
  readonly purpose: "" | Purpose;
} | null;

/** What attaching the action chosen would be refused for, with what the offices that oversee are called. */
export type Judged = {
  readonly given: Answer<"beforeAttaching">;
  readonly each: readonly Reading<Answer<"labelsOf">>[];
};
/** The escalation again; the actions of its project; and, once one of them is chosen, how attaching it stands. */
export type AttachRead = {
  readonly given: Answer<"readEscalation">;
  readonly each: readonly Reading<AttachPart>[];
};
type AttachPart = Answer<"actions"> | Judged;

/** Rules that an escalation pursues, as an act on it names them. */
export const pursuedNorms = (
  norms: readonly Pick<Escalation["exit"]["norms"][number], "norm" | "portion">[],
): Taken<"attachAction">["norms"] =>
  norms.map(({ norm, portion }) => ({
    norm: String(norm),
    portion: portion === null ? null : String(portion),
  }));

const askJudged = (one: Escalation, { escalation, action, purpose }: NonNullable<Attaching>): Ask<Judged> =>
  each(
    refreshed(
      look(OPS.beforeAttaching, {
        ...{ escalation, action },
        purpose: purpose === "" ? null : purpose,
        // Nothing but whether any is named turns on which rules are: the member says which in the form.
        norms: one.stage === "political_accountability" ? pursuedNorms(one.exit.norms) : [],
      }),
    ),
    ({ overseers }) =>
      overseers.length === 0
        ? []
        : [look(OPS.labelsOf, { ids: [...new Set(overseers.map(({ office }) => String(office)))] })],
  );
/** What a member needs who attaches an action: asked only once they begin. */
export const askAttaching = (attaching: Attaching) =>
  attaching === null
    ? {}
    : {
        attach: each(
          look(OPS.readEscalation, { escalation: attaching.escalation }),
          ({ escalation }): readonly Ask<AttachPart>[] => [
            refreshed(
              look(OPS.actions, {
                ...{ project: String(escalation.project), kind: null, state: null, move: null, to: null },
                ...{ restsOn: null, basisMoved: false, after: null, limit: LISTED },
              }),
            ),
            ...(attaching.action === "" ? [] : [askJudged(escalation, attaching)]),
          ],
        ),
      };

/** The letters of the actions attached, read while the escalation stands where replies are judged; and the kinds of action
 *  that the places know, while it stands where they are used. */
export type Beside = {
  readonly letters: readonly Reading<Answer<"correspondence">>[] | null;
  readonly kinds: Reading<Answer<"actionKinds">> | null;
};
export type BesideRead = {
  readonly given: Answer<"readEscalation">;
  readonly each: readonly Reading<Answer<"correspondence"> | Answer<"actionKinds">>[];
};
export const askBeside = (escalation: string): Ask<BesideRead> =>
  each(
    refreshed(look(OPS.readEscalation, { escalation })),
    ({ escalation: { stage, attached } }): readonly Ask<Answer<"correspondence"> | Answer<"actionKinds">>[] =>
      stage === "response_evaluation"
        ? attached.map(({ action }) => look(OPS.correspondence, { action: String(action), after: null, limit: LISTED }))
        : stage === "legal_tools"
          ? [look(OPS.actionKinds, { office: null })]
          : [],
  );
/** Those of one escalation as it is shown: `null` where its stage asks for none. */
export const besideIn = (read: BesideRead | null, { stage }: Pick<Escalation, "stage">): Beside => ({
  letters:
    stage !== "response_evaluation"
      ? null
      : read === null
        ? [{ is: "waiting" }]
        : (read.each as readonly Reading<Answer<"correspondence">>[]),
  kinds:
    stage !== "legal_tools"
      ? null
      : ((read?.each[0] as Reading<Answer<"actionKinds">> | undefined) ?? { is: "waiting" }),
});
