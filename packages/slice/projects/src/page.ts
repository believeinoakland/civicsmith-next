// The project's page: what each of its parts says, read together for one reader.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { journalChangedSince } from "@civicsmith/slice-project-journal";
import { projectBar, stancesChangedSince, stancesNow } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { begunFrom } from "./begin.ts";
import { allActs, heldAt, lastOn } from "./documents.ts";
import { type Eyes, eyesOf } from "./eyes.ts";
import { isFlagged } from "./flags.ts";
import { lifeNow, lifeShown } from "./life.ts";
import { conditionHeld, conditionShown, objectiveHeld, objectiveShown } from "./objective.ts";
import { conditionRead } from "./progress.ts";
import { stageRead } from "./stage.ts";
import type { State } from "./state.ts";
import { accept, must } from "./values.ts";
import { watchedShown } from "./watching.ts";
import { workNow } from "./work.ts";

/** Whether anything was done in the project since it was closed. The closing's own ending of the watches is no change. */
function changedSinceClosed(eyes: Eyes): boolean {
  const { state, project } = eyes;
  const { stancesJoining, journalJoining } = state.given;
  const shown = lifeShown(eyes.anew());
  if (shown.is === "open") return false;
  const since: Instant = shown.at;
  const closing = lifeNow(state, project)?.closing?.n ?? Number.POSITIVE_INFINITY;
  const isChanged = allActs(state, project).some((one) => {
    // Nor is a look at a flag, which changes nothing and which not everybody may be told of.
    if (one.did === "closed" || one.did === "reopened" || one.did === "flag_looked_at") return false;
    if (one.n < closing && compareInstants(one.at, since) <= 0) return false;
    return one.did !== "watched" || heldAt<"watched">(state, project, one).body.why !== null;
  });
  return (
    isChanged ||
    stancesChangedSince(stancesJoining, project, since) ||
    journalChangedSince(journalJoining, project, since)
  );
}

/** How many of the project's questions stand where, of those the reader may see. */
// canon:m3nb22 — A count is a disclosure
function questionsShown(eyes: Eyes): C.ProjectShown["questions"] {
  const counted = { open: 0, concluded: 0, deferred: 0, dismissed: 0, left: 0 };
  for (const { question, state: stands } of stancesNow(eyes.state.given.stances, eyes.project, null))
    if (eyes.shows([question])) counted[stands] += 1;
  return counted;
}

// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
export async function readProjectRun(state: State, ctx: CallContext, asked: { readonly project: string }) {
  const entry = eyesOf(state, ctx, asked.project);
  if (!entry.ok) return entry;
  // What a part leaves out it says itself, so only the objective, the condition and the questions speak for the page.
  const eyes = entry.value;
  const { project } = eyes;
  const { bar, last } = must(
    await state.ask(ctx, projectBar, { project, after: null, limit: 1 }),
    "the bar of a project that the call may read",
  );
  const progress = await conditionRead(eyes.anew());
  const work = await workNow(eyes);
  const watched = await watchedShown(eyes.anew());
  const lastAct = (on: "objective" | "condition") => lastOn(state, project, on)?.act ?? null;
  const [objective, condition] = [objectiveHeld(state, project), conditionHeld(state, project)];
  const shown = {
    objective: objective === null ? null : objectiveShown(eyes, objective),
    condition: condition === null ? null : conditionShown(eyes, condition),
    questions: questionsShown(eyes),
  };
  return accept({
    ...shown,
    progress: progress.progress,
    bar,
    last: { objective: lastAct("objective"), condition: lastAct("condition"), bar: last },
    stage: stageRead(eyes.anew()),
    changedSinceClosed: changedSinceClosed(eyes),
    work,
    watched,
    flagged: isFlagged(eyes.anew()),
    begunFrom: begunFrom(eyes),
    withheld: eyes.left.withheld || eyes.left.sourceWithheld,
  });
}
