// What this package answers packages above and beneath of what was done here: its feed, the expungings under a hold, the
// types of its texts for a search, and the projects' lane of the timeline.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, sql } from "@civicsmith/kernel-store";
import type { TeamText } from "@civicsmith/slice-find";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { stancesNow } from "@civicsmith/slice-project-stances";
import type { TimelineItem } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Did } from "./acts.ts";
import { PROJECT_JOURNAL_TYPES } from "./declare.ts";
import { eyesOf } from "./eyes.ts";
import { Milestones } from "./milestones.ts";
import { State } from "./state.ts";
import { surfaceRead } from "./surface.ts";
import { ACT, UNDER_HOLD } from "./tables.ts";
import { accept, limitOf } from "./values.ts";

/** The most changes one page of a feed holds. */
const FEED_PAGE = 500;

// ---- the feeds ----

const TOLD_AS: Readonly<Record<Did, C.JournalChanged["did"]>> = Object.freeze({
  selected: "selection_changed",
  milestone_set: "milestone_changed",
  taken_off: "milestone_changed",
  reported: "account_kept",
  interviewed: "account_kept",
  shared: "account_kept",
  claimed: "account_kept",
  step_tied: "claim_tied",
  found_tied: "claim_tied",
  withdrawn: "account_withdrawn",
  looked: "flag_looked_at",
  expunged: "expunged",
});
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const journalChangedAfter: typeof C.journalChangedAfter = (journal, project, after, limit) => {
  const rows = State.of(journal).rows(
    project,
    // Whatever was done to a report concerns the question that the report is on.
    sql`SELECT a.n, a.did, a.by_actor, a.at, (SELECT q.question FROM ${ACT} AS q WHERE q.project = ${project} AND q.bundle = a.bundle AND q.kind = 'report') AS question FROM ${ACT} AS a WHERE a.project = ${project} AND a.n > ${after ?? 0} ORDER BY a.n LIMIT ${limitOf(limit, FEED_PAGE)}`,
  );
  const changes = rows.map(
    (row): C.JournalChanged => ({
      position: Number(row.n) as C.JournalPosition,
      did: TOLD_AS[String(row.did) as Did],
      question: row.question === null ? null : (String(row.question) as QuestionId),
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
    }),
  );
  return { changes, next: changes.at(-1)?.position ?? after };
};
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const journalExpungedUnderHold: typeof C.journalExpungedUnderHold = (journal, project, after, limit) => {
  const rows = State.of(journal).rows(
    project,
    sql`SELECT position, ground, by_actor, at, hold FROM ${UNDER_HOLD} WHERE project = ${project} AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_PAGE)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.JournalPosition,
    over: project,
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// ---- for `slice/projects` ----

export const journalEmpty: typeof C.journalEmpty = (joining, project) =>
  State.joining(joining).rows(project, sql`SELECT 1 FROM ${ACT} WHERE project = ${project} LIMIT 1`).length === 0;
export const journalChangedSince: typeof C.journalChangedSince = (joining, project, since) => {
  const [last] = State.joining(joining).rows(
    project,
    // Not everybody may be told that somebody looked at a flag.
    sql`SELECT at FROM ${ACT} WHERE project = ${project} AND did <> 'looked' ORDER BY n DESC LIMIT 1`,
  );
  return last !== undefined && Date.parse(String(last.at)) > Date.parse(since);
};
export const lastReport: typeof C.lastReport = (joining, project, question) => {
  const [last] = State.joining(joining).rows(
    project,
    sql`SELECT at FROM ${ACT} WHERE project = ${project} AND kind = 'report' AND question IS ${question} ORDER BY n DESC LIMIT 1`,
  );
  return last === undefined ? null : (String(last.at) as Instant);
};

// ---- for a search ----

/** Each is given by its words alone: an id that an account names may be of a thing that not every reader sees. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export const PROJECT_JOURNAL_TEAM_TEXTS: typeof C.PROJECT_JOURNAL_TEAM_TEXTS = Object.freeze(
  PROJECT_JOURNAL_TYPES.filter(({ name }) => name !== "project_selection").map(
    ({ name }): TeamText => ({
      type: name,
      fields: [],
      awaitsReview: [],
      read: ({ body }) => {
        const parts = surfaceRead(body).map(({ part, text, machine }) => ({ part, text, machineWritten: machine }));
        return parts.length === 0 ? null : { title: null, parts, about: [], values: {} };
      },
    }),
  ),
);

// ---- the timeline ----

/** The name under which the composition root registers the lane, which each of its items names as its source. */
const LANE = "projects";
type AboutQuestion = (question: Id<string>) => readonly Id<string>[];
/** Of the entities asked for, those that a question is about; none where the call may not see it. */
const aboutOf = (state: State, ctx: CallContext, over: ReadonlySet<string>): AboutQuestion => {
  const known = new Map<Id<string>, readonly Id<string>[]>();
  return (question) => {
    let about = known.get(question);
    if (about === undefined) {
      const read = questionOf(state.given.inquiries, ctx, question);
      about = read.ok
        ? read.value.about.flatMap((one) => ("entity" in one && over.has(one.entity) ? [one.entity] : []))
        : [];
      known.set(question, about);
    }
    return about;
  };
};
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:d36gem — A milestone, like every date of the team's own, is never a finding about government
export const projectsTimeline: typeof C.projectsTimeline = (journal) => {
  const state = State.of(journal);
  return (ctx, { over, from, to }) => {
    const about = aboutOf(state, ctx, new Set<string>(over));
    const zone = state.zone();
    const items: TimelineItem[] = [];
    const add = (id: string, kind: C.ProjectsLaneKind, day: string, concerns: readonly Id<string>[]) => {
      if ((from !== null && day < from) || (to !== null && day > to)) return;
      const when = { value: day, precision: "day", zone } as const;
      const things = [...new Set(concerns)];
      items.push({ id: id as Id<string>, lane: "what_we_did", kind, when, cites: [], concerns: things, source: LANE });
    };
    for (const project of state.given.everyProject()) {
      const opened = eyesOf(state, ctx, project);
      if (!opened.ok) continue;
      const eyes = opened.value;
      for (const { question, everConcluded } of stancesNow(state.given.stances, project, null)) {
        if (everConcluded.length === 0 || !eyes.shows(question)) continue;
        const entities = about(question);
        if (entities.length === 0) continue;
        for (const { act, at, until } of everConcluded) {
          const kind = until === null ? "project_concluded" : "project_conclusion_over";
          add(act, kind, state.dayOf(Date.parse(at)), [...entities, question, project]);
        }
      }
      const milestones = new Milestones(eyes);
      for (const one of milestones.inOrder()) {
        if (one.off) continue;
        // Of a milestone's things only the questions it is shown to wait for say what it is about.
        const { milestone } = milestones.shown(one);
        const questions = milestone.waitsFor.flatMap((item) => ("question" in item ? [item.question] : []));
        const entities = questions.flatMap(about);
        if (entities.length > 0) {
          const those = questions.filter((question) => about(question).length > 0);
          // One brought from another project has its name there too, so the project is part of the id.
          add(`${project} ${milestone.milestone}`, "project_milestone", milestone.day, [
            ...entities,
            ...those,
            project,
          ]);
        }
      }
    }
    return accept(items);
  };
};
