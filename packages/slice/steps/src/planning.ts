// Planning a step, sharing it among questions, and taking one off again while nobody has worked on it.
import type { PositionCode } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { type QuestionId, questionOf, questionWorkedOn } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ActRefused, act, actRemoving } from "./acting.ts";
import { alikeTo } from "./alike.ts";
import { isDayAhead } from "./days.ts";
import { STEP_ID } from "./ids.ts";
import { ALIKE_MAX, STEP_QUESTIONS_MAX, STEP_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, must, refuse, refuseOf } from "./outcome.ts";
import { listedOf } from "./shown.ts";
import { Eyes, limitedTo } from "./sight.ts";
import { actRefused, positionRefused, runIn, type StepsState } from "./state.ts";
import { type Step, servedBy } from "./step.ts";
import { OUTCOME, REFERENCE, STEP, TAKEN_IN } from "./tables.ts";
import { lineOf } from "./values.ts";
import { asMember, keepAct, newAct, removeStep } from "./write.ts";

type QuestionRefused = C.QuestionsOver | C.SeenApart | "question_unknown" | "question_divided";

/** Judges the questions a step is to serve beside those it serves already, by what the caller sees of both alone. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export function questionsJudged(
  { state, ctx }: Eyes,
  asked: readonly string[],
  served: readonly string[],
): Judged<readonly QuestionId[], QuestionRefused> {
  const questions: QuestionId[] = [];
  for (const id of new Set(asked)) {
    const read = questionOf(state.given.inquiries, ctx, id);
    if (!read.ok) return refuse("question_unknown");
    if (read.value.state === "divided") return refuse("question_divided");
    questions.push(read.value.id);
  }
  const all = new Set<string>([...served, ...questions]);
  if (all.size > STEP_QUESTIONS_MAX) return refuse("questions_over");
  const sightOf = (question: string): string => JSON.stringify([...(limitedTo(state, ctx, question) ?? ["-"])].sort());
  // A step on limited questions, one of which was opened since, is the team's through that one.
  const held = served.map(sightOf);
  const team = JSON.stringify(["-"]);
  const [first = questions[0] === undefined ? team : sightOf(questions[0])] = held.includes(team) ? [team] : held;
  return questions.every((question) => sightOf(question) === first) ? accept(questions) : refuse("seen_apart");
}

/** A place read against what the caller sees: the questions a step there serves at first, and the project it is placed
 *  in, or `null`. */
export type Placed = {
  readonly on: C.StepPlace["on"];
  readonly project: Id<string> | null;
  readonly questions: readonly QuestionId[];
};
export function placeJudged(eyes: Eyes, place: C.StepPlaceAsked): Judged<Placed, QuestionRefused | PositionCode> {
  if (place.on === "team") return accept({ on: "team", project: null, questions: [] });
  if (place.on === "project") {
    const position = positionRefused(eyes.state, eyes.ctx, place.project);
    if (position !== null) return refuse(position);
    return accept({ on: "project", project: place.project as Id<string>, questions: [] });
  }
  const questions = questionsJudged(eyes, place.questions, []);
  return questions.ok ? accept({ on: "questions", project: null, questions: questions.value }) : questions;
}

export type Planned = {
  readonly work: string;
  readonly place: C.StepPlaceAsked;
  readonly project: string | null;
  readonly day: string | null;
  readonly apart: readonly string[];
  readonly start: boolean;
  /** For one that was proposed: whether the machine did, and how it was taken up. */
  readonly proposed: Step["proposed"];
};
type PlanRefused =
  | QuestionRefused
  | PositionCode
  | C.TextMalformed
  | C.DayMalformed
  | C.AlikeUnweighed
  | "not_a_session"
  | "capability_missing";

/** Plans a step for a member within a transaction, and returns its id. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
// canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
export function planIn(eyes: Eyes, tx: Transaction, given: Planned): Judged<C.StepId, PlanRefused> {
  const { state, ctx } = eyes;
  const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, given.project);
  if (refused !== null) return refuse(refused);
  const place = placeJudged(eyes, given.place);
  if (!place.ok) return place;
  const work = lineOf(given.work, STEP_TEXT_MAX.work);
  if (work === null) return refuse("text_malformed");
  if (given.day !== null && !isDayAhead(state, given.day)) return refuse("day_malformed");
  const alike = alikeTo(eyes, work).slice(0, ALIKE_MAX);
  const unweighed = alike.filter(({ step }) => !given.apart.includes(step.id));
  if (unweighed.length > 0)
    return refuseOf(
      "alike_unweighed",
      unweighed.map(({ step }) => step.id),
    );

  const at = state.instant();
  const id: C.StepId = must(allocateId(tx, STEP_ID, Number(at.slice(0, 4)), null), "a step's id");
  const { on, project, questions } = place.value;
  const { proposed } = given;
  const [planned, doing] = [newAct(state), asMember(ctx)];
  runIn(
    tx,
    sql`INSERT INTO ${STEP} (step, bundle, place, planned_by, at, work_act, state, started, costed, machine, uptake) VALUES (${id}, ${project}, ${on}, ${ctx.caller}, ${at}, ${planned}, 'planned', 0, 0, ${proposed === null ? null : proposed.machine ? 1 : 0}, ${proposed?.taken ?? null})`,
  );
  for (const question of questions) {
    runIn(tx, sql`INSERT INTO ${REFERENCE} (step, question, at) VALUES (${id}, ${question}, ${at})`);
    questionWorkedOn(state.given.inquiries, tx, question);
  }
  const taken = project ?? given.project;
  if (taken !== null) runIn(tx, sql`INSERT INTO ${TAKEN_IN} (step, project) VALUES (${id}, ${taken})`);
  const step = { id, bundle: project };
  keepAct(state, tx, step, { did: "planned", doing, act: planned, at, wrote: work });
  if (given.day !== null) {
    const set = newAct(state);
    runIn(
      tx,
      sql`UPDATE ${STEP} SET day = ${given.day}, day_act = ${set}, day_why = 0, day_by = ${ctx.caller} WHERE step = ${id}`,
    );
    keepAct(state, tx, step, { did: "day_set", doing, act: set, said: { day: given.day } });
  }
  if (given.start) {
    runIn(
      tx,
      sql`UPDATE ${STEP} SET state = 'under_way', started = 1, doer_by = 'member', doer = ${ctx.caller} WHERE step = ${id}`,
    );
    keepAct(state, tx, step, { did: "started", doing });
  }
  return accept(id);
}

export async function planRun(
  state: StepsState,
  ctx: CallContext,
  args: Omit<Planned, "proposed">,
): Answer<{ readonly step: C.StepListed }, PlanRefused> {
  const done = state.transact(ctx, (tx) => planIn(new Eyes(state, ctx), tx, { ...args, proposed: null }));
  return done.ok ? accept({ step: await listedOf(state, ctx, done.value) }) : done;
}

/** Has a question refer to a step, which answers as it stands where it does already. */
// canon:qyq0pc — What a shared step finds is available to every question that refers to it, and each project concludes for itself
export function referIn(eyes: Eyes, tx: Transaction, step: Step, question: string): Judged<C.StepId, QuestionRefused> {
  const { state, ctx } = eyes;
  const served = eyes.questions(step.id);
  // Whatever became of the question since.
  if (served.some((one) => one === question)) return accept(step.id);
  const read = questionsJudged(eyes, [question], served);
  if (!read.ok) return read;
  if (step.place === "project") return refuse("seen_apart");
  const [id] = read.value;
  if (id === undefined) return refuse("question_unknown");
  // A step for the team is seen by everybody, so a limited question's work never shows there.
  if (step.place === "team" && limitedTo(state, ctx, id) !== null) return refuse("seen_apart");
  runIn(tx, sql`INSERT INTO ${REFERENCE} (step, question, at) VALUES (${step.id}, ${id}, ${state.instant()})`);
  questionWorkedOn(state.given.inquiries, tx, id);
  keepAct(state, tx, step, { did: "referred", doing: asMember(ctx), question: id });
  return accept(step.id);
}

export async function referRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly question: string },
): Answer<{ readonly step: C.StepListed }, ActRefused | QuestionRefused> {
  const done = await act(state, ctx, args.step, (tx, step, eyes) => referIn(eyes, tx, step, args.question));
  return done.ok ? accept({ step: await listedOf(state, ctx, done.value) }) : done;
}

// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
export async function unreferRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly question: string },
): Answer<{ readonly step: C.StepListed }, ActRefused | C.NotServed | C.LastQuestion | C.OutcomeStands> {
  const done = await act(state, ctx, args.step, (tx, step, eyes) => {
    const served = eyes.questions(step.id);
    const question = served.find((one) => one === args.question);
    if (question === undefined) return refuse("not_served");
    if (state.row(sql`SELECT 1 AS held FROM ${OUTCOME} WHERE step = ${step.id} AND question = ${question}`) !== null)
      return refuse("outcome_stands");
    if (step.place !== "team" && served.length === 1) return refuse("last_question");
    runIn(tx, sql`DELETE FROM ${REFERENCE} WHERE step = ${step.id} AND question = ${question}`);
    keepAct(state, tx, step, { did: "unreferred", doing: asMember(ctx), question });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await listedOf(state, ctx, done.value) }) : done;
}

// canon:tq4y33 — A step nobody started can be deleted; one that was worked on keeps its record
// canon:m3nb22 — A count is a disclosure
export const deleteRun = (
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly question: string | null },
): Answer<{ readonly deleted: C.StepId }, ActRefused | C.NotServed | C.StepWorkedOn | C.StillReferred> =>
  actRemoving(state, ctx, args.step, (tx, step, eyes) => {
    const seen = eyes.questions(step.id);
    const question = seen.find((one) => one === args.question);
    if (args.question === null ? step.place === "questions" : question === undefined) return refuse("not_served");
    if (step.started || step.costed) return refuse("step_worked_on");
    if (question === undefined) {
      if (seen.length > 0) return refuseOf("still_referred", seen);
    } else if (step.place === "team" || servedBy(state, step.id).length > 1) {
      runIn(tx, sql`DELETE FROM ${REFERENCE} WHERE step = ${step.id} AND question = ${question}`);
      keepAct(state, tx, step, { did: "unreferred", doing: asMember(ctx), question });
      return accept({ deleted: step.id });
    }
    removeStep(state, tx, step.id, asMember(ctx));
    return accept({ deleted: step.id });
  });

// canon:343836 — A write over a stale base is never silently applied
export async function rewordRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly work: string; readonly was: string },
): Answer<{ readonly step: C.StepListed }, ActRefused | C.TextMalformed | C.StepMoved> {
  const done = await act(state, ctx, args.step, (tx, step): Judged<C.StepId, C.TextMalformed | C.StepMoved> => {
    const work = lineOf(args.work, STEP_TEXT_MAX.work);
    if (work === null) return refuse("text_malformed");
    if (step.workAct !== args.was) return refuse("step_moved");
    const reworded = newAct(state);
    runIn(tx, sql`UPDATE ${STEP} SET work_act = ${reworded} WHERE step = ${step.id}`);
    keepAct(state, tx, step, { did: "reworded", doing: asMember(ctx), act: reworded, wrote: work });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await listedOf(state, ctx, done.value) }) : done;
}
