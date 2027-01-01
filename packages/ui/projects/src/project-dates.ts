// Project: the dates it set itself, what moved under its work, and how the sources of its work are watched.

import { codeWord } from "@civicsmith/edge-words";
import type { Milestone } from "@civicsmith/slice-project-journal";
import type { FlagShown } from "@civicsmith/slice-projects";
import {
  act,
  day,
  due,
  expunged,
  field,
  fold,
  form,
  type Given,
  gap,
  layout,
  link,
  moment,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  choicesOf,
  courtBefore,
  courtBeforeAny,
  documentAmong,
  line,
  noneOf,
  orNull,
  sentences,
  turning,
  wordsOf,
} from "./parts.ts";
import { from, isIn, openIt, type ProjectView, projectOf, questionKnown } from "./project-seen.ts";

// ---- milestones ----

type Waited = { readonly question: string } | { readonly step: string };
const idOf = (one: Waited): string => String("question" in one ? one.question : one.step);

/** What a milestone waits for, by its words: a question or a step. */
export function waited(
  view: Parameters<typeof questionKnown>[0] & {
    readonly readings: { readonly steps?: ProjectView["readings"]["steps"] };
  },
  one: Waited,
): View {
  if ("question" in one) return questionKnown(view, one.question);
  const { steps } = view.readings;
  const step = steps?.is === "read" ? steps.value.items.find((each) => each.step === one.step) : undefined;
  return step === undefined
    ? said("screen.project.a-step")
    : step.work.words === null
      ? expunged
      : written(step.work.words);
}

/** What a milestone can wait for: the questions the project draws on, and its steps that haven't ended, with whatever
 *  this one waits for already. */
function offered(view: ProjectView, one: Milestone | null) {
  const { drawn, steps } = view.readings;
  const held = one?.waitsFor.map(idOf) ?? [];
  const questions =
    drawn.is === "read"
      ? drawn.value.items
          .filter(({ state: how, question }) => how !== "left" || held.includes(question))
          .map(({ question }) => ({ value: String(question), words: questionKnown(view, question) }))
      : [];
  const work =
    steps.is === "read"
      ? steps.value.items
          .filter(({ state: how, step }) => how === "planned" || how === "under_way" || held.includes(step))
          .map(({ step }) => ({ value: String(step), words: waited(view, { step }) }))
      : [];
  const known = [...questions, ...work].map(({ value }) => value);
  const others = (one?.waitsFor ?? [])
    .filter((each) => !known.includes(idOf(each)))
    .map((each) => ({ value: idOf(each), words: waited(view, each) }));
  return [...questions, ...work, ...others];
}

/** Setting a milestone, or changing one: what to call it, its day and what it waits for. */
// canon:twv1mv — Milestone
function setting(view: ProjectView, one: Milestone | null): View {
  const project = projectOf(view.address);
  const name = one === null ? "new" : one.milestone;
  const before = courtBefore(view.readings.court, OPS.setMilestone.name);
  const choices = offered(view, one);
  const { drawn, steps } = view.readings;
  const read = choicesOf(
    [drawn, drawn.is === "read" && drawn.value.next !== null],
    [steps, steps.is === "read" && steps.value.next !== null],
  );
  if (choices.length === 0) return read.instead ?? layout("note", said("screen.project.milestone-needs-question"));
  const held = one?.waitsFor.map(idOf) ?? [];
  return form(
    field({
      name: `milestone-${name}`,
      label: "screen.project.milestone-name",
      help: "screen.project.milestone-name-help",
      takes: "line",
      ownWords: true,
      ...(one?.name.words != null && { starts: one.name.words }),
    }),
    field({
      name: `milestone-${name}-day`,
      label: "screen.project.milestone-day",
      help: "screen.project.milestone-day-help",
      takes: "day",
      ...(one !== null && { starts: one.day }),
    }),
    field({
      name: `milestone-${name}-waits`,
      label: "screen.project.milestone-waits",
      takes: { any: choices },
      choices: "plain",
      held,
    }),
    read.beside,
    before.note,
    layout(
      "acts",
      act(OPS.setMilestone, {
        key: name,
        label: one === null ? "screen.project.milestone-set" : "screen.project.milestone-change",
        tone: "primary",
        reason: one === null ? "none" : "asked",
        args: ({ typed, ticked, ...given }: Given) => {
          const words = typed(`milestone-${name}`).trim();
          const on = typed(`milestone-${name}-day`);
          const waits = ticked(`milestone-${name}-waits`);
          if (words === "") return { missing: "screen.project.milestone-name-needed" };
          if (on === "") return { missing: "screen.project.milestone-day-needed" };
          if (waits.length === 0) return { missing: "screen.project.milestone-waits-needed" };
          return {
            project,
            milestone: one?.milestone ?? null,
            name: { words, drafted: null },
            day: on,
            waitsFor: waits.map((id) => (id.startsWith("INQ-") ? { question: id } : { step: id })),
            reason: one === null ? null : given.reason,
            was: one?.act ?? null,
          };
        },
        ...before.after,
        then: () => view.remember({ changing: null }),
      }),
      one === null
        ? null
        : press({
            key: name,
            label: "screen.project.leave-it",
            means: "screen.project.leave-it-means",
            tone: "quiet",
            does: () => view.remember({ changing: null }),
          }),
    ),
  );
}

/** Being reminded of a milestone, for the reader alone. */
const reminding = (project: string, { milestone, remindMe }: Milestone): View =>
  fold(
    `remind-${milestone}`,
    remindMe === null ? "screen.project.remind" : "screen.project.remind-set",
    form(
      field({
        name: `remind-${milestone}`,
        label: "screen.project.remind-day",
        takes: "day",
        ...(remindMe !== null && { starts: remindMe }),
      }),
      layout(
        "acts",
        act(OPS.remindMeOfMilestone, {
          key: `on-${milestone}`,
          reason: "none",
          args: ({ typed }) => {
            const on = orNull(typed(`remind-${milestone}`));
            return on === null ? { missing: "screen.project.remind-needed" } : { project, milestone, on };
          },
        }),
        remindMe === null
          ? null
          : act(OPS.remindMeOfMilestone, {
              key: `off-${milestone}`,
              label: "screen.project.remind-not",
              tone: "quiet",
              reason: "none",
              args: () => ({ project, milestone, on: null }),
            }),
      ),
    ),
  );

const LOOKS = { ahead: "ahead", nearing: "near", overdue: "overdue" } as const;

function milestoneRow(view: ProjectView, one: Milestone): View {
  const project = projectOf(view.address);
  const { milestone, name, day: on, waitsFor, stands, looks, takenOff } = one;
  const isLive = stands !== "taken_off";
  const mayAct = isIn(view) && isLive;
  const off = (item: Waited | null, label: "screen.project.take-off" | "screen.project.take-off-whole"): View =>
    act(OPS.takeOffMilestone, {
      key: `off-${milestone}-${item === null ? "whole" : idOf(item)}`,
      label,
      tone: "quiet",
      args: ({ reason }) => ({
        project,
        milestone,
        item: item === null ? null : "question" in item ? { question: item.question } : { step: item.step },
        reason,
        was: one.act,
      }),
      ...courtBefore(view.readings.court, OPS.takeOffMilestone.name).after,
    });
  return row({
    key: milestone,
    mark: withIcon("due"),
    words: strong(wordsOf(name)),
    beneath: line(
      stands === "undetermined"
        ? gap("withheld")
        : tag(codeWord("project-journal", stands), {
            as: stands === "met" ? "good" : stands === "stuck" ? "attention" : "plain",
          }),
      looks === null ? day(on) : due({ day: on }, LOOKS[looks], said("screen.project.own-date")),
    ),
    says: together(
      ...waitsFor.map((each) =>
        layout(
          "small",
          line(waited(view, each), said(codeWord("project-journal", each.stands))),
          mayAct && each.stands === "stuck" && waitsFor.length > 1 ? off(each, "screen.project.take-off") : null,
        ),
      ),
      ...takenOff.map((each) =>
        layout(
          "small",
          sentences(
            line(
              waited(view, each.item),
              said({ key: "screen.project.taken-off-by", values: { member: each.by } }),
              moment(each.at),
            ),
            wordsOf(each.why),
          ),
        ),
      ),
      one.withheld ? layout("small", said("screen.projects.some-withheld")) : null,
      mayAct && view.memory.changing === milestone ? setting(view, one) : null,
      mayAct ? reminding(project, one) : null,
      mayAct
        ? layout(
            "acts",
            view.memory.changing === milestone
              ? null
              : press({
                  key: milestone,
                  label: "screen.project.milestone-change",
                  means: "screen.project.milestone-change-means",
                  tone: "quiet",
                  does: () => view.remember({ changing: milestone }),
                }),
            off(null, "screen.project.take-off-whole"),
          )
        : null,
    ),
  });
}

// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
export const milestones = (view: ProjectView): View =>
  section(
    "screen.project.milestones",
    together(
      state(view.readings.milestones, ({ items, next, withheld }) =>
        together(
          isIn(view) && items.some(({ stands }) => stands !== "taken_off")
            ? courtBeforeAny(view.readings.court, OPS.takeOffMilestone.name)
            : null,
          items.length === 0
            ? noneOf("screen.project.milestones-none", withheld)
            : layout("sheet", ...items.map((one) => milestoneRow(view, one))),
          withheld ? layout("small", said("screen.projects.some-withheld")) : null,
          turning("milestones", view.memory.milestonesOn, next, (milestonesOn) => view.remember({ milestonesOn })),
        ),
      ),
      isIn(view) ? fold("milestone", "screen.project.milestone-set", setting(view, null)) : null,
    ),
    { means: "screen.project.milestones-means" },
  );

// ---- what moved under its work ----

const isPart = (on: string): on is "work" | "selection" | "milestones" =>
  ["work", "selection", "milestones"].includes(on);
const flagged = ({ on }: FlagShown): View =>
  said(
    isPart(on)
      ? codeWord("projects", on)
      : on.startsWith("STANCE-")
        ? codeWord("projects", "stance")
        : "screen.project.an-account",
  );

/** What the record flagged since something it cites was changed, replaced or removed, and saying that one looked. */
// canon:tnxf4b — The removal of cited material is never silent
export function flags(view: ProjectView): View | null {
  const { flags: read } = view.readings;
  if (
    read.is === "read" &&
    read.value.given.items.length === 0 &&
    !read.value.given.withheld &&
    view.memory.flagsOnPage.length === 0
  )
    return null;
  const project = projectOf(view.address);
  return section(
    "screen.project.moved",
    state(read, ({ given: { items, next, withheld }, each }) =>
      together(
        isIn(view) && items.some((flag) => !flag.withheld)
          ? courtBeforeAny(view.readings.court, OPS.lookedAtFlag.name)
          : null,
        layout(
          "sheet",
          ...items.map((flag) =>
            row({
              key: flag.on,
              mark: withIcon("changed"),
              words: strong(flagged(flag)),
              beneath: moment(flag.last),
              says: together(
                ...flag.moved.map(({ source, cause, at }) =>
                  layout(
                    "small",
                    line(
                      said(codeWord("record-declared", cause)),
                      moment(at),
                      source.startsWith("INQ-") ? questionKnown(view, source) : null,
                      source.startsWith("INFO-") ? documentAmong(each, source) : null,
                    ),
                  ),
                ),
                flag.untold ? layout("small", said("screen.project.moved-untold")) : null,
                flag.withheld
                  ? layout("small", sentences(gap("withheld"), said("screen.project.moved-withheld")))
                  : isIn(view)
                    ? act(OPS.lookedAtFlag, {
                        key: flag.on,
                        args: ({ reason }) => ({
                          project,
                          on: flag.on,
                          note: { words: reason, drafted: null },
                          seen: flag.stamp,
                        }),
                        ...courtBefore(view.readings.court, OPS.lookedAtFlag.name).after,
                      })
                    : null,
              ),
            }),
          ),
        ),
        withheld ? layout("small", said("screen.projects.some-withheld")) : null,
        turning("flags", view.memory.flagsOnPage, next, (flagsOnPage) => view.remember({ flagsOnPage })),
      ),
    ),
    { means: "screen.project.moved-means" },
  );
}

// ---- watching the sources of its work ----

/** Whether the sources its condition names are looked at again by themselves, and since when. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export const watching = (view: ProjectView): View =>
  section(
    "screen.project.watching",
    state(view.readings.work, ({ watched, condition, stage }) => {
      const { unwatched } = view.readings;
      const project = projectOf(view.address);
      const mayAct = isIn(view) && stage.life.is === "open" && condition !== null;
      const set = (on: boolean): View =>
        act(OPS.watchWork, {
          key: on ? "watch" : "stop",
          label: !on
            ? "screen.project.watch-stop"
            : watched === null
              ? "screen.project.watch"
              : "screen.project.watch-new",
          reason: "asked",
          ...(!on && { tone: "quiet" as const }),
          args: ({ reason }) => ({ project, watched: on, reason }),
          ...courtBefore(view.readings.court, OPS.watchWork.name).after,
        });
      const isNew = watched?.sources.some((one) => "why" in one && one.why === "not_yet") ?? false;
      return together(
        watched === null
          ? layout(
              "note",
              said(condition === null ? "screen.project.watch-needs-condition" : "screen.project.not-watched"),
            )
          : together(
              layout(
                "small",
                line(
                  said({ key: "screen.project.watched-by", values: { member: watched.by } }),
                  moment(watched.at),
                  said({
                    key: watched.more ? "screen.project.watched-least" : "screen.project.watched-sources",
                    values: { count: watched.sources.filter((one) => "watch" in one).length },
                  }),
                ),
              ),
              layout(
                "sheet",
                ...watched.sources.flatMap((one) =>
                  "why" in one
                    ? [
                        row({
                          key: one.document,
                          mark: withIcon("document"),
                          words: documentAmong(unwatched.is === "read" ? unwatched.value.each : [], one.document),
                          end: openIt(from("document", project, one.document)),
                          beneath: said(codeWord("projects", one.why)),
                        }),
                      ]
                    : [],
                ),
              ),
            ),
        mayAct ? courtBeforeAny(view.readings.court, OPS.watchWork.name) : null,
        mayAct
          ? layout("acts", watched === null || isNew ? set(true) : null, watched === null ? null : set(false))
          : null,
        layout("links", link(from("watched", project), said("screen.project.watched-addresses"))),
      );
    }),
    { means: "screen.project.watching-means" },
  );
