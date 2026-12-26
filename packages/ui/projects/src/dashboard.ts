// A project's dashboard: what can't wait, then what comes next for this member, then everything else about the project at
// a glance, its story in brief and who works on it.

import { findWord } from "@civicsmith/edge-words";
import {
  type BriefEvent,
  called,
  cannotWait,
  heading,
  layout,
  link,
  people,
  refusal,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  storyInBrief,
  strip,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { asks, type DashboardView, isUnread, type Memory, NOTHING, type Reads, valueOf } from "./dashboard-seen.ts";
import { handles, next } from "./dashboard-steps.ts";
import type { Answer } from "./ops.ts";
import { AT, line, wordsOf } from "./parts.ts";
import { isClosedTo, projectOf } from "./project-seen.ts";
import { stageBars } from "./stage.ts";

// ---- what can't wait ----

/** What presses on the project: its own dates that passed or are near, and what is stuck or has to be looked at again.
 *  Each is what its owner's read says of it, counted; on `null` a read hasn't answered, and nothing is said of it. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
function pressing(view: DashboardView): View {
  const { readings, address } = view;
  const to = screenAddress(AT.project, { subject: projectOf(address) });
  const days = valueOf(readings.milestones)?.items ?? [];
  const again = valueOf(readings.evidence)?.items ?? [];
  return cannotWait(
    [
      {
        count: days.filter(({ looks }) => looks === "overdue").length,
        words: said("screen.project-dashboard.days-passed"),
        to,
      },
      {
        count: days.filter(({ looks }) => looks === "nearing").length,
        words: said("screen.project-dashboard.days-near"),
        to,
      },
      {
        count: days.filter(({ stands }) => stands === "stuck").length,
        words: said("screen.project-dashboard.stuck"),
        to,
      },
      {
        count: again.filter(({ lookAgain }) => lookAgain === true).length,
        words: said("screen.project-dashboard.look-again"),
        to,
      },
    ],
    to,
  );
}

// ---- at a glance ----

/** At most four numbers, none of them at zero. One of which only a part was read is no number to show, and is left to
 *  the project's page. */
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
// canon:rv0aqz — What reads at a glance on a dashboard
function glance(view: DashboardView): View | null {
  const { selection, work, cases, who } = view.readings;
  const [chosen, counts, all, members] = [
    valueOf(selection),
    valueOf(work)?.questions,
    valueOf(cases)?.cases,
    valueOf(who),
  ];
  const documents = (chosen?.items ?? []).filter(({ selected }) => "record" in selected && isDocument(selected.record));
  const joined = (members ?? []).filter(({ joined }) => joined).map(({ member }) => String(member));
  const published = (all?.items ?? []).filter(({ editions }) => editions > 0).length;
  const readings = [
    { label: "screen.project-dashboard.documents" as const, value: chosen?.next === null ? documents.length : 0 },
    {
      label: "screen.project.questions" as const,
      value: counts === undefined ? 0 : counts.open + counts.concluded,
      ...(counts !== undefined &&
        counts.concluded > 0 && {
          change: said({ key: "screen.project-dashboard.concluded", values: { count: counts.concluded } }),
        }),
    },
    {
      label: "screen.project.cases" as const,
      value: all?.next === null ? all.items.length : 0,
      ...(published > 0 && {
        change: said({ key: "screen.project-dashboard.published", values: { count: published } }),
      }),
    },
    { label: "screen.project.members" as const, value: joined.length, change: handles(joined) },
  ];
  const isPart = [selection, work, cases, who].some(isUnread);
  return readings.every(({ value }) => value === 0) && !isPart
    ? null
    : section(
        "screen.project-dashboard.glance",
        together(strip(readings), isPart ? layout("small", said("screen.project-dashboard.glance-unread")) : null),
      );
}
const isDocument = (id: string): boolean => id.startsWith("INFO-");

/** How far the project has come, as its ladder. */
const stage = (view: DashboardView): View | null => {
  const work = valueOf(view.readings.work);
  return work === null ? null : section("screen.project-dashboard.stage", stageBars(work.stage));
};

// ---- the story so far ----

type Told = Answer<"timeline">["whatTheyDid"][number];

/** How many happenings the brief story tells: the newest. */
const TOLD = 6;
/** A day, a month or a year by itself, which is all that the line has room for. */
const PLAIN = /^\d{4}(-\d{2}){0,2}$/;
const SOURCES: Readonly<Record<string, Parameters<typeof said>[0]>> = {
  money: "screen.timeline.from-money",
  steps: "screen.timeline.from-steps",
  published: "screen.timeline.from-published",
  projects: "screen.project-dashboard.from-projects",
};
/** What happened, by its owner's word for it, or by where it is told from. */
const happened = ({ source, kind }: Told): View =>
  said(findWord(`${source}.${kind}`)?.key ?? SOURCES[source] ?? "screen.timeline.from-elsewhere");

/** The newest of what happened to whom the objective is about and of what the team did, the project's milestones that are
 *  met among it, by the days that are settled; and the way to the whole. */
// canon:rv0aqz — What reads at a glance on a dashboard
export function story(view: DashboardView): View | null {
  const told = valueOf(view.readings.story);
  const lanes = told?.each[0] === undefined ? null : valueOf(told.each[0]);
  const about = told?.given.objective?.scope.about ?? [];
  const milestones = valueOf(view.readings.milestones)?.items ?? [];
  const isOurs = ({ id }: Told): boolean => milestones.some(({ milestone }) => String(id).endsWith(milestone));
  const items = (lane: "whatTheyDid" | "whatWeDid", did: BriefEvent["did"]): readonly BriefEvent[] =>
    (lanes?.[lane] ?? []).flatMap((item) => {
      const day = item.when?.value ?? "";
      return PLAIN.test(day) && !isOurs(item) ? [{ day, did, words: happened(item) }] : [];
    });
  const events = [
    ...items("whatTheyDid", "they"),
    ...items("whatWeDid", "we"),
    ...milestones
      .filter(({ stands }) => stands === "met")
      .map(({ day, name }): BriefEvent => ({ day, did: "we", words: wordsOf(name) })),
  ].sort((one, other) => one.day.localeCompare(other.day));
  const isPart = isUnread(view.readings.story) || isUnread(told?.each[0]) || (lanes?.refused.length ?? 0) > 0;
  return events.length === 0 && !isPart
    ? null
    : section(
        "screen.project-dashboard.story",
        together(
          events.length === 0 ? null : storyInBrief(events.slice(-TOLD)),
          events.length === 0 ? null : layout("small", said("screen.project-dashboard.story-says")),
          isPart ? layout("small", said("screen.project-dashboard.story-unread")) : null,
          about.length === 0
            ? null
            : layout(
                "links",
                link(
                  `/app/timeline/${about.map((one) => encodeURIComponent(one)).join(",")}`,
                  said("screen.project-dashboard.open-timeline"),
                ),
              ),
        ),
        { means: "screen.project-dashboard.story-means" },
      );
}

// ---- who works on it ----

const working = (view: DashboardView): View =>
  state(view.readings.who, (all) => {
    const joined = all.filter((one) => one.joined);
    const owners = joined.filter(({ owner }) => owner).map(({ member }) => String(member));
    return joined.length === 0
      ? null
      : section(
          "screen.project-dashboard.who",
          layout(
            "stack",
            people(joined.map(({ member }) => String(member))),
            owners.length === 0
              ? null
              : layout("small", said("screen.projects.owned-by"), called(" "), handles(owners)),
          ),
        );
  });

/** The project by its name, with what it is to establish. */
function top({ address, readings: { standing, work } }: DashboardView): View {
  const name = standing.is === "read" ? called(standing.value.name) : null;
  const objective = valueOf(work)?.objective ?? null;
  return together(
    heading(
      "screen.project-dashboard.purpose",
      name === null ? "screen.project-dashboard.title" : { thing: name, card: [name, said("screen.projects.card")] },
      line(
        objective === null ? null : wordsOf(objective.statement),
        link(screenAddress(AT.project, { subject: projectOf(address) }), said("screen.project-dashboard.to-project")),
      ),
    ),
  );
}

// canon:27nnqt — A project's dashboard
export const dashboard: Screen<Reads, Memory> = {
  id: "project-dashboard",
  at: AT.dashboard,
  frame: "working",
  title: "screen.project-dashboard.title",
  named: ({ readings: { standing } }) => (standing.is === "read" ? called(standing.value.name) : null),
  place: "projects",
  memory: NOTHING,
  asks,
  draw: (view) => {
    const { work } = view.readings;
    if (isClosedTo(work))
      return together(
        top(view),
        work.refusal.code === "project_absent"
          ? layout("note", said("screen.bias.no-project"))
          : refusal({ refusal: work.refusal, op: work.op }),
      );
    return together(pressing(view), top(view), next(view), glance(view), stage(view), story(view), working(view));
  },
};
