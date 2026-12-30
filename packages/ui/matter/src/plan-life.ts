// What a member does with a plan as a whole: names it anew, pauses it and takes it up again, and closes it.

import { act, day, field, fold, form, layout, said, section, together, type View } from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { byWhom, courtBefore, line, small, space, wordsOf } from "./parts.ts";
import { changing, isMe, missing, reasonOf, whyField, withWhom, worded } from "./plan-parts.ts";
import type { Known, PlanView } from "./plan-seen.ts";

/** That a plan is paused, with why and the day to look again, and whose that day is. What it set running goes on, and the
 *  page says so. */
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
export function pausedSaid(view: PlanView, { plan }: Known, mayAct: boolean): View | null {
  const { paused } = plan;
  if (paused === null) return null;
  const { why, lookAgain, with: whose } = paused;
  const taking = courtBefore(view.readings.court, OPS.takeUpItem.name);
  return layout(
    "note",
    line(said("screen.plan.is-paused"), byWhom(String(paused.by), paused.at)),
    small(wordsOf(why)),
    small(said("screen.plan.paused-goes-on")),
    lookAgain === null
      ? null
      : small(
          together(said("screen.plan.look-again"), space, day(lookAgain)),
          whose === null ? said("screen.plan.nobody-took") : withWhom("screen.plan.goes-to-whom", whose),
        ),
    !mayAct
      ? null
      : layout(
          "acts",
          changing(view, plan, {
            ...{ key: "resume", label: "screen.plan.resume", needsReason: true },
            change: () => ({ set: "resumed" }),
          }),
          lookAgain === null || isMe(view.me, whose)
            ? null
            : act(OPS.takeUpItem, {
                ...{ key: "look-again", label: "screen.plan.take-up", tone: "quiet" },
                args: () => ({ plan: String(plan.plan), item: { lookAgain: true as const }, by: null }),
                ...taking.after,
              }),
        ),
  );
}

/** Why a plan was closed, by whom and when, and what the team would do differently. */
// canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
export const closedSaid = ({ plan: { closed } }: Known): View | null =>
  closed === null
    ? null
    : layout(
        "note",
        line(said("screen.plan.is-closed"), byWhom(String(closed.by), closed.at)),
        small(wordsOf(closed.why)),
        closed.differently === null ? null : small(said("screen.plan.differently"), wordsOf(closed.differently)),
      );

/** The changes of the plan as a whole, each with what it takes. Nothing closes a plan by itself. */
// canon:wv4anf — An action plan's states
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export function lifeOf(view: PlanView, { plan }: Known): View {
  const before = courtBefore(view.readings.court, OPS.closePlan.name);
  return section(
    "screen.plan.whole",
    layout(
      "stack",
      fold(
        "rename",
        "screen.plan.rename",
        form(
          field({
            ...{ name: "new-title", label: "screen.plan.title-is", takes: "line", most: 200, ownWords: true },
            ...(plan.title.words !== null && { starts: plan.title.words }),
          }),
          whyField("why-title"),
          changing(view, plan, {
            ...{ key: "title", label: "screen.plan.rename", why: "why-title" },
            change: ({ typed }) =>
              typed("new-title").trim() === ""
                ? missing("screen.plan.title-needed")
                : { set: "title", title: worded(typed("new-title"), plan.title) },
          }),
        ),
      ),
      plan.state !== "open"
        ? null
        : fold(
            "pause",
            "screen.plan.pause",
            form(
              small(said("screen.plan.pause-says")),
              field({
                ...{ name: "look-again", label: "screen.plan.look-again-on", help: "screen.plan.look-again-help" },
                takes: "day",
              }),
              changing(view, plan, {
                ...{ key: "pause", label: "screen.plan.pause", needsReason: true },
                change: ({ typed }) => ({
                  set: "paused",
                  lookAgain: typed("look-again") === "" ? null : typed("look-again"),
                }),
              }),
            ),
          ),
      fold(
        "close",
        "screen.plan.close",
        form(
          small(said("screen.plan.close-says")),
          field({
            ...{ name: "differently", label: "screen.plan.differently-is", help: "screen.plan.differently-help" },
            ...{ takes: "lines", most: 8_000, ownWords: true },
          }),
          field({ name: "close-why", label: "screen.plan.close-why", takes: "lines", most: 2_000, ownWords: true }),
          before.note,
          act(OPS.closePlan, {
            args: ({ typed }) => {
              const reason = reasonOf(typed("close-why"));
              return reason === null
                ? missing("screen.plan.close-why-needed")
                : {
                    ...{ plan: String(plan.plan), seen: String(plan.seen), reason },
                    differently: typed("differently").trim() === "" ? null : worded(typed("differently"), null),
                  };
            },
            ...before.after,
          }),
        ),
      ),
    ),
  );
}
