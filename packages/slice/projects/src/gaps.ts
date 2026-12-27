// `project-gaps`: works out each project's progress and gaps again when something of them moved, and once a day
// besides, since a stage comes due by the day alone, and some of what a flow reads by is told by no feed
// (`ProjectsConsumer` lists it). It keeps them for the order of work, with the documents that the objective rests
// on, and as dated measurements. It reads with sight of everything, and no answer about progress is taken from what it
// keeps.
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { fromKept, namedByNeed } from "./acts.ts";
import { bundleOf, lastOn } from "./documents.ts";
import { eyesOf } from "./eyes.ts";
import { type FlowNeed, followed } from "./flows.ts";
import { isFlow } from "./instances.ts";
import { type DueProject, forget, inOrderOfWork, keepAt, keptAt, positionOf } from "./kept.ts";
import { isOpen } from "./life.ts";
import { needsHeld } from "./objective.ts";
import { conditionRead } from "./progress.ts";
import { asksConnection, furthestOf, keepLinked, linkedBy, type TeamFeed } from "./reached.ts";
import { chainRead, sourcesNamed } from "./sources.ts";
import { runIn, type State } from "./state.ts";
import { ASKED_OF, GAP_OF, LINKED, MEASURED, READING, RESTS } from "./tables.ts";
import { accept, must } from "./values.ts";

const PROJECTS_AT_ONCE = 5;
const DAY = 24 * 60 * 60_000;

/** The acts that a reading was made of, by which another on either is known. */
const readBy = (state: State, project: Id<string>): string =>
  (["objective", "condition"] as const).map((on) => lastOn(state, project, on)?.act ?? "-").join(" ");
/** Whether a project's gaps are kept: while it is open and has a condition. */
const isRead = (state: State, project: Id<string>): boolean =>
  isOpen(state, project) && needsHeld(state, project).length > 0;

/** The needs of a project's condition that ask an amount of whoever stands in a relation. */
const asksThrough = (state: State, project: Id<string>): readonly FlowNeed[] =>
  needsHeld(state, project).flatMap((need) =>
    isFlow(need) && need.amount !== null && need.through !== null ? [need] : [],
  );
/** Whether it isn't kept yet whom the amounts of a condition are asked of, of a closed project too, since what it
 *  concerns is asked of it all the same. */
const isUnfollowed = (state: State, project: Id<string>): boolean =>
  asksThrough(state, project).length > 0 &&
  state.rows(
    project,
    sql`SELECT act FROM ${ASKED_OF} WHERE project = ${project} AND act = ${conditionAct(state, project)}`,
  ).length === 0;
const conditionAct = (state: State, project: Id<string>): string => lastOn(state, project, "condition")?.act ?? "-";

/** When a project's gaps are to be read next; `null` for never. */
function nextOf(state: State, project: Id<string>, now: Instant): Instant | null {
  const [read] = state.rows(project, sql`SELECT at, read_by, moved FROM ${READING} WHERE project = ${project}`);
  if (!isRead(state, project)) return read === undefined && !isUnfollowed(state, project) ? null : now;
  if (read === undefined) return lastOn(state, project, "condition")?.at ?? now;
  if (Number(read.moved) > 0 || read.read_by !== readBy(state, project)) return now;
  return instantAt(Date.parse(String(read.at)) + DAY, "millisecond");
}
function planned(state: State, now: Instant): readonly DueProject[] {
  return state.given.everyProject().flatMap((project) => {
    const since = nextOf(state, project, now);
    return since === null ? [] : [{ project, since }];
  });
}

/** How often something moved in what was read of a project, since it was read; `null` for one that no reading is kept
 *  of. */
function movedIn(state: State, project: Id<string>): number | null {
  const [read] = state.rows(project, sql`SELECT moved FROM ${READING} WHERE project = ${project}`);
  return read === undefined ? null : Number(read.moved);
}

/** Reads one project, and keeps what was read in one transaction. */
async function readAgain(state: State, project: Id<string>, now: Instant): Promise<void> {
  const whole = state.whole();
  const by = readBy(state, project);
  const moved = movedIn(state, project);
  const looked = keptAt(state, project, "moves_at");
  // What any project's position has passed was there before this reading, which reads all of it as it stands.
  const furthest = furthestOf(state);
  const isKept = isRead(state, project);
  const eyes = must(eyesOf(state, whole, project), "the gate, for the scheduler");
  const needs = isKept ? needsHeld(state, project) : [];
  // Read before the letters are: what comes to be named meanwhile is found by the documents, and what ceases to be is
  // among these.
  const names = new Set(needs.map(namedByNeed));
  const connecting: Awaited<ReturnType<typeof chainRead>>[] = [];
  for (const need of needs) {
    if (need.needs !== "evidence") continue;
    const chain = await chainRead(state, whole, project, need.question);
    for (const beneath of chain?.findings.keys() ?? []) names.add(beneath as Id<string>);
    if (asksConnection(need)) connecting.push(chain);
  }
  const linked = connecting.length === 0 ? null : linkedBy(state, connecting);
  const read = await conditionRead(eyes, "kept");
  const documents = isKept ? await sourcesNamed(state, project, [whole]) : [];
  const condition = conditionAct(state, project);
  const through = asksThrough(state, project);
  const askedOf = new Set<Id<string>>();
  for (const need of through) for (const entity of await followed(state, whole, need)) askedOf.add(entity);
  const bundle = bundleOf(state, project);
  state.transact(whole, project, (tx) => {
    // What came while it was read is read at the next firing. During a first reading `project-moves` has nothing to
    // count on, so that it looked at the project at all counts as one.
    const missed = keptAt(state, project, "moves_at") === looked ? 0 : 1;
    // So does what it met then in a feed that it hasn't read to its end, which it has not counted yet.
    const met = missed === 1 && keptAt(state, project, "awaiting") !== null ? 1 : 0;
    const later = moved === null ? missed : Math.max(met, (movedIn(state, project) ?? 0) - moved);
    forget(tx, project, "awaiting");
    for (const [name, reached] of Object.entries(furthest) as [TeamFeed["name"], number | null][])
      if (reached !== null && reached > (positionOf(keptAt(state, project, name)) ?? 0))
        keepAt(tx, project, name, String(reached));
    for (const table of [READING, GAP_OF, RESTS, ASKED_OF, LINKED])
      runIn(tx, sql`DELETE FROM ${table} WHERE project = ${project}`);
    if (bundle === null) return accept(true);
    if (through.length > 0)
      runIn(
        tx,
        sql`INSERT INTO ${ASKED_OF} (project, act, entities) VALUES (${project}, ${condition}, ${JSON.stringify([...askedOf])})`,
      );
    if (linked !== null) keepLinked(tx, project, linked);
    if (isKept) {
      const [things, gaps] = [new Set(read.gaps.flatMap(({ over }) => over)), read.gaps.length];
      for (const thing of things) runIn(tx, sql`INSERT INTO ${GAP_OF} (project, thing) VALUES (${project}, ${thing})`);
      for (const document of documents)
        runIn(tx, sql`INSERT INTO ${RESTS} (project, document) VALUES (${project}, ${document})`);
      runIn(
        tx,
        sql`INSERT INTO ${READING} (project, bundle, at, read_by, state, open, names, moved) VALUES (${project}, ${bundle}, ${now}, ${by}, ${read.progress.state}, ${gaps}, ${JSON.stringify([...names])}, ${later})`,
      );
    }
    // How a closed project stands is measured no more.
    if (!isOpen(state, project)) return accept(true);
    const [last] = runIn(tx, sql`SELECT n, state FROM ${MEASURED} WHERE project = ${project} ORDER BY n DESC LIMIT 1`);
    const before = last === undefined ? "cannot_be_computed" : String(last.state);
    if (before !== read.progress.state)
      runIn(
        tx,
        sql`INSERT INTO ${MEASURED} (project, n, bundle, at, state, read_from) VALUES (${project}, ${Number(last?.n ?? 0) + 1}, ${bundle}, ${now}, ${read.progress.state}, ${JSON.stringify(fromKept(read.from))})`,
      );
    return accept(true);
  });
}

export function gapsConsumer(state: State): ConsumerSpec {
  const wake = (now: Instant): Instant | null =>
    planned(state, now).reduce<Instant | null>(
      (a, { since }) => (a === null || compareInstants(since, a) < 0 ? since : a),
      null,
    );
  return {
    name: "project-gaps",
    phase: must(parsePhase(8), "a phase"),
    wake,
    due: wake,
    holdsItself: false,
    run: async () => {
      const now = state.instant();
      const due = planned(state, now).filter(({ since }) => compareInstants(since, now) <= 0);
      const batch = inOrderOfWork(state, due, now, DAY, PROJECTS_AT_ONCE);
      for (const project of batch) await readAgain(state, project, now);
      return { endedRows: batch.length > 0 };
    },
  };
}
