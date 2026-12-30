// A candidate as `slice/contradiction-acts` judges an act on it, worked out from the rows as the call sees them; and the
// questions it is to hand back.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { LegKey, QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import {
  type Act,
  type ActedOn,
  type Candidate,
  candidateRead,
  candidateSeen,
  isNoConflict,
  isShown,
  isUndoable,
  joinedShown,
  joiningSeen,
  seesWhole,
  standingOf,
} from "./candidate.ts";
import { actsTold } from "./free-words.ts";
import { holdersOfBoth } from "./holders.ts";
import { CONTRADICTION_PAGE_MAX, FEED_MOST } from "./limits.ts";
import { accept } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { newestFirst } from "./reading.ts";
import { asideOn, recommendedOn, respectsOf, shownRecommendation } from "./recommendations.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, runIn } from "./state.ts";
import { HAND_BACK, RECOMMENDATION, RUN, TAKEN } from "./tables.ts";
import { limitOf } from "./values.ts";

/** Whether an item tells the caller of a candidate they see whole: as somebody taking part in a project that draws on
 *  either side; or, where they may learn of none, as anybody who sees both. One still a hidden project's is told in that
 *  project alone. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
function isTold(eyes: Eyes, one: Candidate): boolean {
  if (one.hides) {
    const row = eyes.state.row(sql`SELECT project FROM ${RUN} WHERE thing = ${one.id}`);
    return row?.project != null && eyes.takesPart(String(row.project));
  }
  const drawing = holdersOfBoth(eyes.whole, one.a, one.b).map(({ project }) => project);
  return drawing.some((project) => eyes.takesPart(project)) || !drawing.some((project) => eyes.learnsOf(project));
}

/** Every time a member said how the two sides differ. What a question concluded is undone by that question alone, by
 *  being open again, set aside or divided, or by its next conclusion. */
function differencesOf({ eyes, one, standing: { acts } }: ActedOn): readonly C.DifferenceSaid[] {
  const isUndone = ({ act, question, undone }: Act): boolean =>
    question === null
      ? undone
      : eyes.question(question)?.state !== "concluded" ||
        acts.find((each) => each.question === question && each.said.turnedOut !== undefined)?.act !== act;
  return acts.flatMap((act): readonly C.DifferenceSaid[] => {
    const { respects, recommended = [] } = act.said;
    if (respects === undefined) return [];
    return [
      {
        respects,
        recommended: respectsOf(eyes, recommended),
        shown: isShown(eyes, one, act),
        undone: isUndone(act),
        by: act.by,
        at: act.at,
      },
    ];
  });
}

// canon:m3nb22 — A count is a disclosure
function toActOn(eyes: Eyes, one: Candidate, takenUp: C.TakenUpAs | null = null): C.CandidateToActOn {
  const { state } = eyes;
  const standing = standingOf(eyes, one);
  const { taken, madeDuty, decided, acts } = standing;
  const sideOf = (name: C.SideName): C.SideStanding => ({
    side: one[name],
    held: eyes.isHeld(one[name]),
    words: eyes.words(one[name]).words,
  });
  const joined = joiningSeen(eyes, one);
  const times = state.row(sql`SELECT count(*) AS n FROM ${TAKEN} WHERE candidate = ${one.id}`);
  return {
    candidate: one.id,
    a: sideOf("a"),
    b: sideOf("b"),
    joined: joined === null ? null : joinedShown(joined),
    raised: { machine: one.machine, label: one.label, at: one.at },
    weight: standing.weight,
    state: standing.state,
    takenUp: takenUp ?? (taken === null ? null : { question: taken.question, legs: taken.legs }),
    timesTakenUp: Number(times?.n),
    madeDuty: madeDuty === null ? null : { act: madeDuty.act, did: madeDuty.did, at: madeDuty.at },
    dismissedAs: standing.state === "dismissed" ? (decided?.said.as ?? null) : null,
    undoable: taken === null && acts.some((act) => isUndoable(act) && !act.undone),
    // As the history has it: one act that the call isn't told of would tell of it here.
    touched: actsTold(eyes, one).length > 0,
    differences: differencesOf({ eyes, one, standing }),
    recommended: recommendedOn(eyes, one).map(shownRecommendation),
    setAside: asideOn(eyes, one),
    told: isTold(eyes, one),
  };
}

// canon:gmn2hs — A candidate is shown only to a member who may see both sides
export function candidateToActOn(
  acting: C.CandidatesHold,
  ctx: CallContext,
  of: Parameters<typeof C.candidateToActOn>[2],
): C.CandidateToActOn | null {
  const state = ContradictionState.holding(acting);
  const eyes = new Eyes(state, ctx, "candidate" in of && of.forAnyone === true);
  if ("candidate" in of) {
    const one = candidateSeen(eyes, of.candidate);
    return one === null ? null : toActOn(eyes, one);
  }
  if ("recommendation" in of) {
    const { recommendation } = of;
    const row = state.row(sql`SELECT candidate FROM ${RECOMMENDATION} WHERE proposal = ${recommendation}`);
    const one = row === null ? null : candidateSeen(eyes, row.candidate);
    const isOpen = one !== null && recommendedOn(eyes, one).some(({ proposal }) => proposal === recommendation);
    return one !== null && isOpen ? toActOn(eyes, one) : null;
  }
  const question = eyes.question(of.question);
  const row = question === null ? null : state.row(sql`SELECT * FROM ${TAKEN} WHERE question = ${question.id}`);
  const one = row === null ? null : candidateSeen(eyes, row.candidate);
  if (question === null || row === null || one === null) return null;
  const legs = { a: String(row.leg_a) as LegKey, b: String(row.leg_b) as LegKey };
  return toActOn(eyes, one, { question: question.id, legs });
}

export function candidatesToTell(
  acting: C.CandidatesHold,
  ctx: CallContext,
  after: string | null,
  limit: number,
): ReturnType<typeof C.candidatesToTell> {
  const state = ContradictionState.holding(acting);
  const list = ["to tell", ctx.caller];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const most = limitOf(limit, CONTRADICTION_PAGE_MAX);
  const eyes = new Eyes(state, ctx);
  const items: C.CandidateToActOn[] = [];
  let last = 0;
  for (const row of newestFirst(state, from.value)) {
    const one = candidateRead(state, row);
    if (isNoConflict(one) || !seesWhole(eyes, one)) continue;
    if (items.length === most) return accept({ items, next: positionAt(state, list, last) });
    items.push(toActOn(eyes, one));
    last = one.n;
  }
  return accept({ items, next: null });
}

// ---- questions to be handed back ----

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const questionsToHandBack = (acting: C.CandidatesHold, limit: number): readonly QuestionId[] =>
  ContradictionState.holding(acting)
    .rows(
      sql`SELECT question FROM ${HAND_BACK} WHERE noted = 0 ORDER BY listed, question LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map((row) => String(row.question) as QuestionId);

export function noteHandedBack(acting: C.CandidatesHold, open: Transaction, question: QuestionId): void {
  const state = ContradictionState.holding(acting);
  runIn(state.join(open), sql`UPDATE ${HAND_BACK} SET noted = 1 WHERE question = ${question}`);
}
/** Lists every question a candidate was taken up as, each once ever, since nobody is answered that candidate again. */
export function listToHandBack(tx: Transaction, candidate: string, at: Instant): void {
  runIn(
    tx,
    sql`INSERT OR IGNORE INTO ${HAND_BACK} (question, listed, noted) SELECT question, ${at}, 0 FROM ${TAKEN} WHERE candidate = ${candidate}`,
  );
}
