// Whether something followed is being read, told alike wherever a follow is listed: why it isn't run; that its turn is
// long past; and, of one that runs, how many looks in a row brought nothing, since when, and why.

import { codeWord } from "@civicsmith/edge-words";
import type { WhyNothingRead } from "@civicsmith/slice-follow-readings";
import type { Follow } from "@civicsmith/slice-following";
import { called, identifier, moment, said, tag, together, type View, type ViewPart } from "@civicsmith/ui-shell";
import { gapless } from "./parts.ts";

/** Whether the last looks of a follow brought nothing that can be read. */
export const isFailing = ({ failing }: Follow): boolean =>
  failing !== null && (failing.times > 0 || failing.heldBack > 0);
/** Whether a reason is a fact about the team's own copy, and says nothing of the source. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const isOurs = (why: WhyNothingRead): boolean => why === "held_by_our_pacing" || why === "stopped_here";

/** How many looks in a row brought nothing that can be read, since when, and why. Those that the team's own Civicsmith
 *  held back or broke off are counted apart, with their own reason. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function failingTold(one: Follow): ViewPart {
  if (one.failing === null || !isFailing(one)) return null;
  const { times, since, heldBack, other } = one.failing;
  const counted = (key: "failing" | "failing-held" | "failing-held-alone", count: number): View =>
    said({ key: `screen.watched.${key}`, values: { count } });
  const from = together(gapless, moment(since), called(". "));
  const reason = (isOwn: boolean): readonly View[] =>
    [one.failing, other].flatMap((each) =>
      each === null || isOurs(each.why) !== isOwn
        ? []
        : [
            said(codeWord("following", each.why)),
            ...(each.leadsTo === null
              ? []
              : [gapless, said("screen.watched.moved-to"), gapless, identifier(each.leadsTo)]),
          ],
    );
  const ours = together(...reason(true), gapless, said("screen.watched.failing-held-means"));
  if (times === 0) return together(counted("failing-held-alone", heldBack), from, ours);
  return together(
    counted("failing", times),
    from,
    ...reason(false),
    heldBack === 0 ? null : together(gapless, counted("failing-held", heldBack), gapless, ours),
  );
}

/** Why a follow isn't run, or that the turn of one that is has long passed. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const notRunTold = ({ running }: Follow): readonly ViewPart[] =>
  running.runs
    ? [
        running.overdue
          ? tag("screen.watched.overdue", { as: "attention", means: "screen.watched.overdue-means" })
          : null,
      ]
    : running.why.map((why) => said(codeWord("following", why)));
