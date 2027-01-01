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
import { AT, line, questionsIn, wentFrom, wordsOf } from "./parts.ts";
import { whoseMove } from "./project-actions.ts";
import { caseAt, isWithdrawn } from "./project-cases.ts";
import { isClosedTo, isIn, projectOf } from "./project-seen.ts";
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
  const { milestones, evidence } = readings;
  const isPart = [milestones, evidence].some(
    (read) => read.is === "read" && (read.value.next !== null || read.value.withheld || read.value.sourceWithheld),
  );
  const isUntold =
    isPart || days.some(({ stands }) => stands === "undetermined") || again.some(({ lookAgain }) => lookAgain === null);
  const strip = cannotWait(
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
  return together(
    strip,
    [milestones, evidence].some(isUnread)
      ? layout("small", said("screen.project-dashboard.pressing-unread"))
      : isUntold
        ? layout("small", said("screen.project-dashboard.pressing-part"))
        : null,
  );
}

// ---- at a glance ----

/** At most four numbers, none of them at zero, with what they leave out said beneath: what is withheld from the reader,
 *  what couldn't be read, and what there is more of than one reading gives, which is no number to show. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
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
  const documents = (chosen?.items ?? []).filter(
    ({ selected, gone }) => !gone && "record" in selected && isDocument(selected.record),
  );
  const joined = (members ?? []).filter(({ joined }) => joined).map(({ member }) => String(member));
  const published = (all?.items ?? []).filter(({ editions }) => editions > 0).length;
  const withdrawn = (all?.items ?? []).filter(isWithdrawn).length;
  const readings = [
    { label: "screen.project-dashboard.documents" as const, value: chosen?.next === null ? documents.length : 0 },
    {
      label: "screen.project.questions" as const,
      value: counts === undefined ? 0 : questionsIn(counts),
      ...(counts !== undefined &&
        counts.concluded > 0 && {
          change: said({ key: "screen.project-dashboard.concluded", values: { count: counts.concluded } }),
        }),
    },
    {
      label: "screen.project.cases" as const,
      value: all?.next === null ? all.items.length : 0,
      ...(published > 0 && {
        // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
        change:
          withdrawn === 0
            ? said({ key: "screen.project-dashboard.published", values: { count: published } })
            : said({
                key: "screen.project-dashboard.published-withdrawn",
                values: { count: published, withdrawn },
              }),
      }),
    },
    { label: "screen.project.members" as const, value: joined.length, change: handles(joined) },
  ];
  const isLeftOut =
    chosen?.withheld === true ||
    chosen?.sourceWithheld === true ||
    valueOf(work)?.withheld === true ||
    all?.withheld === true ||
    all?.sourceWithheld === true;
  const notes = [
    [selection, work, cases, who].some(isUnread) ? said("screen.project-dashboard.glance-unread") : null,
    isLeftOut ? said("screen.projects.some-withheld") : null,
    (chosen !== null && chosen.next !== null) || (all !== undefined && all.next !== null)
      ? said("screen.project-dashboard.glance-more")
      : null,
    valueOf(cases)?.draftsUnread === true ? said("screen.project.drafts-unread") : null,
  ].filter((note) => note !== null);
  return readings.every(({ value }) => value === 0) && notes.length === 0
    ? null
    : section(
        "screen.project-dashboard.glance",
        together(strip(readings), ...notes.map((note) => layout("small", note))),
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
/** A day, a month or a year by itself, which is all that the line has room for; and a time of a day. */
const PLAIN = /^\d{4}(-\d{2}){0,2}$/;
const TIMED = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$/;
/** The day of a happening, or the month or the year where no more is known; `null` for one over a span of days, or on a
 *  day nobody knows. A time is of the day in the zone it is read in; one the record itself kept, in UTC, of the day in
 *  the team's zone, or in UTC while the team has stated none, as the shell shows an instant. */
function dayOf({ value, zone }: NonNullable<Told["when"]>, teams: string | null): string | null {
  if (PLAIN.test(value)) return value;
  if (!TIMED.test(value)) return null;
  if (zone !== "UTC" || teams === null) return value.slice(0, 10);
  const at = new Date(/(Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}Z`);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: teams,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}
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
  const zone = valueOf(view.readings.zone)?.zone ?? null;
  const items = (lane: "whatTheyDid" | "whatWeDid", did: BriefEvent["did"]): readonly BriefEvent[] =>
    (lanes?.[lane] ?? []).flatMap((item) => {
      const day = item.when === null ? null : dayOf(item.when, zone);
      return day !== null && !isOurs(item) ? [{ day, did, words: happened(item) }] : [];
    });
  const events = [
    ...items("whatTheyDid", "they"),
    ...items("whatWeDid", "we"),
    ...milestones
      .filter(({ stands }) => stands === "met")
      .map(({ day, name }): BriefEvent => ({ day, did: "we", words: wordsOf(name) })),
  ].sort((one, other) => one.day.localeCompare(other.day));
  const isPart = isUnread(view.readings.story) || isUnread(told?.each[0]) || (lanes?.refused.length ?? 0) > 0;
  const went = wentFrom(view, lanes?.removed ?? []);
  return events.length === 0 && !isPart && went === null
    ? null
    : section(
        "screen.project-dashboard.story",
        together(
          went,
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
function top(view: DashboardView): View {
  const {
    address,
    readings: { standing, work },
  } = view;
  const name = standing.is === "read" ? called(standing.value.name) : null;
  const objective = valueOf(work)?.objective ?? null;
  return together(
    heading(
      "screen.project-dashboard.purpose",
      name === null ? "screen.project-dashboard.title" : { thing: name, card: [name, said("screen.projects.card")] },
      line(
        objective === null ? null : wordsOf(objective.statement),
        link(screenAddress(AT.project, { subject: projectOf(address) }), said("screen.project-dashboard.to-project")),
        isIn(view) ? link(caseAt(projectOf(address)), said("screen.project.case-prepare")) : null,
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
    return together(
      pressing(view),
      top(view),
      next(view),
      whoseMove(view),
      glance(view),
      stage(view),
      story(view),
      working(view),
    );
  },
};
