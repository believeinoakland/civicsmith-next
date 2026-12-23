// Questions another package opens and concludes by its own acts: its legs judged before its transaction, since some of
// what a leg may rest on is read only by waiting; the question opened, or concluded, within it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type PackageName, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Leg } from "@civicsmith/slice-basis";
import type { NotCitableNow } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";

import {
  addInstances,
  instancesRead,
  keptIn,
  makeQuestion,
  positionRefused,
  runHeld,
  subjectsRead,
  surface,
  warned,
} from "./asking.ts";

import { oweCited, standingNow } from "./citing.ts";
import { type Into, type Items, judgeTarget, movedSince } from "./judge.ts";
import { type ConcludeCodes, type Concluding, concludeIn, conclusionMade } from "./life.ts";
import { LEGS_MAX, TEXT_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { byMember, legKey, NO_MARKS, questionOf, seenAs } from "./question.ts";
import { actRefused, InquiryState, runIn } from "./state.ts";
import type { Stood } from "./stood.ts";
import { OPENED } from "./tables.ts";
import { lineOf, lineOrNull, plain } from "./values.ts";
import { stoodKey } from "./write.ts";

/** A package's hold on the questions it opens. */
class Opener {
  readonly state: InquiryState;
  readonly owner: PackageName;
  constructor(state: InquiryState, owner: PackageName) {
    this.state = state;
    this.owner = owner;
  }
  static of(value: unknown): Opener {
    if (!(value instanceof Opener)) throw new TypeError("inquiry: a hold on questions is made by bindQuestionOpener");
    return value;
  }
}

export function bindQuestionOpener(
  inquiries: C.Inquiries,
  owner: PackageName,
): Outcome<C.QuestionOpener, C.OpenerBound> {
  const state = InquiryState.of(inquiries);
  if (state.openers.has(owner)) return refuse("opener_bound");
  const opener: object = new Opener(state, owner);
  state.openers.set(owner, opener);
  return accept(opener as C.QuestionOpener);
}

type ReadyLeg = { readonly given: C.LegOpened; readonly leg: Leg; readonly stood: Stood };
/** Legs judged fit, for the one hold, call and project they were judged for. */
class Ready {
  readonly opener: Opener;
  readonly ctx: CallContext;
  readonly project: string | null;
  readonly legs: readonly ReadyLeg[];
  constructor(opener: Opener, ctx: CallContext, project: string | null, legs: readonly ReadyLeg[]) {
    this.opener = opener;
    this.ctx = ctx;
    this.project = project;
    this.legs = legs;
  }
}

type Position = NonNullable<ReturnType<typeof positionRefused>>;
type NotAMember = NonNullable<ReturnType<typeof actRefused>>;

const holderOf = (state: InquiryState, project: string | null): Into => ({
  id: null,
  limitedTo: keptIn(state, project),
});

// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export async function readyLegs(
  given: C.QuestionOpener,
  ctx: CallContext,
  project: Id<string> | null,
  legs: readonly C.LegOpened[],
): Promise<
  Outcome<C.LegsReady, C.TargetRefused | C.LegHeld | C.LegsOver | C.TextMalformed | Position | NotAMember, Items>
> {
  const opener = Opener.of(given);
  const { state } = opener;
  const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  if (legs.length > LEGS_MAX) return refuse("legs_over");
  const ready: ReadyLeg[] = [];
  const at = state.instant();
  for (const [place, one] of legs.entries()) {
    const items = [String(place) as Id<string>];
    const note = lineOrNull(one.note, TEXT_MAX.note);
    if (note === undefined) return refuse("text_malformed", { items });
    const judged = await judgeTarget(state, ctx, holderOf(state, project), { target: plain(one.target) }, one.limited);
    if (!judged.ok) return refuse(judged.code, { items });
    const { target } = judged.value;
    const leg: Leg = {
      target,
      role: one.role,
      ground: null,
      stated: {},
      hunch: false,
      applied: [],
      note,
      by: byMember(ctx),
      at,
    };
    if (ready.some((other) => legKey(other.leg) === legKey(leg))) return refuse("leg_held", { items });
    ready.push({ given: one, leg, stood: await standingNow(state, null, leg) });
  }
  const made: object = new Ready(opener, ctx, project, ready);
  return accept(made as C.LegsReady);
}

type OpenCodes =
  | Position
  | C.TextMalformed
  | C.SubjectUnknown
  | C.PersonUnacknowledged
  | C.InstanceUnknown
  | C.LegUncitable
  | NotCitableNow
  | C.TargetLimited
  | NotAMember;

// canon:3k3wbp — A requirement can become a question, one question per requirement
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
export function openFor(
  given: C.QuestionOpener,
  open: Transaction,
  ctx: CallContext,
  asked: C.OpenedFor,
): Outcome<{ readonly question: C.QuestionId; readonly already: boolean }, OpenCodes, Items> {
  const opener = Opener.of(given);
  const { state, owner } = opener;
  const ready = asked.legs === null ? null : (asked.legs as object);
  if (ready !== null) {
    const isFor = ready instanceof Ready && ready.opener === opener && ready.ctx === ctx;
    if (!isFor || ready.project !== asked.project || asked.surfaced !== null)
      throw new TypeError("inquiry: legs open a question only as they were made ready, in the same call");
  }
  const tx = state.join(open);
  const words = lineOf(asked.words, TEXT_MAX.question);
  if (words === null) return refuse("text_malformed");
  const before = state
    .rows(sql`SELECT question FROM ${OPENED} WHERE owner = ${owner} AND about = ${asked.of} ORDER BY rowid`)
    .map((row) => String(row.question));
  const origin = {
    from: "package",
    package: owner,
    of: asked.of,
    surfaced: asked.surfaced !== null,
    concludesItself: asked.concludesItself,
  } as const;
  const keep = (question: string): void => {
    runIn(tx, sql`INSERT INTO ${OPENED} (question, owner, about) VALUES (${question}, ${owner}, ${asked.of})`);
  };

  if (asked.surfaced !== null) {
    const from = instancesRead(state, ctx, asked.surfaced);
    if (!from.ok) return from;
    const seen = before.find((id) => questionOf(state, ctx, id) !== null);
    if (seen !== undefined) return alreadyOpen(state, tx, ctx, seen, from.value.instances);
    const held = heldFor(state, ctx, asked.project);
    const about = subjectsRead(state, ctx, asked.about, held.limitedTo);
    if (!about.ok) return about;
    const made = surface(state, tx, ctx, {
      words,
      about: about.value,
      from: from.value,
      held,
      making: { origin, drafted: asked.drafted },
      again: [],
    });
    keep(made.question);
    return accept(made);
  }

  const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, asked.project);
  if (refused !== null) return refuse(refused);
  const seen = before.find((id) => questionOf(state, ctx, id) !== null);
  if (seen !== undefined) return alreadyOpen(state, tx, ctx, seen, []);
  const limitedTo = keptIn(state, asked.project);
  const about = subjectsRead(state, ctx, asked.about, limitedTo);
  if (!about.ok) return about;
  const warn = warned(state, ctx, words, about.value, asked.acknowledged);
  if (!warn.ok) return warn;
  const legs = ready instanceof Ready ? ready.legs : [];
  for (const { leg, given: one } of legs) {
    const now = movedSince(state, ctx, { id: null, limitedTo }, leg.target, one.limited);
    if (!now.ok) return now;
  }
  const question = makeQuestion(state, tx, ctx, {
    words,
    state: "open",
    drafted: asked.drafted,
    origin,
    askedBy: ctx.caller,
    about: about.value,
    limitedTo,
    project: asked.project,
    legs: legs.map(({ leg, given: one }) => ({
      leg,
      marks: one.drafted === null ? NO_MARKS : { drafted: one.drafted, applied: [] },
    })),
    stood: new Map(legs.map(({ leg, stood }) => [stoodKey(null, legKey(leg)), stood])),
  });
  keep(question.id);
  oweCited(state, tx, question.id, question.live.legs);
  return accept({ question: question.id, already: false });
}

/** Where a question a package's machine raises is held: as its run is, or in the project it is asked in where that is
 *  hidden. */
function heldFor(state: InquiryState, ctx: CallContext, project: Id<string> | null): ReturnType<typeof runHeld> {
  if (ctx.run !== null || project === null) return runHeld(state, ctx);
  const isHidden = state.given.hidden(project)?.hidden ?? true;
  return { run: null, project, limitedTo: isHidden ? [project] : null };
}

function alreadyOpen(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  id: string,
  instances: readonly string[],
): Outcome<{ readonly question: C.QuestionId; readonly already: boolean }, never> {
  const question = questionOf(state, ctx, id);
  if (question === null) throw new TypeError("inquiry: a question found a moment ago is gone");
  if (question.state !== "divided") addInstances(tx, id, instances);
  return accept({ question: question.id, already: true });
}

// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export function concludeFor(
  given: C.QuestionOpener,
  open: Transaction,
  ctx: CallContext,
  asked: Concluding & { readonly question: Id<string> },
): Outcome<
  { readonly seen: C.Seen; readonly conclusion: C.ConclusionMade },
  C.QuestionUnknown | ConcludeCodes | NotAMember,
  Items
> {
  const { state, owner } = Opener.of(given);
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const question = questionOf(state, ctx, asked.question);
  if (question === null) return refuse("question_unknown");
  const done = concludeIn(state, state.join(open), ctx, question, asked, owner);
  if (!done.ok) return done;
  return accept({ seen: seenAs(state, done.value), conclusion: conclusionMade(done.value) as C.ConclusionMade });
}
