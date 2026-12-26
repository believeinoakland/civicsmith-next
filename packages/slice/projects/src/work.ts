// What goes on in a project, as a reader may see it: its steps, what is awaited, what fetches for it, and since when
// the work has been quiet.
//
// Which steps are a project's: those of the questions it draws on, and those taken in it. Of the second a list of
// `slice/steps` leaves out, for a hidden project, whatever is on a question, so they are kept here by their ids alone,
// from its feed (`TAKEN`), and what was done since `project-moves` last read the feed is read with them. Each is then
// asked of its owner in the reader's own call: nothing is told from what is kept.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { waitsOf } from "@civicsmith/slice-inquiry";
import { stancesNow } from "@civicsmith/slice-project-stances";
import { type ActKind, actRunning, actsInOrder } from "@civicsmith/slice-standing-acts";
import {
  readStep,
  type StepChanged,
  type StepListed,
  type StepPosition,
  type StepState,
  type StepsOf,
  type StepsPage,
  stepOf,
  stepsChangedAfter,
  steps as stepsRead,
  workLeft,
} from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { keptAt, positionOf } from "./kept.ts";
import { runIn, type State } from "./state.ts";
import { TAKEN } from "./tables.ts";

/** The questions a project draws on and has not left, whoever may see them. */
export const drawnOn = (state: State, project: Id<string>): readonly Id<string>[] =>
  stancesNow(state.given.stances, project, null)
    .filter((stance) => stance.state !== "left")
    .map(({ question }) => question);

// ---- the steps taken in a project ----

/** What was done on steps since a position, to the end. */
export function stepsSince(state: State, after: StepPosition | null) {
  const changes: StepChanged[] = [];
  let next = after;
  for (;;) {
    const page = stepsChangedAfter(state.given.steps, next, 500);
    if (page.changes.length === 0) return { changes, next };
    changes.push(...page.changes);
    next = page.next;
  }
}
/** Keeps which steps were taken in the project, and forgets those deleted. */
export function noteTaken(tx: Transaction, project: Id<string>, changes: readonly StepChanged[]): void {
  for (const { step, did, project: takenIn } of changes) {
    if (takenIn !== project) continue;
    if (did === "deleted") runIn(tx, sql`DELETE FROM ${TAKEN} WHERE project = ${project} AND step = ${step}`);
    else runIn(tx, sql`INSERT OR IGNORE INTO ${TAKEN} (project, step) VALUES (${project}, ${step})`);
  }
}
/** Every step ever taken in the project and not deleted, whoever may see it. */
function takenIn(state: State, project: Id<string>): readonly Id<string>[] {
  const rows = state.rows(project, sql`SELECT step FROM ${TAKEN} WHERE project = ${project} ORDER BY step`);
  const taken = new Set(rows.map(({ step }) => String(step) as Id<string>));
  const { changes } = stepsSince(state, positionOf<StepPosition>(keptAt(state, project, "steps")));
  for (const { step, did, project: of } of changes) {
    if (of !== project) continue;
    if (did === "deleted") taken.delete(step);
    else taken.add(step);
  }
  return [...taken];
}

const OPEN: ReadonlySet<StepState> = new Set(["planned", "under_way"]);
type Listed = { readonly ok: true; readonly value: StepsPage<StepListed> } | { readonly ok: false };
/** The steps of the project's work, or of one question of it, that the reader may see, each once. Where one taken in the
 *  project is withheld from them, the answer says so (`Eyes.left`). */
export async function stepsSeen(eyes: Eyes, question: Id<string> | null): Promise<readonly StepListed[]> {
  const { state, ctx, project } = eyes;
  const seen = new Map<Id<string>, StepListed>();
  const questions = question === null ? drawnOn(state, project).filter((one) => eyes.shows([one])) : [question];
  for (const one of questions) {
    const which: StepsOf = { of: "question", question: one };
    let after: string | null = null;
    do {
      const page: Listed = await state.ask(ctx, stepsRead, { which, states: null, after, limit: 200 });
      // The question was removed since.
      if (!page.ok) break;
      for (const step of page.value.items) seen.set(step.step, step);
      after = page.value.next;
    } while (after !== null);
  }
  if (question !== null) return [...seen.values()];
  for (const step of takenIn(state, project)) {
    if (seen.has(step)) continue;
    if (!stepOf(state.given.steps, ctx, step).ok) {
      // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
      eyes.left.withheld = true;
      continue;
    }
    const shown = await state.ask(ctx, readStep, { step });
    if (shown.ok) seen.set(step, shown.value);
  }
  return [...seen.values()];
}
// ---- what goes on ----

const KINDS: readonly ActKind[] = ["watch", "request", "sweep"];
/** Whether a standing act of the project's fetches now, of those the reader may see; `null` where that can't be read. */
function fetchesFor({ state, ctx, project }: Eyes): boolean | null {
  const { acts } = state.given;
  const asked = { kinds: KINDS, project, among: null, order: "turn", after: null, limit: 1 } as const;
  const page = actsInOrder(acts, ctx, asked, (act) => (actRunning(acts, act).runs ? true : null));
  return page.ok ? page.value.items.length > 0 : null;
}
const latest = (instants: readonly (Instant | null)[]): Instant | null =>
  instants.reduce((a, b) => (a === null || (b !== null && compareInstants(b, a) > 0) ? b : a), null);

/** What goes on in the project, as this reader may see it. */
// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
export async function workNow(reader: Eyes): Promise<C.WorkGoesOn> {
  // What was left out of another answer is no part of this one.
  const eyes = reader.anew();
  const { state, ctx, project } = eyes;
  const steps = await stepsSeen(eyes, null);
  const waits = drawnOn(state, project)
    .filter((question) => eyes.shows([question]))
    .flatMap((question) => {
      const held = waitsOf(state.given.inquiries, ctx, question);
      return held.ok ? held.value : [];
    });
  const isOpen = steps.some((step) => OPEN.has(step.state));
  const isAwaited =
    steps.some((step) => OPEN.has(step.state) && step.waiting) || waits.some(({ ended }) => ended === null);
  const withheld = eyes.left.withheld || eyes.left.sourceWithheld;
  const isQuiet = steps.length > 0 && !isOpen && !isAwaited && !withheld;
  return {
    open: isOpen,
    awaited: isAwaited,
    fetches: fetchesFor(eyes),
    quietSince: isQuiet ? latest([...steps, ...waits].map(({ ended }) => ended)) : null,
    withheld,
  };
}

/** Whether nothing is left to do in the project, with sight of everything: what `project-moves` asks to know when a
 *  spell may have begun, and tells to nobody. */
export async function isQuietAll(state: State, project: Id<string>): Promise<boolean> {
  const { steps, inquiries } = state.given;
  const whole = state.whole();
  const drawn = drawnOn(state, project);
  const isAwaited = drawn.some((question) => {
    const held = waitsOf(inquiries, whole, question);
    return held.ok && held.value.some(({ ended }) => ended === null);
  });
  if (isAwaited || (await workLeft(steps, whole, project, drawn)).open) return false;
  return takenIn(state, project).every((step) => {
    const held = stepOf(steps, whole, step);
    return !held.ok || !OPEN.has(held.value.state);
  });
}
