// Asking: a question asked by a member or surfaced by the assistant, taken up, reworded, tied to what it is about, and
// opened to the team. Each act reads, judges and writes within one transaction, and nothing in it waits.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  armQuestions,
  type HeldQuestion,
  heldQuestion,
  openHeld,
  personsHeld,
  type QuestionState,
  questionsFrom,
  type Subject,
  type SubjectAsked,
  subjectsOf,
  textJudged,
  WORDS_REMOVED,
} from "@civicsmith/slice-question-keeping";
import { type HeldPortion, NORM_ID, normOf, portionsOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { actOn, actRefused, isEarlier, judged, projectRefused, State, written } from "./state.ts";
import { accept, neverBy, refuse } from "./values.ts";

// ---- persons a question names ----

export const personsNamedIn: typeof C.personsNamedIn = async (inquiries, ctx, text, subjects) =>
  personsHeld(State.of(inquiries).given.held, ctx, text, subjects);

export const namedRun = async (state: State, ctx: CallContext, args: ArgsOf<typeof C.personsNamed>) =>
  accept(personsHeld(state.given.held, ctx, args.text, args.subjects));

// ---- a question asked ----

/** The states in which a question stands for the requirement it asks about: all but divided, since that one is closed
 *  for good and its parts name no requirement. */
const ASKING: readonly QuestionState[] = ["surfaced", "open", "deferred", "dismissed", "concluded"];
const AT_ONCE = 100;

/** The requirement as it is held, where no question the member may see asks about it already. */
// canon:3k3wbp — A requirement can become a question, one question per requirement
function requirementJudged(state: State, ctx: CallContext, asked: C.RequirementAsked | null) {
  if (asked === null) return accept(null);
  const { norms, held } = state.given;
  const id = parseId(NORM_ID, asked.norm);
  if (!id.ok || !normOf(norms, ctx, id.value).ok) return refuse("requirement_unknown");
  if (asked.portion !== null) {
    const portions = portionsOf(norms, ctx, id.value);
    const isHeld = ({ path, withdrawn }: HeldPortion) => path === asked.portion && withdrawn === undefined;
    if (!portions.ok || !portions.value.some(isHeld)) return refuse("requirement_unknown");
  }
  const which = { states: ASKING, about: null, askedIn: null, norm: id.value, opened: null, awaitedBy: null };
  for (let after: number | null = null; ; ) {
    const page: ReturnType<typeof questionsFrom> = questionsFrom(held, which, after, AT_ONCE);
    for (const question of page.questions) {
      const one = heldQuestion(held, ctx, question);
      if (one.ok && one.value.requirement?.portion === asked.portion)
        return refuse("requirement_held", { items: [question] });
    }
    if (page.next === null) return accept({ norm: id.value, portion: asked.portion });
    after = page.next;
  }
}

export async function openRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.openQuestion>) {
  const project = args.project as Id<string> | null;
  const opened = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx) ?? projectRefused(state, ctx, project);
    if (refused !== null) return refuse(refused);
    const requirement = requirementJudged(state, ctx, args.requirement);
    if (!requirement.ok) return requirement;
    const made = openHeld(state.given.writing, tx, ctx, {
      words: args.question,
      drafted: args.drafted,
      about: args.about,
      requirement: requirement.value,
      acknowledged: args.acknowledged,
      project,
      legs: [],
      surfaced: null,
      opened: null,
      dividedFrom: null,
    });
    if (!made.ok) return neverBy(made, "instance_unknown");
    const { id, seen, limitedTo } = made.value.question;
    return accept({ question: id, seen, limited: limitedTo !== null });
  });
  if (opened.ok) await armQuestions(state.given.held);
  return opened;
}

/** The project a run is over, or `null`; `undefined` where that can't be told. A run over a question that is limited to a
 *  project is over that project too: what it finds may say what the question says. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function projectOfRun(state: State, ctx: CallContext): Id<string> | null | undefined {
  const over = ctx.run?.context;
  if (over === undefined) return undefined;
  if (over.kind === "project") return over.item;
  if (over.kind === "record") return null;
  const question = heldQuestion(state.given.held, ctx, over.item);
  return question.ok ? (question.value.limitedTo?.[0] ?? null) : undefined;
}

export async function surfaceRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.surfaceQuestion>) {
  const made = state.transact(ctx, (tx) => {
    const project = projectOfRun(state, ctx);
    if (project === undefined) return refuse("arguments_malformed");
    // The assistant may give no reason, though it is asked for one.
    const why = args.from.why === "" ? accept("") : textJudged(args.from.why, "reason");
    if (!why.ok) return why;
    const surfaced = openHeld(state.given.writing, tx, ctx, {
      words: args.question,
      drafted: null,
      about: args.about,
      requirement: null,
      acknowledged: [],
      project,
      legs: [],
      surfaced: args.from,
      opened: null,
      dividedFrom: null,
    });
    if (!surfaced.ok) return neverBy(surfaced, "person_unacknowledged");
    return accept({ question: surfaced.value.question.id, already: surfaced.value.already });
  });
  if (made.ok && !made.value.already) await armQuestions(state.given.held);
  return made;
}

// ---- taken up ----

/** Whether the machine raised a question and nobody has asked it. */
export const isUnasked = ({ origin, askedBy }: HeldQuestion): boolean =>
  askedBy === null && (origin.from === "machine" || (origin.from === "package" && origin.raised !== null));

/** A member's own words for a question, or that it stands in the machine's. One whose words went has none to stand in. */
const inOwnWords = (words: string | null, question: HeldQuestion) => {
  if (words === null && question.words !== WORDS_REMOVED) return accept({});
  const judged = textJudged(words ?? "", "question");
  return judged.ok ? accept({ words: judged.value, drafted: null }) : judged;
};

export async function takeUpRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.takeUpQuestion>) {
  return actOn(state, ctx, "takeUpQuestion", args, (tx, question) => {
    if (!isUnasked(question)) return refuse("not_surfaced");
    if (question.limitedTo !== null && !question.ownMatter) return refuse("opens_to_team");
    const words = inOwnWords(args.words, question);
    if (!words.ok) return words;
    const taken = written(state, tx, ctx, "takeUpQuestion", question, words.value, {
      acknowledged: args.acknowledged,
    });
    return taken.ok ? accept({ question: taken.value.id, limited: taken.value.limitedTo !== null }) : taken;
  });
}

// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export async function takeUpForTeamRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.takeUpForTeam>) {
  return actOn(state, ctx, "takeUpForTeam", args, (tx, question) => {
    if (!isUnasked(question)) return refuse("not_surfaced");
    if (question.limitedTo === null) return refuse("not_limited");
    const words = inOwnWords(args.words, question);
    if (!words.ok) return words;
    const reason = textJudged(args.reason, "reason");
    if (!reason.ok) return reason;
    const next = { ...words.value, limitedTo: null };
    const taken = written(state, tx, ctx, "takeUpForTeam", question, next, {
      reason: reason.value,
      acknowledged: args.acknowledged,
    });
    return taken.ok ? accept(judged(taken.value)) : taken;
  });
}

// ---- as it is held ----

export async function rewordRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.rewordQuestion>) {
  return actOn(state, ctx, "rewordQuestion", args, (tx, question) => {
    const words = textJudged(args.words, "question");
    if (!words.ok) return words;
    const reason = textJudged(args.reason, "reason");
    if (!reason.ok) return reason;
    const next = { words: words.value, drafted: args.drafted };
    const said = { reason: reason.value, acknowledged: args.acknowledged };
    const reworded = written(state, tx, ctx, "rewordQuestion", question, next, said);
    return reworded.ok ? accept(judged(reworded.value)) : reworded;
  });
}

/** A subject as one text, by which two are compared. */
const nameOf = (one: SubjectAsked): string => ("entity" in one ? one.entity : one.document);

/** Unties first, so that others can take the places. One to be untied is among those the member sees tied, or must be one
 *  that could be tied, so that one tied that they may not see is told of as one that isn't held. */
export async function tieRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.tieSubjects>) {
  return actOn(state, ctx, "tieSubjects", args, (tx, question) => {
    const { held } = state.given;
    const { limitedTo } = question;
    const untied = new Set(args.untie.map(nameOf));
    const names = (subject: Subject, seen: boolean) => seen && untied.has(nameOf(subject));
    const going = new Set(
      question.about.flatMap(({ subject, seen }) => (names(subject, seen) ? [nameOf(subject)] : [])),
    );
    const untold = args.untie.filter((one) => !going.has(nameOf(one)));
    const others = subjectsOf(held, ctx, untold, { limitedTo, beside: [] });
    if (!others.ok) return others;
    const staying = question.about.filter(({ subject, seen }) => !names(subject, seen));
    const tied = subjectsOf(held, ctx, args.tie, { limitedTo, beside: staying.map(({ subject }) => subject) });
    if (!tied.ok) return tied;
    const reason = args.reason === null ? accept(null) : textJudged(args.reason, "reason");
    if (!reason.ok) return reason;
    const by = { by: ctx.caller, at: state.instant(), seen: true };
    const about = [...staying, ...tied.value.map((subject) => ({ subject, ...by }))];
    const had = new Set(question.about.map(({ subject }) => nameOf(subject)));
    // Nothing that stands on it is told of a change where there is none, one both untied and tied being none. Nothing is
    // written then, so what the writing would refuse of any act is refused here.
    if (about.length === had.size && about.every(({ subject }) => had.has(nameOf(subject)))) {
      if (question.state === "divided") return refuse("question_divided");
      return isEarlier(state, tx, ctx, question) ? refuse("question_earlier") : accept({ question: question.id });
    }
    const said = { reason: reason.value, acknowledged: args.acknowledged };
    const done = written(state, tx, ctx, "tieSubjects", question, { about }, said);
    return done.ok ? accept({ question: done.value.id }) : done;
  });
}

// ---- opened to the team ----

// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export async function makeTeamRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.makeTeamQuestion>) {
  return actOn(state, ctx, "makeTeamQuestion", args, (tx, question) => {
    if (question.limitedTo === null) return refuse("not_limited");
    const reason = textJudged(args.reason, "reason");
    if (!reason.ok) return reason;
    const opened = written(state, tx, ctx, "makeTeamQuestion", question, { limitedTo: null }, { reason: reason.value });
    return opened.ok ? accept(judged(opened.value)) : opened;
  });
}
