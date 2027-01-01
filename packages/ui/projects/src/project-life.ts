// Project: where it came from and what was brought along, starting one from it, closing it and opening it again, and what
// was done with it since it began.

import { codeWord } from "@civicsmith/edge-words";
import type { StageRead } from "@civicsmith/slice-projects";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  loading,
  type Phrase,
  type Reading,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  byAndWhen,
  courtBefore,
  joined,
  line,
  orNull,
  projectNamed,
  questionsIn,
  REMARK_MAX,
  space,
  wordsOf,
} from "./parts.ts";
import { remarkShown } from "./project-removing.ts";
import { GAPS, isIn, isOwner, type ProjectView, projectOf } from "./project-seen.ts";
import { gapRows } from "./project-work.ts";

/** Another project its page names, by its name, where the reader may see it. */
function relatedNamed({ readings: { related, origin } }: ProjectView, id: string): View | null {
  if (origin.is === "read" && origin.value.from?.project === id) return projectNamed(id, origin.value.from.name);
  const all = related.is === "read" ? related.value.each : [];
  const own = all.flatMap((one) => (one.is === "read" ? [one.value] : [])).find(({ project }) => project === id);
  return own === undefined ? null : projectNamed(id, own.name);
}

// ---- where it came from ----

/** Which project it was begun from, as far as the reader may know. Where the answer names none nothing is said, since it
 *  doesn't tell a project begun afresh from one whose beginning the reader may not see. */
// canon:8q1yq0 — A fork does not disclose the original
export function begunFrom(view: ProjectView): View | null {
  const { origin, work } = view.readings;
  const id =
    (origin.is === "read" ? origin.value.from?.project : undefined) ??
    (work.is === "read" ? work.value.begunFrom : null);
  const name = id === null ? null : relatedNamed(view, id);
  return name === null ? null : layout("small", together(said("screen.project.begun-from"), space, name));
}

/** Whether what it was begun from can still be brought: nothing is written here, or bringing it may have broken off, since
 *  what the project is to establish comes last. No answer tells one that broke off from one that found no objective to
 *  bring, so the page then says for which of the two the act is. */
function isUnbrought({ readings: { work, selection, drawn, milestones } }: ProjectView): boolean {
  if (work.is !== "read" || selection.is !== "read" || drawn.is !== "read" || milestones.is !== "read") return false;
  const { last, begunFrom: from } = work.value;
  if (last.objective !== null || last.condition !== null) return false;
  const holds =
    last.bar !== null ||
    [selection.value.given, drawn.value, milestones.value].some(({ items, withheld }) => items.length > 0 || withheld);
  return from !== null || !holds;
}

/** Bringing along what the project this one was made from set out to do: the second of the two acts by which one is
 *  begun from another. */
// canon:qywyxp — A joined participant with create-projects may fork a project
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export function bringing(view: ProjectView): View | null {
  const { memory, readings, remember } = view;
  const project = projectOf(view.address);
  const { brought } = memory;
  const told =
    brought === null
      ? null
      : layout(
          "note",
          strong(said("screen.project.brought")),
          brought.withheld ? said("screen.project.brought-withheld") : null,
          brought.noRoom ? said("screen.project.brought-no-room") : null,
          brought.stayed.length === 0
            ? null
            : together(
                said("screen.project.brought-stayed"),
                space,
                joined(brought.stayed.map((kind) => said(codeWord("projects", kind)))),
              ),
        );
  const from = readings.origin.is === "read" ? readings.origin.value.from : null;
  if (from === null || brought !== null || !isOwner(view) || !isUnbrought(view)) return told;
  const began = readings.work.is === "read" && readings.work.value.begunFrom !== null;
  const before = courtBefore(readings.court, OPS.startFrom.name);
  return together(
    told,
    section(
      "screen.project.bring",
      together(
        layout("note", said(began ? "screen.project.bring-again" : "screen.project.bring-says")),
        before.note,
        layout(
          "acts",
          act(OPS.startFrom, {
            label: { key: "screen.project.bring-from", values: { name: from.name } },
            reason: "asked",
            tone: "primary",
            args: ({ reason }) => ({ project, from: from.project, reason }),
            ...before.after,
            then: ({ written: { withheld, noRoom, stayed } }) => remember({ brought: { withheld, noRoom, stayed } }),
          }),
        ),
      ),
    ),
  );
}

const SIGHTS = ["hidden", "discoverable"] as const;

/** Starting a project from this one: a new name, and who can find it, which is asked and never chosen beforehand. */
// canon:8j4w2w — Creating or forking a project forces a choice of sight
export function starting(view: ProjectView): View | null {
  const { me, readings, go } = view;
  if (!isIn(view) || me === null || !me.capabilities.some((one) => one === "create_projects")) return null;
  const project = projectOf(view.address);
  const isCounsels = readings.marks.is === "read" && readings.marks.value.counselMatter;
  const before = courtBefore(readings.court, OPS.forkProject.name);
  return fold(
    "start-from",
    "screen.project.start-from",
    form(
      layout("note", said("screen.project.start-from-says")),
      field({
        name: "fork-name",
        label: "screen.projects.name",
        help: "screen.projects.name-help",
        takes: "line",
        ownWords: true,
      }),
      field({
        name: "fork-sight",
        label: "screen.projects.sight",
        help: ["screen.projects.sight-help", "screen.projects.hidden-is-not-secret"],
        takes: { one: SIGHTS.map((value) => ({ value, words: said(codeWord("authority", value)) })) },
        choices: "plain",
      }),
      isCounsels
        ? field({
            name: "fork-counsel",
            label: "screen.project.start-from-counsel",
            help: "screen.project.start-from-counsel-help",
            takes: "line",
            most: REMARK_MAX,
            ownWords: true,
          })
        : null,
      before.note,
      act(OPS.forkProject, {
        on: project,
        label: "screen.projects.start-it",
        reason: "none",
        args: ({ typed, chosen }) => {
          const [name, counselMatter] = [typed("fork-name").trim(), orNull(typed("fork-counsel"))];
          const sight = SIGHTS.find((one) => one === chosen("fork-sight"));
          if (name === "") return { missing: "screen.projects.name-needed" };
          if (sight === undefined) return { missing: "screen.projects.sight-needed" };
          return isCounsels && counselMatter === null
            ? { missing: "screen.project.start-from-counsel-needed" }
            : { project, name, sight, counselMatter };
        },
        ...before.after,
        then: ({ written: { project: made } }) => go(screenAddress(AT.project, { subject: made })),
      }),
    ),
  );
}

// ---- closing it, and opening it again ----

const CLOSED_AS = ["resolved", "superseded", "abandoned"] as const;

/** Of a list of the project's work: whether any of it is open, among those read; else whether the whole list was read, so
 *  that none is. Nothing is told while it is still being read. */
function openIn<T>(
  reading: Reading<T>,
  isAny: (value: T) => boolean,
  isPart: (value: T) => boolean,
): "open" | "none" | "untold" | null {
  if (reading.is === "waiting") return null;
  if (reading.is !== "read") return "untold";
  return isAny(reading.value) ? "open" : isPart(reading.value) ? "untold" : "none";
}
/** That an action, a plan or a milestone of the project is still open, never how many; or that it can't be told. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:m3nb22 — A count is a disclosure
function workOpen({ memory, readings }: ProjectView): View {
  const each: readonly (readonly [Phrase, ReturnType<typeof openIn>])[] = [
    [
      "screen.project.close-actions",
      openIn(
        readings.actions,
        ({ items }) => items.some((one) => one.state !== "resolved" && one.state !== "abandoned"),
        ({ next }) => next !== null || memory.actionsOn.length > 0,
      ),
    ],
    [
      "screen.project.close-plans",
      openIn(
        readings.plans,
        ({ given }) => given.items.some((one) => one.state !== "closed"),
        ({ given }) => given.next !== null,
      ),
    ],
    [
      "screen.project.close-dates",
      openIn(
        readings.milestones,
        ({ items }) => items.some(({ stands }) => stands === "open" || stands === "stuck"),
        ({ items, next, withheld }) =>
          next !== null ||
          withheld ||
          memory.milestonesOn.length > 0 ||
          items.some(({ stands }) => stands === "undetermined"),
      ),
    ],
  ];
  return together(
    ...each.map(([words, is]) => (is === "open" ? layout("small", said(words)) : null)),
    each.some(([, is]) => is === "untold") ? undetermined(said("screen.project.close-untold")) : null,
  );
}

/** What would still be open: how far it has come, how many of its questions it concluded on, what is missing, and the
 *  work that still goes on. */
function stillOpen(view: ProjectView): View {
  const { work, gaps } = view.readings;
  return together(
    layout(
      "sheet",
      row({
        key: "open",
        mark: withIcon("clock"),
        words: state(work, ({ stage, questions }) =>
          line(
            together(said("screen.project.close-stage"), space, strong(said(codeWord("projects", stage.stage)))),
            said({
              key: "screen.project.close-questions",
              values: { concluded: questions.concluded, count: questionsIn(questions) },
            }),
          ),
        ),
        ...(work.is === "read" && {
          says: together(
            work.value.work.open ? layout("small", said("screen.project.close-steps")) : null,
            work.value.work.awaited ? layout("small", said("screen.project.close-awaited")) : null,
            work.value.work.fetches ? layout("small", said("screen.project.close-fetches")) : null,
            workOpen(view),
            work.value.work.fetches === null ? undetermined(said("screen.project.close-fetches-untold")) : null,
            work.value.withheld ? layout("small", said("screen.projects.some-withheld")) : null,
          ),
        }),
      }),
    ),
    state(gaps, ({ given: { gaps: all }, each: [names] }) =>
      all.items.length === 0
        ? null
        : together(
            layout("small", strong(said("screen.project.missing"))),
            gapRows(view, all.items, names?.is === "read" ? names.value : []),
            all.next === null && !all.withheld ? null : layout("small", said("screen.project.missing-more")),
          ),
    ),
  );
}

/** The project that took this one's place, among those the reader has joined; or none named. */
const NONE = "none";
const successor = (view: ProjectView): View =>
  state(asked(view.readings.own), (all) =>
    field({
      name: "close-by",
      label: "screen.project.close-by",
      takes: {
        one: [
          { value: NONE, words: said("screen.project.close-by-none") },
          ...all
            .filter(
              ({ project, position }) =>
                project !== projectOf(view.address) && (position === "joined" || position === "owner"),
            )
            .map(({ project, name }) => ({ value: project, words: called(name) })),
        ],
      },
      choices: "menu",
    }),
  );

// canon:tg3dnr — A project's states
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
const closing = (view: ProjectView): View => {
  const { memory, remember } = view;
  const project = projectOf(view.address);
  const as = memory.closingAs;
  const before = courtBefore(view.readings.court, OPS.closeProject.name);
  return section(
    "screen.project.close",
    together(
      stillOpen(view),
      form(
        field({
          name: "close-as",
          label: "screen.project.close-why",
          takes: { one: CLOSED_AS.map((value) => ({ value, words: said(codeWord("projects", value)) })) },
          choices: "plain",
          atOnce: {
            stands: as ?? "",
            choose: (value) => remember({ closingAs: CLOSED_AS.find((one) => one === value) ?? null }),
          },
        }),
        as === "superseded" ? successor(view) : null,
        field({ name: "close-note", label: "screen.project.close-note", takes: "lines", most: 2_000, ownWords: true }),
        before.note,
        act(OPS.closeProject, {
          label: "screen.project.close-it",
          tone: "primary",
          reason: "own",
          args: ({ typed, chosen }) => {
            if (as === null) return { missing: "screen.project.close-as-needed" };
            const by = as === "superseded" ? chosen("close-by") : NONE;
            return by === null
              ? { missing: "screen.project.close-by-needed" }
              : { project, as, why: orNull(typed("close-note")), supersededBy: by === NONE ? null : by };
          },
          ...before.after,
          then: () => remember({ closingAs: null }),
        }),
      ),
      layout("note", said("screen.project.close-says")),
    ),
    { means: "screen.project.close-means" },
  );
};

type Closed = Extract<StageRead["life"], { readonly is: "closed" }>;

/** Going on with a closing that left something undone: one that broke off, or a deactivation by itself, keeps no gaps and
 *  leaves the watches of the project's work standing. The same closing given once more keeps the one and ends the
 *  others. The words and the project that took its place are kept already, and are not given again: whoever finishes it may
 *  not be in that one. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
function finishing(view: ProjectView, { as, left }: Closed): View | null {
  const { work } = view.readings;
  const isWatched = work.is === "read" && work.value.watched !== null;
  if (left !== null && !isWatched) return null;
  const project = projectOf(view.address);
  return together(
    layout("note", said(isWatched ? "screen.project.closed-watched" : "screen.project.closed-unfinished")),
    isOwner(view)
      ? layout(
          "acts",
          act(OPS.closeProject, {
            key: "finish",
            label: "screen.project.close-finish",
            tone: "quiet",
            reason: "none",
            args: () => ({ project, as, why: null, supersededBy: null }),
          }),
        )
      : null,
  );
}

/** A closed project: what took its place, what was still missing then, and opening it again. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
function closed(view: ProjectView, life: Closed): View {
  const { supersededBy, left } = life;
  const project = projectOf(view.address);
  const before = courtBefore(view.readings.court, OPS.reopenProject.name);
  const by = supersededBy === null ? null : relatedNamed(view, supersededBy);
  const [names] = view.readings.leftNames.is === "read" ? view.readings.leftNames.value.each : [];
  return section(
    "screen.project.closed",
    together(
      by === null ? null : layout("small", said("screen.project.closed-for"), space, by),
      left === null
        ? layout("small", said("screen.project.left-unkept"))
        : left.state === "cannot_be_computed"
          ? layout("small", said("screen.project.left-no-measure"))
          : together(
              layout("small", strong(said("screen.project.left")), space, said(codeWord("projects", left.state))),
              left.gaps.length === 0
                ? null
                : gapRows(view, left.gaps.slice(0, GAPS), names?.is === "read" ? names.value : []),
              left.more || left.gaps.length > GAPS ? layout("small", said("screen.project.left-more")) : null,
              left.withheld ? layout("small", said("screen.projects.some-withheld")) : null,
            ),
      finishing(view, life),
      isOwner(view)
        ? together(
            before.note,
            layout(
              "acts",
              act(OPS.reopenProject, {
                tone: "primary",
                args: ({ reason }) => ({ project, reason }),
                ...before.after,
              }),
            ),
          )
        : layout("small", said("screen.project.owners-reopen")),
    ),
  );
}

export const ending = (view: ProjectView): View | null => {
  const { work } = view.readings;
  if (work.is !== "read") return null;
  const { life } = work.value.stage;
  return life.is === "closed" ? closed(view, life) : isOwner(view) ? closing(view) : null;
};

// ---- its history ----

type Entry = {
  readonly key: string;
  readonly at: string;
  readonly by: string | null;
  readonly words: View;
  readonly says: View | null;
};
type Authored = Extract<ProjectView["readings"]["history"], { is: "read" }>["value"][number];
type Life = Answer<"projectLife">["history"]["items"][number];

function authored(view: ProjectView, one: Authored, at: number): Entry | null {
  // How it was listed and hidden stands with who can find it.
  if (one.kind === "sight_set") return null;
  const what = said(codeWord("authority", one.kind));
  const says = remarkShown(view, one.kind === "participant_removed" ? one.comment : one.reason, one.words);
  const [key, by] = [`authority-${at}`, "by" in one ? one.by : null];
  if (!("member" in one)) return { key, at: one.at, by, words: what, says };
  // Of an owner who left, only they decided it. One who was removed may have voted for it, and is named with the others.
  // canon:nf5aww — Ownership changes are recorded with the deciders and a reason
  const deciders = "deciders" in one && one.kind !== "owner_left" ? one.deciders : [];
  return {
    key,
    at: one.at,
    by,
    words: line(what, called(one.member)),
    says: together(
      deciders.length === 0
        ? null
        : layout("small", said("screen.project.decided-by"), space, joined(deciders.map((each) => called(each)))),
      says,
    ),
  };
}

const lived = (one: Life, at: number): Entry => ({
  key: `life-${at}`,
  at: one.at,
  by: one.by,
  words:
    one.is === "closed"
      ? line(said(codeWord("projects", "closed")), said(codeWord("projects", one.as)))
      : said(codeWord("projects", "reopened")),
  says: one.why === null ? null : wordsOf(one.why),
});

function marked(view: ProjectView): readonly Entry[] {
  const { marks } = view.readings;
  if (marks.is !== "read") return [];
  return marks.value.history.flatMap((one, at): readonly Entry[] =>
    one.kind === "stake"
      ? []
      : one.kind === "counsel_matter"
        ? [
            {
              ...{ key: `mark-${at}`, at: one.at, by: one.by },
              words: said(one.counselMatter ? "screen.project.counsel-marked" : "screen.project.counsel-lifted"),
              says: remarkShown(view, one.reason, one.words),
            },
          ]
        : [
            {
              ...{ key: `mark-${at}`, at: one.at, by: one.by },
              words: said(codeWord("authority", one.kind)),
              says:
                one.kinds.length === 0
                  ? said("screen.project.kinds-none")
                  : line(...one.kinds.map((kind) => said(codeWord("authority", kind)))),
            },
          ],
  );
}

/** What was done with the project since it began, the newest first: who came to own it or was removed, each closing and
 *  opening, what it declared of itself. A closing that authority tells of too stands once, with the words kept here. */
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
// canon:r8gy5z — Only an owner removes a participant
export function history(view: ProjectView): View | null {
  if (!isIn(view)) return null;
  const { history: read, life, marks } = view.readings;
  const own = life.is === "read" ? life.value.history.items : [];
  const isTold = (one: Authored): boolean =>
    (one.kind === "abandoned" || one.kind === "reopened") && own.some(({ by, at }) => by === one.by && at === one.at);
  return fold(
    "history",
    "screen.project.history",
    state(read, (all) => {
      const entries = [
        ...all.flatMap((one, at) => (isTold(one) ? [] : [authored(view, one, at)])),
        ...own.map(lived),
        ...marked(view),
      ]
        .filter((one) => one !== null)
        .sort((one, other) => (one.at < other.at ? 1 : one.at > other.at ? -1 : 0));
      return together(
        entries.length === 0
          ? layout("note", said("screen.project.history-none"))
          : layout(
              "sheet",
              ...entries.map(({ key, at, by, words, says }) =>
                row({ key, words, beneath: byAndWhen({ by, at }), says }),
              ),
            ),
        life.is === "refused" || life.is === "unreached"
          ? layout("small", undetermined(said("screen.project.history-unread")))
          : null,
        marks.is === "refused" || marks.is === "unreached"
          ? layout("small", undetermined(said("screen.project.history-marks-unread")))
          : null,
        life.is === "waiting" || marks.is === "waiting" ? layout("small", loading) : null,
        life.is === "read" && life.value.history.next !== null
          ? layout("small", said("screen.project.history-part"))
          : null,
      );
    }),
  );
}
