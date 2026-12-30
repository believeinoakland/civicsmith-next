// The project's action plans on its page: the newest of those the reader may see, each with how many matters it has and its
// next checkpoint, and the way to all of them, where one is begun. A plan is worked on at its own page (`ui/matter`).

import { codeWord } from "@civicsmith/edge-words";
import {
  day,
  expunged,
  gap,
  layout,
  link,
  row,
  said,
  section,
  state,
  strong,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { line, space } from "./parts.ts";
import { isIn, type ProjectView, projectOf } from "./project-seen.ts";

type Listed = Answer<"plans">["items"][number];
const titleSaid = ({ title: { words, gone } }: Listed): View =>
  words !== null ? written(words) : gone === "expunged" ? expunged : gap("withheld");

/** The next day on which a member judges how a plan is going; nothing where none is ahead or that can't be read, which its
 *  own page tells. */
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
function nextCheckpoint(stands: Answer<"whereItStands"> | undefined): View | null {
  const next = stands?.checkpoints[0];
  return next === undefined
    ? null
    : together(
        said("screen.project.plan-checkpoint"),
        space,
        next.day === null ? undetermined(said("screen.plan.day-untold")) : day(next.day),
      );
}

// canon:e7r034 — Project
// canon:m3nb22 — A count is a disclosure
export function plansHere(view: ProjectView): View {
  const all = `/app/action-plan/${encodeURIComponent(projectOf(view.address))}`;
  const isOpen = view.readings.work.is === "read" && view.readings.work.value.stage.life.is === "open";
  return section(
    "screen.plan.list-title",
    layout(
      "stack",
      state(view.readings.plans, ({ given: { items, next }, each }) =>
        together(
          items.length === 0
            ? layout("note", said("screen.plan.list-none"))
            : layout(
                "sheet",
                ...items.map((one, nth) => {
                  const stands = each[nth];
                  const name = titleSaid(one);
                  return row({
                    key: String(one.plan),
                    words: strong(
                      thing({ kind: "plan", id: String(one.plan), name, card: [name, said("screen.plan.card")] }),
                    ),
                    end: tag(codeWord("plans", one.state), { as: "plain" }),
                    beneath: line(
                      said({ key: "screen.plan.matters-count", values: { count: one.matters } }),
                      one.state === "closed" || stands?.is !== "read" ? null : nextCheckpoint(stands.value),
                    ),
                  });
                }),
              ),
          next === null ? null : layout("small", said("screen.project.plans-more")),
        ),
      ),
      layout(
        "acts",
        isIn(view) && isOpen
          ? link(all, withIcon("plan", said("screen.plan.begin")), { as: "button" })
          : link(all, said("screen.project.to-plans"), { as: "button" }),
      ),
    ),
  );
}
