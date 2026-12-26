// Whether anything a case is given may have changed since a position: by what happened here and beneath since, though it
// was undone, and by how everything stands now, though nobody noted it yet. A position holds how far each feed was read,
// a mark of how things stood, and the determinations a case was given, since one that another took the place of is still
// what a case prepared before says.
//
// | It is told of | By |
// |---|---|
// | a determination on the case's findings, or one that an outcome names | how it stands and, while live, the mark of how it reads, with what is said of another team's work it rests on; `determinationsChangedAfter` |
// | a cure carried | whether it stands, and the mark of both its determinations; `determinationsChangedAfter`, of its breach |
// | a harm carried | its latest statement, whether it stands, and the mark of its determination |
// | a success carried | what took its place; what the questions that show it come to, and whether that is more than the team's own acts; `questionsChangedAfter` and `projectChangedAfter`, of each question under it |
// | an outcome carried, withdrawn, stated or expunged | the feed here |
// | anything that rests on a held finding | nothing, until its case is known to be published |
//
// It asks how a determination or an outcome stands of `determinationsOnFindings` and `outcomeStands` alone: anything
// else might ask how a prepared case stands, which asks this in turn, without end.
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { SlotMoved } from "@civicsmith/slice-case-checks";
import {
  type DeterminationsChanged,
  type DeterminationsPosition,
  determinationsChangedAfter,
  determinationsOnFindings,
  outcomeStands,
} from "@civicsmith/slice-determinations";
import { type QuestionId, type QuestionPosition, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { type ProjectPosition, projectChangedAfter } from "@civicsmith/slice-project-stances";
import { type Carried, carriedHeld, evidenceOf, waitingFor } from "./outcomes.ts";
import { restsNow, showsOtherwise } from "./own-acts.ts";
import type { Happened, State } from "./state.ts";
import { replacedBy } from "./successes.ts";
import { FEED } from "./tables.ts";
import { writtenIn } from "./words.ts";

/** The case asked about, as the slot names it. */
export type MovedOf = { readonly case: Id<"CASE"> | null; readonly findings: readonly QuestionId[] };

/** How far each feed was read, `null` for not at all, and the mark. */
type Position = {
  readonly here: number | null;
  readonly determinations: number | null;
  readonly questions: number | null;
  readonly project: number | null;
  readonly stood: string;
  /** Each determination it was given, at any time. */
  readonly given: readonly string[];
};
/** Everything a case was given before any position: nothing. */
const markOf = (stands: readonly unknown[]): string => sha256(JSON.stringify(stands));
const START: Position = {
  ...{ here: null, determinations: null, questions: null, project: null },
  ...{ stood: markOf([]), given: [] },
};
const written = ({ here, determinations, questions, project, stood, given }: Position): string =>
  JSON.stringify([here, determinations, questions, project, stood, given]);
function positionIn(text: string): Position | null {
  try {
    const [here, determinations, questions, project, stood, given, ...more] = JSON.parse(text) as unknown[];
    const places = [here, determinations, questions, project];
    const isPlace = (one: unknown) => one === null || Number.isSafeInteger(one);
    const isGiven = Array.isArray(given) && given.every((one) => typeof one === "string");
    if (more.length > 0 || typeof stood !== "string" || !isGiven || !places.every(isPlace)) return null;
    return { here, determinations, questions, project, stood, given } as Position;
  } catch {
    return null;
  }
}

/** Everything a feed gives after a position, and the position to read on from. */
function readOn<T, P extends number>(
  from: number | null,
  read: (after: P | null) => { readonly found: readonly T[]; readonly next: P | null },
): { readonly found: readonly T[]; readonly next: number | null } {
  const found: T[] = [];
  for (let after = from; ; ) {
    const page = read(after as P | null);
    found.push(...page.found);
    if (page.found.length === 0 || page.next === null || page.next === after) return { found, next: after };
    after = page.next;
  }
}
const PAGE = 500;
/** That the words an outcome was carried in were removed for good. */
const EXPUNGED: Happened = "carried_expunged";

/** Whether what an outcome is of rests on a held finding. */
const isOnHeld = (state: State, { of }: Carried): boolean =>
  of.kind !== "success" && outcomeStands(state.given.determinations, of.id as Id<"HARM">)?.stands === null;

/** What of a determination changes what a case says of it. That it was made, that another took its place and what was
 *  said of its harm is in how things stand. */
const TELLS: ReadonlySet<DeterminationsChanged["did"]> = new Set<DeterminationsChanged["did"]>([
  "unsettled",
  "settled",
  "republished",
  "expunged",
]);
/** What moved on a question that bears on what its answer rests on. */
const UNDER: ReadonlySet<string> = new Set(["state", "conclusion", "version", "flagged", "version_expunged"]);
const ANSWERS: ReadonlySet<string> = new Set(["stood_on", "concluded", "looked_again", "withdrawn", "expunged"]);

/** How everything a case is given stands now, and what to look for in the feeds; `null` where something can't be told
 *  now, which is no move. */
function standsNow(state: State, project: Id<string>, of: MovedOf) {
  const { determinations } = state.given;
  const told = new Set<string>();
  const breaches = new Set<string>();
  const questions = new Set<string>();
  const stands: unknown[] = [];
  for (const { determination, standing, mark } of determinationsOnFindings(determinations, project, of.findings)) {
    if (standing === null) continue;
    told.add(determination);
    // Of one that isn't live a case is given its id and no more, so what else it reads counts for nothing.
    stands.push([determination, standing.is, standing.is === "live" ? mark : null]);
  }
  for (const one of of.case === null ? [] : waitingFor(state, project, of.case)) {
    const { carried } = one;
    const { kind, id, statement } = one.of;
    const gone = writtenIn(state, carried)("says")?.gone ?? null;
    if (kind === "success") {
      const evidence = evidenceOf(state, id);
      const rests = restsNow(state, project, evidence);
      const answers = [...rests.rests].map(([question, { answer }]) => [question, answer?.mark ?? null]);
      for (const question of rests.rests.keys()) questions.add(question);
      const later = replacedBy(state, id);
      const { shows } = showsOtherwise(state, rests, evidence);
      // One that is over by its own record is so whatever its evidence comes to.
      if (shows === "untold" && later === null && gone !== "expunged") return null;
      stands.push([carried, gone, later, shows, answers]);
      continue;
    }
    const now = outcomeStands(determinations, id as Id<"HARM">);
    if (now?.stands === null) continue;
    for (const determination of now?.of ?? []) told.add(determination);
    if (kind === "cure") for (const determination of now?.of ?? []) breaches.add(determination);
    stands.push([carried, gone, now?.of ?? null, now?.stands ?? null, now?.mark ?? null, now?.statement === statement]);
  }
  return { stood: markOf(stands), told, breaches, questions };
}

// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export function movedSince(state: State, project: Id<string>, of: MovedOf, after: string | null): SlotMoved {
  const { determinations, inquiries, stances } = state.given;
  const from = after === null ? START : positionIn(after);
  if (from === null) return null;
  const now = standsNow(state, project, of);
  if (now === null) return null;
  const { stood, told, breaches, questions } = now;
  const here = readOn(from.here, (last) => {
    const rows = state.rows(
      sql`SELECT position, did, what, case_id FROM ${FEED} WHERE project = ${project} AND position > ${last ?? 0} ORDER BY position LIMIT ${PAGE}`,
    );
    return { found: rows, next: rows.length === 0 ? last : Number(rows.at(-1)?.position) };
  });
  const judged = readOn(from.determinations, (last: DeterminationsPosition | null) => {
    const { changes, next } = determinationsChangedAfter(determinations, last, PAGE);
    return { found: changes, next };
  });
  const asked = readOn(from.questions, (last: QuestionPosition | null) => {
    const { changes, next } = questionsChangedAfter(inquiries, last, PAGE);
    return { found: changes, next };
  });
  const answered = readOn(from.project, (last: ProjectPosition | null) => {
    const { changes, next } = projectChangedAfter(stances, project, last, PAGE);
    return { found: changes, next };
  });
  const isTold = (carried: string): boolean => {
    const one = carriedHeld(state, carried);
    return one !== null && !isOnHeld(state, one);
  };
  const carried = here.found.filter(
    ({ what, case_id }) => of.case !== null && case_id === of.case && isTold(String(what)),
  );
  const given = new Set([...from.given, ...told]);
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  const expunged =
    carried.some(({ did }) => did === EXPUNGED) ||
    judged.found.some(({ determination, did }) => did === "expunged" && given.has(determination));
  const moved =
    stood !== from.stood ||
    expunged ||
    carried.length > 0 ||
    judged.found.some(
      ({ determination, did }) =>
        (TELLS.has(did) && told.has(determination)) || (did === "cure_moved" && breaches.has(determination)),
    ) ||
    asked.found.some(({ question, what }) => UNDER.has(what) && questions.has(question)) ||
    answered.found.some(({ question, did }) => question !== null && ANSWERS.has(did) && questions.has(question));
  const next = {
    here: here.next,
    determinations: judged.next,
    questions: asked.next,
    project: answered.next,
    stood,
    given: [...given],
  };
  return { moved, expunged, next: written(next) };
}
