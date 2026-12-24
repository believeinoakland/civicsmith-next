// What this package offers the packages above it: a project's stance, its bar, its thinking as it may be opened, and the
// feeds of what was done.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { compareInstants } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { barShown } from "./bar.ts";
import { remindersLeft as remindersLeftIn } from "./milestones.ts";
import { ownAfter } from "./moves.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import { entryOf, lookAgain, readingOf, stanceShown, standsIn } from "./reading.ts";
import { Reading, readAs } from "./sight.ts";
import { showStake as showStakeIn } from "./stakes.ts";
import { ProjectsState } from "./state.ts";
import { UNDER_HOLD } from "./tables.ts";
import { limitOf } from "./values.ts";

const FEED_MOST = 1000;

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
export const stanceOf: typeof C.stanceOf = async (projects, ctx, project, question) => {
  const state = ProjectsState.of(projects);
  const read = readAs(state, ctx, typeof project === "string" ? project : "");
  if (!read.ok) return read;
  const reading = read.value;
  const asked = typeof question === "string" ? reading.eyes.question(question) : null;
  if (asked === null) return refuse("question_unknown");
  const held = reading.stance(asked.id);
  if (held === null || held.stance.state === "left") return refuse("not_drawn_on");
  const { look } = await lookAgain(reading, held);
  const [stance, found] = [stanceShown(reading, held, look), await readingOf(reading, asked.id)];
  if (stance === null || found === null) return refuse("question_unknown");
  return accept({ stance, reading: found.reading, lookAgain: look });
};

export const stancesTaken: typeof C.stancesTaken = (projects, ctx, project) => {
  const read = readAs(ProjectsState.of(projects), ctx, project);
  return read.ok ? accept(standsIn(read.value)) : read;
};

// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
export const barOf: typeof C.barOf = (projects, ctx, project) => {
  const read = readAs(ProjectsState.of(projects), ctx, project);
  if (!read.ok) return read;
  const { book, work } = read.value.work();
  return accept(barShown(read.value.said(book?.id ?? ""), work.bar));
};

export const showStake: typeof C.showStake = (projects, project) => showStakeIn(ProjectsState.of(projects), project);

export const remindersLeft: typeof C.remindersLeft = (projects, project, member) =>
  remindersLeftIn(ProjectsState.of(projects).shelf(project), member);

/** What a project's thinking holds, oldest first, with what a source or a limit keeps back said in its place. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const thinkingOf: typeof C.thinkingOf = (projects, project, withheld: readonly Sha256Hex[], after, limit) => {
  const state = ProjectsState.of(projects);
  const shelf = state.shelf(project);
  const reading = new Reading(shelf, shelf.whole, null);
  const opened = state.opened?.(project) ?? null;
  // What nobody has judged is taken to tell of a source.
  const tells = (what: string): boolean => opened?.tellsOfSource(what as Id<string>, withheld) ?? true;
  type Dated = { readonly at: Instant; readonly key: string; readonly item: C.ThinkingOpened };
  const all: Dated[] = [];
  for (const held of reading.stances()) {
    const { book, stance } = held;
    const asked = reading.eyes.question(stance.question);
    const isLimited = asked === null || asked.limitedTo !== null;
    const said = reading.said(book.id);
    const judged = (what: readonly string[], item: C.ThinkingOpened | null): C.ThinkingOpened =>
      isLimited || item === null
        ? { withheld: "limited_material" }
        : [stance.question, ...what].some(tells)
          ? { withheld: "source" }
          : item;
    // Where the project stands is said by the acts it comes of, and tells whatever one of them does.
    const { aside, conclusion, stands } = stance;
    const saying = [aside, conclusion, stands?.by].flatMap((act) => (act == null ? [] : [act.act]));
    const [first] = book.acts;
    all.push({
      at: first?.at as Instant,
      key: book.id,
      item: judged([book.id, ...saying], stanceShown(reading, held, null, said)),
    });
    for (const act of book.acts) {
      const entry = entryOf(reading, said, stance.question, act);
      if (entry !== null) all.push({ at: act.at, key: act.act, item: judged([act.act], entry) });
    }
  }
  all.sort((a, b) => compareInstants(a.at, b.at));
  const page = pageOf(["thinking", project], all, ({ key }) => key, after, limit);
  if (!page.ok) throw new TypeError("projects: a position of a project's thinking is not one this read gave");
  return { items: page.value.items.map(({ item }) => item), next: page.value.next };
};

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const projectChangedAfter: typeof C.projectChangedAfter = (projects, project, after, limit) => {
  const { items, next } = ownAfter(ProjectsState.of(projects).shelf(project), after, limitOf(limit, FEED_MOST));
  return {
    changes: items.map(({ position, did, question, by, at }) => ({
      position: position as C.ProjectPosition,
      did,
      question: question as C.ProjectChanged["question"],
      by: by as Actor,
      at,
    })),
    next: next as C.ProjectPosition | null,
  };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const projectsExpungedUnderHold: typeof C.projectsExpungedUnderHold = (projects, project, after, limit) => {
  const rows = ProjectsState.of(projects)
    .shelf(project)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE project = ${project} AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.ProjectPosition,
    ground: String(row.ground) as ReturnType<typeof C.projectsExpungedUnderHold>["expunged"][number]["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
