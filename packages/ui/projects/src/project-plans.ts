// The project's action plans on its page: the newest of those the reader may see, each with its matters and how well each is
// borne out, how many options are chosen and its next checkpoint, and the way to all of them, where one is begun. A plan is worked on at its own page (`ui/matter`).

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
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
import { isIn, type PlanRead, type ProjectView, projectOf } from "./project-seen.ts";

type Listed = Answer<"plans">["items"][number];
const titleSaid = ({ title: { words, gone } }: Listed): View =>
  words !== null ? written(words) : gone === "expunged" ? expunged : gap("withheld");

/** The next day on which a member judges how a plan is going; nothing where none has a day yet or that can't be read,
 *  which its own page tells. */
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
function nextCheckpoint(stands: Answer<"whereItStands"> | undefined): View | null {
  // They come scenario by scenario, and one whose day can't be told yet may be the next or not.
  const next = stands?.checkpoints.flatMap((one) => (one.day === null ? [] : [one.day])).sort()[0];
  return next === undefined ? null : together(said("screen.project.plan-checkpoint"), space, day(next));
}

type Matter = PlanRead["given"]["plan"]["about"][number];
/** A matter by what it is about: the question's own words, or the rule beside which an act was set, which leads to it. */
function matterSaid({ each }: PlanRead, { about, support }: Matter): View {
  const read = each.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const borne =
    support === "undetermined" ? undetermined(said("screen.plan.support-untold")) : said(codeWord("plans", support));
  if ("question" in about) {
    const id = String(about.question);
    const words = read.flatMap((one) =>
      one.of === "question" && String(one.is.question) === id ? [one.is.words] : [],
    )[0];
    const name = words === undefined ? said("screen.matter.a-question") : written(words);
    return line(thing({ kind: "question", id, name, card: [name, said("screen.document.question-card")] }), borne);
  }
  const rule = read
    .flatMap((one) => (one.of === "rules" ? one.is : []))
    .find(({ id }) => String(id) === String(about.norm))?.name;
  const name = rule == null ? said("screen.plan.an-act") : called(String(rule.citation));
  return line(
    thing({ kind: "determination", id: String(about.determination), name, card: [name, said("screen.matter.card")] }),
    borne,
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
                  const read = each[nth];
                  const whole = read?.is === "read" ? read.value : null;
                  const stands = whole?.each.flatMap((part) =>
                    part.is === "read" && part.value.of === "standing" ? [part.value.is] : [],
                  )[0];
                  const chosen = whole?.given.plan.options.filter(({ disposition }) => disposition === "chosen").length;
                  const name = titleSaid(one);
                  return row({
                    key: String(one.plan),
                    words: strong(
                      thing({ kind: "plan", id: String(one.plan), name, card: [name, said("screen.plan.card")] }),
                    ),
                    end: tag(codeWord("plans", one.state), { as: "plain" }),
                    beneath: line(
                      whole === null
                        ? said({ key: "screen.plan.matters-count", values: { count: one.matters } })
                        : null,
                      chosen === undefined
                        ? null
                        : said({ key: "screen.project.plan-chosen", values: { count: chosen } }),
                      one.state === "closed" ? null : nextCheckpoint(stands),
                    ),
                    says:
                      whole === null
                        ? null
                        : layout(
                            "stack",
                            ...whole.given.plan.about.map((matter) => layout("small", matterSaid(whole, matter))),
                            whole.given.plan.withheld ? layout("small", said("screen.projects.some-withheld")) : null,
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
