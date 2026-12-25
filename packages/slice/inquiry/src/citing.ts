// A leg in a question's live basis: cited, withdrawn, put back, changed; a hunch cleared; and which legs are enough by
// themselves. What a leg names is judged before the act's transaction and again within it.
import type { GradeLetter } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { freezeStrength, type Ground, type Leg, type LegRole, type LegTarget } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, act, actedOn, hasMoved, isHeldByCase, type Judged } from "./acting.ts";
import { resolveChain, strengthIn } from "./chain.ts";
import { Reading } from "./earned.ts";
import { into, judgeTarget, movedSince } from "./judge.ts";
import { LEGS_MAX, TEXT_MAX } from "./limits.ts";
import { accept, recode, refuse } from "./outcome.ts";
import {
  basisOf,
  byMember,
  heldOf,
  type LegMarks,
  legKey,
  legOf,
  marksOf,
  NO_MARKS,
  type Question,
  questionOf,
  seenAs,
  standsOn,
  type Withdrawn,
} from "./question.ts";
import { earningOf, Look, legShown, strengthShown } from "./shown.ts";
import { Eyes, startedBy, stoodOf } from "./sight.ts";
import { type InquiryState, runIn } from "./state.ts";
import type { Stood } from "./stood.ts";
import { CITED_OWED } from "./tables.ts";
import { lineOf, lineOrNull, ownOf, plain } from "./values.ts";
import { keepAct, type StoodNow, stoodKey, tell, writeQuestion } from "./write.ts";

// ---- what a leg stands as, as it is written ----

/** Reads how what a leg names stands now, kept with the leg so that a later reading can tell what became of it. What
 *  cannot be read now is kept as it `was`, where the leg was written before. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export async function standingNow(
  state: InquiryState,
  question: Question | null,
  leg: Leg,
  was: Stood | null = null,
): Promise<Stood> {
  const reading = new Reading(state);
  const about = question?.extras.about.map((one) => one.subject) ?? [];
  const { stood } = await reading.leg(leg, about, was, {
    audience: "team",
    credit: () => null,
    versionOf: standsOn,
  });
  if (leg.target.kind !== "inquiry") return stood;
  const beneath = reading.question(leg.target.inquiry);
  if (beneath === null) return stood;
  const version = standsOn(beneath);
  const chain = await resolveChain(state, beneath, version);
  return { ...stood, cited: { version, strength: freezeStrength(strengthIn(chain, beneath.id)) } };
}

/** Judges the letters a member states against what the record earns there. */
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
// canon:55n1ah — Grade D rests on a person's word alone
export async function lettersRefused(
  state: InquiryState,
  question: Question,
  leg: { readonly target: LegTarget; readonly role: LegRole; readonly hunch: boolean; readonly note: string | null },
  stated: C.LettersStated,
): Promise<C.LettersRefused | null> {
  const { capture, connection } = stated;
  if (capture === null && connection === null) return null;
  if (leg.hunch) return "hunch_graded";
  if (capture === "D") return "letter_not_on_axis";
  const { kind } = leg.target;
  const isFinding = kind === "inquiry" || kind === "published_case" || kind === "imported_finding";
  if (isFinding && capture !== null) return "letter_without_referent";
  const bare: Leg = { ...leg, ground: null, stated: {}, applied: [], by: { by: "machine" }, at: state.instant() };
  const about = question.extras.about.map((one) => one.subject);
  const read = await new Reading(state).leg(bare, about, null, {
    audience: "team",
    credit: () => null,
    versionOf: standsOn,
  });
  if (capture !== null && !isWithin(capture, earningOf(read.capture).letter)) return "letter_unearned";
  // On a finding the letter only ever lowers what lies beneath, so any may be stated there.
  if (connection === null || (isFinding && connection !== "D")) return null;
  const earned = earningOf(read.connection);
  if (connection === "D") return leg.note === null ? "bearing_unsaid" : null;
  return isWithin(connection, earned.letter) ? null : "letter_unearned";
}

const ORDER = "ABCD";
const isWithin = (stated: GradeLetter, earned: GradeLetter | null): boolean =>
  earned !== null && ORDER.indexOf(stated) >= ORDER.indexOf(earned);

const statedOf = ({ capture, connection }: C.LettersStated): Leg["stated"] => ({
  ...(capture === null ? {} : { capture }),
  ...(connection === null ? {} : { connection }),
});

/** Whether the question holds what a leg names as a hunch, or withdrew it as one that was never cleared. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export function isHunchHere(question: Question, target: LegTarget): boolean {
  const same = (leg: Leg): boolean => legKey({ ...leg, role: "supports" }) === legKey({ target, role: "supports" });
  return (
    question.live.legs.some((leg) => leg.hunch && same(leg)) ||
    question.extras.withdrawn.some((one) => one.leg.hunch && !one.cleared && same(one.leg))
  );
}

/** Has a part newly cited interpreted: owed here in the commit that cites it, until
 *  `intake/interpretation` answers. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export function oweCited(state: InquiryState, tx: Transaction, question: string, legs: readonly Leg[]): void {
  for (const { target } of legs)
    if (target.kind === "content" && target.document.startsWith("INFO-"))
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${CITED_OWED} (question, document, address, since, tries, due) VALUES (${question}, ${target.document}, ${target.address}, ${state.now()}, 0, ${state.now()})`,
      );
}

/** The leg of a question as the member who wrote it now reads it. */
export async function legNow(
  state: InquiryState,
  ctx: CallContext,
  id: string,
  version: string | null,
  key: string,
): Promise<C.LegShown> {
  const question = questionOf(state, ctx, id);
  if (question === null) throw new TypeError("inquiry: a question written now does not read back");
  const look = new Look(await resolveChain(state, question, version), ctx);
  const at = look.finding(question.id).legs.findIndex((one) => one.key === key);
  return legShown(look, question.id, at);
}

const withLeg = (question: Question, leg: Leg, marks: LegMarks): Question => {
  const key = legKey(leg);
  const { extras, live } = question;
  return {
    ...question,
    live: { ...live, legs: [...live.legs, leg] },
    extras: {
      ...extras,
      legs: marks === NO_MARKS ? extras.legs : { ...extras.legs, [key]: marks },
      withdrawn: extras.withdrawn.filter((one) => legKey(one.leg) !== key),
    },
  };
};

const without = <T>(of: Readonly<Record<string, T>>, key: string): Readonly<Record<string, T>> =>
  Object.fromEntries(Object.entries(of).filter(([name]) => name !== key));

// ---- citing ----

type Cite = {
  readonly question: string;
  readonly rests: C.RestsAsked;
  readonly role: LegRole;
  readonly stated: C.LettersStated;
  readonly hunch: boolean;
  readonly note: string | null;
  readonly drafted: DraftMark | null;
  readonly limited: boolean;
};

/** Writes a leg into the live basis, once judged. */
function addLeg(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  question: Question,
  leg: Leg,
  given: { readonly marks: LegMarks; readonly stood: Stood; readonly limited: boolean },
): Judged<true, C.TargetRefused | C.LegHeld | C.LegsOver | C.HunchUncleared> {
  const now = movedSince(state, ctx, into(state, question), leg.target, given.limited);
  if (!now.ok) return now;
  const key = legKey(leg);
  if (legOf(question.live, key) !== null) return refuse("leg_held");
  if (question.live.legs.length >= LEGS_MAX) return refuse("legs_over");
  if (!leg.hunch && isHunchHere(question, leg.target)) return refuse("hunch_uncleared");
  const stood: StoodNow = new Map([[stoodKey(null, key), given.stood]]);
  const made = writeQuestion(state, tx, ctx, question, withLeg(question, leg, given.marks), { stood });
  if (!made.ok) return refuse("legs_over");
  oweCited(state, tx, question.id, [leg]);
  tell(state, tx, question.id, "basis");
  return accept(true);
}

// canon:npv4r3 — A member draws the legs for a conclusion
// canon:7k7bj2 — A leg attaches to the claim
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:evbmpc — Machine-made content is part of a finding only when a member's leg cites it
export async function citeRun(
  state: InquiryState,
  ctx: CallContext,
  args: Cite,
): Answer<
  C.QuestionWritten & { readonly leg: C.LegShown },
  | ActRefused
  | C.QuestionDivided
  | C.TargetRefused
  | C.LettersRefused
  | C.HunchUncleared
  | C.LegHeld
  | C.LegsOver
  | C.TextMalformed
> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  if (first.value.state === "divided") return refuse("question_divided");
  const note = lineOrNull(args.note, TEXT_MAX.note);
  if (note === undefined) return refuse("text_malformed");
  const target = await judgeTarget(state, ctx, into(state, first.value), args.rests, args.limited);
  if (!target.ok) return target;
  const leg: Leg = {
    target: target.value.target,
    role: args.role,
    ground: null,
    stated: statedOf(args.stated),
    hunch: args.hunch,
    applied: [],
    note,
    by: byMember(ctx),
    at: state.instant(),
  };
  const letters = await lettersRefused(state, first.value, leg, args.stated);
  if (letters !== null) return refuse(letters);
  const stood = await standingNow(state, first.value, leg);
  const marks = args.drafted === null ? NO_MARKS : { drafted: args.drafted, applied: [] };
  const done = await act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    const added = addLeg(state, tx, ctx, question, leg, { marks, stood, limited: args.limited });
    if (added.ok) keepAct(state, tx, ctx, question.id, { did: "leg_cited", leg });
    return added.ok ? accept(question.id) : added;
  });
  if (!done.ok) return done;
  return accept({ question: done.value, leg: await legNow(state, ctx, done.value, null, legKey(leg)) });
}

// ---- withdrawing, and putting back ----

/** A live leg the call may see, or why not. */
export function liveLeg(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  key: string,
): Judged<Leg, C.LegUnknown> {
  const leg = legOf(question.live, key);
  const event = startedBy(state, question.id)(null, key);
  return leg === null || !new Eyes(state, ctx).seesTarget(leg.target, event) ? refuse("leg_unknown") : accept(leg);
}

/** The live basis with a leg taken out, or why its set of reasons cannot lose it. */
function taken(question: Question, leg: Leg, cleared: boolean): Judged<Question, C.GroundLeftEmpty> {
  const key = legKey(leg);
  const legs = question.live.legs.filter((one) => legKey(one) !== key);
  if (leg.ground !== null && !legs.some((one) => one.ground === leg.ground)) return refuse("ground_left_empty");
  const { extras } = question;
  const gone: Withdrawn = { leg, marks: marksOf(question, null, key), cleared };
  return accept({
    ...question,
    live: { ...question.live, legs },
    extras: {
      ...extras,
      legs: without(extras.legs, key),
      withdrawn: [...extras.withdrawn.filter((one) => legKey(one.leg) !== key), gone],
    },
  });
}

/** Taking a leg out of its set of reasons groups the rest otherwise, which a published finding waits for. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
const isGroupedInCase = (state: InquiryState, question: Question, leg: Leg): boolean =>
  leg.ground !== null && isHeldByCase(state, question);

// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:75741y — Severing an edge discharges support, never connection
export const withdrawRun = (
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly leg: string; readonly reason: string },
): Answer<
  C.QuestionWritten,
  ActRefused | C.QuestionDivided | C.InPublishedCase | C.LegUnknown | C.GroundLeftEmpty | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    const leg = liveLeg(state, ctx, question, args.leg);
    if (!leg.ok) return leg;
    if (isGroupedInCase(state, question, leg.value)) return refuse("in_published_case");
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const next = taken(question, leg.value, false);
    if (!next.ok) return next;
    const made = writeQuestion(state, tx, ctx, question, regrouped(state, ctx, next.value, leg.value.ground !== null));
    if (!made.ok) return refuse("text_malformed");
    keepAct(state, tx, ctx, question.id, { did: "leg_withdrawn", leg: leg.value, reason });
    tell(state, tx, question.id, "basis");
    return accept({ question: question.id });
  });

/** An act that takes a leg out of its set says how the legs belong together, whoever does it. */
const regrouped = (state: InquiryState, ctx: CallContext, question: Question, isGrouping: boolean): Question =>
  isGrouping
    ? { ...question, extras: { ...question.extras, structure: { by: ctx.caller, at: state.instant() } } }
    : question;

// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
export async function restoreRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly leg: string;
    readonly role: LegRole;
    readonly limited: boolean;
    readonly reason: string;
  },
): Answer<
  C.QuestionWritten & { readonly leg: C.LegShown },
  | ActRefused
  | C.QuestionDivided
  | C.LegUnknown
  | C.TargetRefused
  | C.LettersRefused
  | C.LegHeld
  | C.LegsOver
  | C.TextMalformed
> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  if (first.value.state === "divided") return refuse("question_divided");
  const reason = lineOf(args.reason, TEXT_MAX.reason);
  if (reason === null) return refuse("text_malformed");
  const gone = first.value.extras.withdrawn.find((one) => legKey(one.leg) === args.leg);
  const event = startedBy(state, first.value.id)(null, args.leg);
  if (gone === undefined || !new Eyes(state, ctx).seesTarget(gone.leg.target, event)) return refuse("leg_unknown");
  const rests: C.RestsAsked = { target: plain(gone.leg.target) };
  const target = await judgeTarget(state, ctx, into(state, first.value), rests, args.limited);
  if (!target.ok) return target;
  const hunch = (gone.leg.hunch && !gone.cleared) || isHunchHere(first.value, gone.leg.target);
  const leg: Leg = {
    ...gone.leg,
    role: args.role,
    ground: null,
    applied: [],
    stated: hunch ? {} : gone.leg.stated,
    hunch,
    by: byMember(ctx),
    at: state.instant(),
  };
  const { capture = null, connection = null } = leg.stated;
  const letters = await lettersRefused(state, first.value, leg, { capture, connection });
  if (letters !== null) return refuse(letters);
  const stood = await standingNow(state, first.value, leg);
  const { drafted } = gone.marks;
  const marks = drafted === null ? NO_MARKS : { drafted, applied: [] };
  const done = await act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    if (!question.extras.withdrawn.some((one) => legKey(one.leg) === args.leg)) return refuse("leg_unknown");
    // The leg comes back in the role it is given, so what was withdrawn under the other goes with it.
    const withdrawn = question.extras.withdrawn.filter((one) => legKey(one.leg) !== args.leg);
    const clear = { ...question, extras: { ...question.extras, withdrawn } };
    const added = addLeg(state, tx, ctx, clear, leg, { marks, stood, limited: args.limited });
    if (!added.ok) return recode(added, added.code === "hunch_uncleared" ? "leg_held" : added.code);
    keepAct(state, tx, ctx, question.id, { did: "leg_restored", leg, reason });
    return accept(question.id);
  });
  if (!done.ok) return done;
  return accept({ question: done.value, leg: await legNow(state, ctx, done.value, null, legKey(leg)) });
}

// ---- changing one ----

// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
export async function changeRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly leg: string;
    readonly was: string;
    readonly role: LegRole;
    readonly stated: C.LettersStated;
    readonly hunch: boolean;
    readonly note: string | null;
    readonly drafted: DraftMark | null;
    readonly reason: string;
  },
): Answer<
  C.QuestionWritten & { readonly leg: C.LegShown },
  | ActRefused
  | C.QuestionDivided
  | C.InPublishedCase
  | C.LegUnknown
  | C.LegMoved
  | C.LettersRefused
  | C.LegHeld
  | C.GroundLeftEmpty
  | C.HunchUncleared
  | C.TextMalformed
> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  if (first.value.state === "divided") return refuse("question_divided");
  const held = liveLeg(state, ctx, first.value, args.leg);
  if (!held.ok) return held;
  if (held.value.at !== args.was) return refuse("leg_moved");
  const note = lineOrNull(args.note, TEXT_MAX.note);
  const reason = lineOf(args.reason, TEXT_MAX.reason);
  if (note === undefined || reason === null) return refuse("text_malformed");
  const { target } = held.value;
  const at = state.instant();
  // What the member does not say here, such as the set the leg stands in, is the question's as it stands at the write.
  // canon:343836 — A write over a stale base is never silently applied
  const changed = (from: Leg): Leg => ({
    ...from,
    role: args.role,
    ground: args.role === "supports" ? from.ground : null,
    stated: statedOf(args.stated),
    hunch: args.hunch,
    note,
    by: byMember(ctx),
    at,
  });
  if (held.value.hunch && !args.hunch) return refuse("hunch_uncleared");
  const letters = await lettersRefused(state, first.value, changed(held.value), args.stated);
  if (letters !== null) return refuse(letters);
  const before = stoodOf(state, first.value.id)(null, args.leg);
  const stood = await standingNow(state, first.value, changed(held.value), before);
  const key = legKey(changed(held.value));
  const done = await act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    const now = liveLeg(state, ctx, question, args.leg);
    if (!now.ok) return now;
    if (now.value.at !== args.was) return refuse("leg_moved");
    const leg = changed(now.value);
    const leaves = now.value.ground !== null && leg.ground === null;
    if (leaves && isHeldByCase(state, question)) return refuse("in_published_case");
    if (key !== args.leg && legOf(question.live, key) !== null) return refuse("leg_held");
    const isEmptied =
      leaves && !question.live.legs.some((one) => one.ground === now.value.ground && legKey(one) !== args.leg);
    if (isEmptied) return refuse("ground_left_empty");
    if (!leg.hunch && isHunchHere(question, target)) return refuse("hunch_uncleared");
    const { extras } = question;
    const marks: LegMarks = { drafted: args.drafted, applied: marksOf(question, null, args.leg).applied };
    const next: Question = {
      ...question,
      live: { ...question.live, legs: question.live.legs.map((one) => (legKey(one) === args.leg ? leg : one)) },
      extras: { ...extras, legs: { ...without(extras.legs, args.leg), [key]: marks } },
    };
    const stoods: StoodNow = new Map([[stoodKey(null, key), stood]]);
    const made = writeQuestion(state, tx, ctx, question, regrouped(state, ctx, next, leaves), { stood: stoods });
    if (!made.ok) return refuse("text_malformed");
    keepAct(state, tx, ctx, question.id, { did: "leg_changed", leg, reason });
    tell(state, tx, question.id, "basis");
    return accept(question.id);
  });
  if (!done.ok) return done;
  return accept({ question: done.value, leg: await legNow(state, ctx, done.value, null, key) });
}

// ---- hunches ----

// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:z69r1c — Once cleared, a leg that leaned on a hunch has a real grade or none
// canon:wg4kft — A hunch or bias is graded as true only when the evidence supports it through solid reasoning
export async function clearRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly seen: string;
    readonly leg: string;
    readonly how: C.HunchCleared;
    readonly reason: string;
  },
): Answer<
  C.QuestionJudged,
  | ActRefused
  | C.QuestionDivided
  | C.QuestionMoved
  | C.InPublishedCase
  | C.LegUnknown
  | C.NotAHunch
  | C.NeedsTheHunch
  | C.HunchUnevidenced
  | C.TextMalformed
> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const held = liveLeg(state, ctx, first.value, args.leg);
  const isShown = args.how === "evidenced" && held.ok && (await isEvidenced(state, first.value, held.value));
  return act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    const leg = liveLeg(state, ctx, question, args.leg);
    if (!leg.ok) return leg;
    if (!leg.value.hunch) return refuse("not_a_hunch");
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    let next: Question;
    if (args.how === "evidenced") {
      if (!isShown) return refuse("hunch_unevidenced");
      const cleared: Leg = { ...leg.value, hunch: false, by: byMember(ctx), at: state.instant() };
      const legs = question.live.legs.map((one) => (legKey(one) === args.leg ? cleared : one));
      next = { ...question, live: { ...question.live, legs } };
    } else {
      if (isGroupedInCase(state, question, leg.value)) return refuse("in_published_case");
      const out = taken(question, leg.value, true);
      if (!out.ok || !out.value.live.legs.some((one) => one.role === "supports")) return refuse("needs_the_hunch");
      next = regrouped(state, ctx, out.value, leg.value.ground !== null);
    }
    const { target } = leg.value;
    const at = state.instant();
    const event = startedBy(state, question.id)(null, args.leg);
    const cleared = { leg: args.leg as C.LegKey, target, how: args.how, by: ctx.caller, at, reason, event };
    const extras = { ...next.extras, cleared: [cleared, ...next.extras.cleared] };
    const made = writeQuestion(state, tx, ctx, question, { ...next, extras });
    if (!made.ok) return refuse("text_malformed");
    keepAct(state, tx, ctx, question.id, { did: "hunch_cleared", leg: leg.value, reason });
    tell(state, tx, question.id, "basis");
    return accept({ question: question.id, seen: seenAs(state, made.value) });
  });
}

/** Whether the record now earns what a hunch supposed: a connection of what it names to the question. */
async function isEvidenced(state: InquiryState, question: Question, leg: Leg): Promise<boolean> {
  const about = question.extras.about.map((one) => one.subject);
  const read = await new Reading(state).leg({ ...leg, stated: {} }, about, null, {
    audience: "team",
    credit: () => null,
    versionOf: standsOn,
  });
  // A leg on a finding takes that finding's strength, and what it says of the question is the member's to judge.
  return read.inherits !== null ? read.inherits.from !== "unread" : earningOf(read.connection).state === "earned";
}

// canon:2t8z0b — A standing "Hunches to clear" list sits where the work lives
export async function hunchesRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly version: string | null },
): Answer<{ readonly hunches: readonly C.HunchHeld[]; readonly whole: boolean }, C.QuestionUnknown | C.VersionUnknown> {
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  if (!isReadable(question, args.version)) return refuse("version_unknown");
  const look = new Look(await resolveChain(state, question, args.version), ctx);
  const { hunches, whole } = hunchesIn(look);
  return accept({
    hunches: hunches.flatMap(({ seen, ...one }) => (seen ? [one] : [])),
    whole: whole && look.whole,
  });
}

/** Whether a version is one that can be read: the live basis is, and no version expunged. */
export const isReadable = (question: Question, version: string | null): boolean =>
  version === null || heldOf(question, version)?.expunged === false;

/** Every hunch a chain leans on, with whether the call may see it, and whether everything beneath could be read. */
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
export function hunchesIn(look: Look): {
  readonly hunches: readonly (C.HunchHeld & { readonly seen: boolean })[];
  readonly whole: boolean;
} {
  const { findings, depth } = look.resolved;
  let whole = true;
  const hunches: (C.HunchHeld & { readonly seen: boolean })[] = [];
  for (const [id, { question, version, legs }] of findings) {
    const seen = look.legs(id);
    if ((depth.get(id) ?? 1) > 6) whole = false;
    legs.forEach(({ leg, key, read }, i) => {
      if (read.inherits?.from === "unread") whole = false;
      if (read.inherits?.from === "finding" && !findings.has(read.inherits.finding)) whole = false;
      if (!leg.hunch) return;
      const { by, at, note } = leg;
      hunches.push({ question: question.id, version, leg: key, by, at, note, seen: look.sees(id) && seen[i] === true });
    });
  }
  return { hunches, whole };
}

// ---- sets of reasons ----

type GroundsAsked = readonly C.GroundAsked[];
type Grouped = { readonly legs: readonly Leg[]; readonly grounds: readonly Ground[]; readonly drafts: Drafts };
type Drafts = Readonly<Record<string, DraftMark>>;

/** Puts legs into the sets of reasons a member asserts. A set as it stood keeps who asserted it and when; every other
 *  is theirs. `hidden` are the legs they may not see, which stay in a set kept, and are else needed by every one. */
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
export function grouped(
  state: InquiryState,
  ctx: CallContext,
  basis: { readonly legs: readonly Leg[]; readonly grounds: readonly Ground[]; readonly drafts: Drafts },
  asked: GroundsAsked,
  hidden: ReadonlySet<string>,
): Judged<Grouped, C.GroupingRefused | C.TextMalformed> {
  const labels = new Set<string>();
  const into = new Map<string, string>();
  const grounds: Ground[] = [];
  const drafts = new Map<string, DraftMark>();
  const at = state.instant();
  for (const { label, legs, statement, drafted } of asked) {
    if (!/^[\p{L}\p{M}\p{Nd} _-]{1,48}$/u.test(label) || label !== label.trim() || labels.has(label.normalize("NFC")))
      return refuse("ground_label_refused");
    labels.add(label.normalize("NFC"));
    const said = lineOrNull(statement, TEXT_MAX.statement);
    if (said === undefined) return refuse("text_malformed");
    for (const key of legs) {
      const leg = basis.legs.find((one) => legKey(one) === key);
      if (leg === undefined || hidden.has(key)) return refuse("leg_unknown");
      if (leg.role === "cuts_against") return refuse("cutting_leg_in_ground");
      if (into.has(key)) return refuse("leg_twice_grouped");
      into.set(key, label);
    }
    if (legs.length === 0) return refuse("ground_empty");
    const had = basis.grounds.find((one) => one.label === label);
    const before = basis.legs.filter((leg) => leg.ground === label).map(legKey);
    const wasSeen = before.filter((key) => !hidden.has(key));
    const isKept = had !== undefined && had.statement === said && sameSet(wasSeen, legs);
    if (isKept) for (const key of before) into.set(key, label);
    grounds.push(isKept ? had : { label, assertedBy: ctx.caller, at, statement: said });
    const mark = isKept ? ownOf(basis.drafts, label) : drafted;
    if (mark != null) drafts.set(label, mark);
  }
  return accept({
    legs: basis.legs.map((leg) => ({ ...leg, ground: into.get(legKey(leg)) ?? null })),
    grounds,
    drafts: Object.fromEntries(drafts),
  });
}
const sameSet = (one: readonly string[], other: readonly string[]): boolean =>
  one.length === other.length && one.every((key) => other.includes(key));

/** The legs of a basis a call may not see: the live one, or a version's. */
export const hiddenIn = (
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  version: string | null,
): ReadonlySet<string> => {
  const eyes = new Eyes(state, ctx);
  const event = startedBy(state, question.id);
  const legs = basisOf(question, version)?.legs ?? [];
  return new Set(legs.filter((leg) => !eyes.seesTarget(leg.target, event(version, legKey(leg)))).map(legKey));
};

// canon:31aev1 — A basis carries the relationship among its legs, not only the legs
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export async function groupRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly seen: string;
    readonly grounds: GroundsAsked;
    readonly reason: string | null;
  },
): Answer<
  C.QuestionJudged & { readonly before: C.StrengthShown; readonly after: C.StrengthShown },
  | ActRefused
  | C.QuestionDivided
  | C.QuestionMoved
  | C.InPublishedCase
  | C.GroupingRefused
  | C.RegroupingUnexplained
  | C.TextMalformed
> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const shown = async (question: Question) =>
    strengthShown(new Look(await resolveChain(state, question, null), ctx), question.id);
  const before = await shown(first.value);
  const done = await act(state, ctx, args.question, (tx, question): Judged<Question, GroupCodes> => {
    if (question.state === "divided") return refuse("question_divided");
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    if (isHeldByCase(state, question)) return refuse("in_published_case");
    const { extras, live } = question;
    const reason = lineOrNull(args.reason, TEXT_MAX.reason);
    if (reason === undefined) return refuse("text_malformed");
    if (reason === null && extras.structure !== null) return refuse("regrouping_unexplained");
    const hidden = hiddenIn(state, ctx, question, null);
    const next = grouped(state, ctx, { ...live, drafts: extras.grounds }, args.grounds, hidden);
    if (!next.ok) return next;
    const { legs, grounds, drafts } = next.value;
    const structure = { by: ctx.caller, at: state.instant() };
    const made = writeQuestion(state, tx, ctx, question, {
      ...question,
      live: { legs, grounds },
      extras: { ...extras, grounds: drafts, structure },
    });
    if (!made.ok) return refuse("text_malformed");
    keepAct(state, tx, ctx, question.id, { did: "legs_grouped", reason });
    tell(state, tx, question.id, "basis");
    return made;
  });
  if (!done.ok) return done;
  return accept({ question: done.value.id, seen: seenAs(state, done.value), before, after: await shown(done.value) });
}
type GroupCodes =
  | C.QuestionDivided
  | C.QuestionMoved
  | C.InPublishedCase
  | C.GroupingRefused
  | C.RegroupingUnexplained
  | C.TextMalformed;
