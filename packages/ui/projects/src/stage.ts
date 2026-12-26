// How far a project has come, as the record computes it: its bars, each named, and what stands behind each.

import { codeWord } from "@civicsmith/edge-words";
import type { StageRead, StageShown } from "@civicsmith/slice-projects";
import {
  type LadderStep,
  ladder,
  layout,
  moment,
  row,
  said,
  strong,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { line, sentences, space, wordsOf } from "./parts.ts";

/** What a closing is called on the ladder, by why. */
const CLOSED = {
  resolved: "screen.project.closed-resolved",
  superseded: "screen.project.closed-superseded",
  abandoned: "screen.project.closed-abandoned",
} as const;

/** What the next stage takes, by the rule that computes it. */
const needed = (needs: NonNullable<StageShown["needs"]>): View =>
  together(said("screen.project.stage-needs"), space, said(codeWord("projects", needs)));

/** What is said of one stage: since when what earns it stands, that a later one passed it, what it takes, or that it
 *  can't be told. `by` names what earns it. */
function behind({ stage, reached, earnedBy, since, needs }: StageShown, by: (id: string) => View | null): View {
  if (reached === null) return undetermined(said("screen.project.stage-untold"));
  if (!reached) return needs === null ? said("screen.project.stage-not-reached") : needed(needs);
  const earned = earnedBy === null ? null : by(earnedBy);
  return since === null
    ? said(stage === "forming" ? "screen.project.stage-begins" : "screen.project.stage-passed")
    : line(together(said("screen.project.stage-since"), space, moment(since)), earned);
}

/** The bars of a project's stage. A closed one shows how far it had come and then why it was closed, and leaves out what
 *  it never reached. */
// canon:srvcd5 — The three ladders members see, and a closed project's
// canon:1j31gn — An abandoned project never reads as a finished one
export function stageBars({ stages, life }: StageRead): View {
  const come = life.is === "closed" ? stages.filter(({ reached }) => reached !== false) : stages;
  return ladder("stage", [
    ...come.map((stage): LadderStep => {
      const word = codeWord("projects", stage.stage);
      const how = behind(stage, () => null);
      return { word, state: stage.reached === null ? "unjudged" : stage.reached ? "reached" : "ahead", how };
    }),
    life.is === "closed"
      ? {
          word: CLOSED[life.as],
          state: "closed",
          how: together(said("screen.project.closed-on"), space, moment(life.at)),
        }
      : { word: codeWord("projects", "closed"), state: "ahead", how: said("screen.project.closing-is") },
  ]);
}

/** What earned a stage, a question or a published case, by its name where the screen knows it. */
const earnedBy =
  (named: (id: string) => View | null) =>
  (id: string): View => {
    const isCase = id.startsWith("CASE-");
    const words = said(isCase ? "screen.project.stage-by-case" : "screen.project.stage-by-question");
    const known = named(id);
    return (
      known ??
      thing({ kind: isCase ? "case" : "question", id, name: words, card: [said("screen.project.stage-earned")] })
    );
  };

/** What stands behind each bar: when it was reached, what earned it, and what the next one needs; and of a closed project
 *  who closed it, when and why. It is worked out from what the reader may see, and says so to every reader alike. */
// canon:e7r034 — Project
// canon:tg3dnr — A project's states
export function stageTold({ stages, life }: StageRead, named: (id: string) => View | null = () => null): View {
  return together(
    layout(
      "sheet",
      ...stages.map((stage) =>
        row({
          key: stage.stage,
          mark: withIcon(stage.reached === true ? "accepted" : "clock"),
          words: strong(said(codeWord("projects", stage.stage))),
          beneath: behind(stage, earnedBy(named)),
        }),
      ),
      life.is === "open"
        ? row({
            key: "closed",
            mark: withIcon("clock"),
            words: strong(said(codeWord("projects", "closed"))),
            beneath: said("screen.project.closing-is"),
          })
        : row({
            key: "closed",
            mark: withIcon("accepted"),
            words: strong(said(CLOSED[life.as])),
            beneath: line(
              together(said("screen.project.closed-on"), space, moment(life.at)),
              said({ key: "screen.project.closed-by", values: { member: life.by } }),
            ),
            ...(life.why !== null && { says: wordsOf(life.why) }),
          }),
    ),
    layout("small", sentences(said("screen.project.stage-is"), said("screen.project.from-what-you-see"))),
  );
}
