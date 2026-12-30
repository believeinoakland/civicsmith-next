// The plans of a project, or about a question, and opening one: for a project, about a question it draws on or an act set
// beside a rule; from a question, about that one.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  heading,
  layout,
  press,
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
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  asked,
  asText,
  byWhom,
  choosingAtOnce,
  courtBefore,
  isProject,
  line,
  projectName,
  small,
  space,
  valueIn,
  wordsOf,
} from "./parts.ts";
import { choosingAbout } from "./plan-about.ts";
import { mayPlan, missing, turning, worded } from "./plan-parts.ts";
import type { Plan, PlanView } from "./plan-seen.ts";

type Listed = Pick<
  Plan,
  "plan" | "title" | "state" | "project" | "matters" | "suspectedAlone" | "closed" | "by" | "at"
>;

export const planNamed = ({ plan, title }: Pick<Listed, "plan" | "title">): View =>
  thing({
    kind: "plan",
    id: String(plan),
    name: wordsOf(title),
    card: [wordsOf(title), said("screen.plan.card")],
  });
/** That a plan rests on nothing but what is suspected. */
// canon:ewyefm — The gate is at the outward act, and a plan's premises not yet established are shown as hunch debt
export const suspectedAlone = ({ suspectedAlone: is }: Pick<Listed, "suspectedAlone">): View | null =>
  is === "undetermined"
    ? together(said("screen.plan.suspected-whether"), space, undetermined(said("screen.plan.suspected-untold")))
    : is
      ? said("screen.plan.suspected-alone")
      : null;

const planRow = (one: Listed): View =>
  row({
    key: String(one.plan),
    words: withIcon("plan", strong(planNamed(one))),
    end: tag(codeWord("plans", one.state), { as: "plain" }),
    beneath: line(
      said({ key: "screen.plan.matters-count", values: { count: one.matters } }),
      one.state === "closed" ? null : suspectedAlone(one),
      byWhom(String(one.by), one.at),
    ),
    says: one.closed === null ? null : small(said("screen.plan.closed-why"), wordsOf(one.closed.why)),
  });

/** The reader's own projects that a plan begun from a question may be for, or none. */
function whichProject(view: PlanView): View {
  const { memory, readings, remember } = view;
  const own = (valueIn(readings.own) ?? []).filter(({ position }) => position === "joined" || position === "owner");
  return choosingAtOnce({
    ...{ name: "project", label: "screen.plan.which-project", help: "screen.plan.which-project-help" },
    all: [
      ...own.map(({ project, name }) => ({ value: String(project), words: called(asText(name)) })),
      { value: "none", words: said("screen.plan.no-project") },
    ],
    stands: memory.project,
    choose: (project) => remember({ project }),
    menu: true,
  });
}

/** Opening a plan. */
// canon:rk59kw — A plan may open as soon as an inquiry does, and may also rest on a compliant or unclear determination
// canon:ep10xh — A plan is the team's, never a person's, and may name a project as its focus
function opening(view: PlanView, subject: string): View | null {
  const { memory, readings, remember, go } = view;
  const ofProject = isProject(subject);
  if (!mayPlan(view, ofProject ? subject : null)) return null;
  const project = ofProject ? subject : memory.project === "none" || memory.project === "" ? null : memory.project;
  if (memory.choosing === null)
    return layout(
      "acts",
      press({
        label: "screen.plan.begin",
        means: "screen.plan.begin-means",
        icon: "plan",
        tone: "primary",
        does: () => remember({ choosing: { for: "new", value: "" } }),
      }),
    );
  const choosing = choosingAbout(view, "new", { question: ofProject ? null : subject });
  const before = courtBefore(readings.court, OPS.openPlan.name);
  return section(
    "screen.plan.begin",
    form(
      small(said("screen.plan.begin-says")),
      ofProject ? null : whichProject(view),
      choosing.shown,
      field({ name: "title", label: "screen.plan.title-is", takes: "line", most: 200, ownWords: true }),
      before.note,
      act(OPS.openPlan, {
        tone: "primary",
        args: (given) => {
          if (!ofProject && memory.project === "") return missing("screen.plan.project-needed");
          const about = choosing.about(given);
          if ("missing" in about) return about;
          const title = given.typed("title");
          return title.trim() === ""
            ? missing("screen.plan.title-needed")
            : { project, title: worded(title, null), matters: [{ about, arose: null }] };
        },
        ...before.after,
        then: ({ written: { plan } }) => go(`/app/action-plan/${encodeURIComponent(String(plan.plan))}`),
      }),
    ),
  );
}

/** The plans, those that go on first, with the way to begin one. */
// canon:m3nb22 — A count is a disclosure
export function plansListed(view: PlanView, subject: string): View {
  const { memory, readings, remember } = view;
  const ofProject = isProject(subject);
  return layout(
    "stack",
    heading(
      "screen.plan.purpose",
      "screen.plan.list-title",
      ofProject
        ? projectName(readings.own, subject)
        : state(asked(readings.question), ({ words }) => wordsOf({ words, gone: null })),
    ),
    section(
      ofProject ? "screen.plan.list-of-project" : "screen.plan.list-of-question",
      layout(
        "stack",
        state(asked(readings.listed), ({ items, next }) => {
          const inOrder = [
            ...items.filter((one) => one.state !== "closed"),
            ...items.filter((one) => one.state === "closed"),
          ];
          return layout(
            "stack",
            items.length > 0
              ? layout("sheet", ...inOrder.map(planRow))
              : small(said(memory.listedOn.length > 0 ? "screen.plan.list-no-more" : "screen.plan.list-none")),
            turning("plans", memory.listedOn, next, (listedOn) => remember({ listedOn })),
          );
        }),
      ),
    ),
    opening(view, subject),
  );
}
