// A question's life: concluded outside any project, reopened, set aside, and divided into the questions it is made of.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade, wholeRestriction } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import {
  compositionDigest,
  type Falsifier,
  type FalsifierMalformed,
  type FalsifierUnaccounted,
  type Leg,
  readFalsifier,
} from "@civicsmith/slice-basis";
import { stampLens } from "@civicsmith/slice-bias";
import type * as C from "../contract.ts";
import {
  type ActRefused,
  type Answer,
  act,
  actedOn,
  editionsIn,
  hasMoved,
  isHeldByCase,
  type Judged,
} from "./acting.ts";
import { isUntaken, makeQuestion, subjectsRead, warned } from "./asking.ts";
import { hiddenIn, isHunchHere, standingNow } from "./citing.ts";
import { drawingOn } from "./drawings.ts";
import { uncitableAgain } from "./judge.ts";
import { PARTS_MAX, TEXT_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import {
  type ConclusionHeld,
  isLimited,
  legKey,
  marksOf,
  type Question,
  questionOf,
  seenAs,
  type VersionHeld,
  versionOf,
} from "./question.ts";
import { stoodOf } from "./sight.ts";
import { type InquiryState, runIn } from "./state.ts";
import type { Stood } from "./stood.ts";
import { LEG, REMINDER, WAIT } from "./tables.ts";
import { lineOf } from "./values.ts";
import { asQuestion } from "./versions.ts";
import { keepAct, stoodKey, tell, writeQuestion } from "./write.ts";

// ---- concluding ----

export type Concluding = {
  readonly seen: string;
  readonly version: string;
  readonly falsifier: { readonly stated: string } | { readonly none: true };
  readonly drafted: DraftMark | null;
};
export type ConcludeCodes =
  | C.QuestionDivided
  | C.QuestionAside
  | C.QuestionMoved
  | C.ConclusionStands
  | C.ConcludedElsewhere
  | C.VersionUnknown
  | C.VersionNotAccepted
  | C.ClaimMissing
  | C.VersionLegless
  | C.LegUncitable
  | C.HunchUncleared
  | FalsifierUnaccounted
  | FalsifierMalformed
  | C.QuestionOver
  | C.TextMalformed;

/** Which package alone concludes a question, `null` where any member does. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export const concluderOf = ({ extras }: Question): string | null =>
  extras.origin.from === "package" && extras.origin.concludesItself ? extras.origin.package : null;

const isOwn = (
  ctx: CallContext,
  version: { readonly by: { readonly by: string; readonly member?: string } },
): boolean => version.by.by === "member" && version.by.member === ctx.caller;

/** Concludes a question on a version, adopting its claim word for word, in the transaction given. `by` is the package
 *  whose act it is, `null` for this one's. */
// canon:pz65rc — Concluding
// canon:bs97ph — A conclusion requires a claim and at least one leg
// canon:zfq540 — Claim and conclusion are never distinguished by how much evidence there is
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
export function concludeIn(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  question: Question,
  args: Concluding,
  by: string | null,
): Judged<Question, ConcludeCodes> {
  if (question.state === "divided") return refuse("question_divided");
  if (question.state === "deferred" || question.state === "dismissed") return refuse("question_aside");
  if (question.state === "concluded") return refuse("conclusion_stands");
  if (concluderOf(question) !== by) return refuse("concluded_elsewhere");
  if (hasMoved(state, question, args.seen)) return refuse("question_moved");
  const found = versionOf(question, args.version);
  if (found === null)
    return refuse(asQuestion(state, ctx, question, args.version) === null ? "version_unknown" : "version_not_accepted");
  const { version, held } = found;
  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  if (held.state !== "accepted" && !isOwn(ctx, version)) return refuse("version_not_accepted");
  if (version.claim === null) return refuse("claim_missing");
  if (version.legs.length === 0) return refuse("version_legless");
  // canon:crekvg — Clearing a hunch means the case still holds without it
  if (version.legs.some((leg) => !leg.hunch && isHunchHere(question, leg.target))) return refuse("hunch_uncleared");
  if (held.state !== "accepted") {
    const again = uncitableAgain(state, ctx, question, version.name, version.legs);
    if (!again.ok) return again;
  }
  const at = state.instant();
  const falsifier = falsifierRead(ctx, args.falsifier, at);
  if (!falsifier.ok) return falsifier;
  const { extras } = question;
  const moved = { by: ctx.caller, at, reason: null };
  const accepted: VersionHeld = held.state === "accepted" ? held : { ...held, state: "accepted", moved };
  const conclusion: ConclusionHeld = {
    version: version.name,
    digest: compositionDigest(version),
    claim: version.claim,
    falsifier: falsifier.value,
    drafted: args.drafted,
    applied: [],
    // canon:9b0gb8 — Every work product cites the manifest in force when it was made
    lens: stampLens(state.given.bias, ctx, null),
    by: ctx.caller,
    at,
  };
  const versions = { ...extras.versions, [version.name]: accepted };
  const next = { ...question, state: "concluded" as const, extras: { ...extras, versions, conclusion } };
  const made = writeQuestion(state, tx, ctx, question, next);
  if (!made.ok) return refuse("question_over");
  if (accepted !== held) {
    keepAct(state, tx, ctx, question.id, { did: "version_moved", version: version.name });
    tell(state, tx, question.id, "version", version.name);
  }
  endWaits(tx, question.id);
  keepAct(state, tx, ctx, question.id, { did: "concluded", version: version.name });
  tell(state, tx, question.id, "conclusion");
  return made;
}

// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
function falsifierRead(
  ctx: CallContext,
  given: Concluding["falsifier"],
  at: ConclusionHeld["at"],
): Outcome<Falsifier, FalsifierUnaccounted | FalsifierMalformed | C.TextMalformed> {
  if ("none" in given) return accept({ none: true, acceptedBy: ctx.caller, acceptedAt: at });
  if (given.stated.trim() === "") return refuse("falsifier_unaccounted");
  if (/[\r\n\u2028\u2029]/.test(given.stated.trim())) return refuse("falsifier_malformed");
  const stated = lineOf(given.stated, TEXT_MAX.falsifier);
  if (stated === null) return refuse("text_malformed");
  const read = readFalsifier({ stated });
  if (read.ok) return read;
  return refuse(read.code === "falsifier_unattributed" ? "falsifier_unaccounted" : read.code);
}

/** Every wait on a question ends as the question is concluded, set aside or divided, and each reminder of one with it. */
export function endWaits(tx: Transaction, question: string): void {
  runIn(tx, sql`DELETE FROM ${REMINDER} WHERE question = ${question}`);
  runIn(tx, sql`UPDATE ${WAIT} SET ended = 1 WHERE question = ${question}`);
}

/** A question's own conclusion as it was made. */
export function conclusionMade(question: Question): C.ConclusionMade | null {
  const { conclusion } = question.extras;
  if (question.state !== "concluded" || conclusion === null) return null;
  const found = versionOf(question, conclusion.version);
  // canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
  return { ...conclusion, adopted: found === null ? false : found.version.claim === conclusion.claim };
}

export async function concludeRun(
  state: InquiryState,
  ctx: CallContext,
  args: Concluding & { readonly question: string },
  conditions: (question: Question) => Promise<C.OwnConclusion["conditions"]>,
): Answer<C.QuestionJudged & { readonly conclusion: C.OwnConclusion }, ActRefused | ConcludeCodes> {
  const done = await act(state, ctx, args.question, (tx, question) => concludeIn(state, tx, ctx, question, args, null));
  if (!done.ok) return done;
  const conclusion = conclusionMade(done.value) as C.ConclusionMade;
  return accept({
    question: done.value.id,
    seen: seenAs(state, done.value),
    conclusion: { ...conclusion, conditions: await conditions(done.value) },
  });
}

// ---- reopening ----

// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export const reopenRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly seen: string;
    readonly reason: string;
    readonly acknowledged: readonly string[];
  },
): Answer<
  C.QuestionJudged,
  ActRefused | C.QuestionDivided | C.QuestionMoved | C.NothingToReopen | C.PersonUnacknowledged | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    const { state: stands, extras } = question;
    if (stands === "divided") return refuse("question_divided");
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    const isOpen = stands === "open" || stands === "surfaced";
    if (isOpen && !isHeldByCase(state, question)) return refuse("nothing_to_reopen");
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    // A question the machine raised and nobody took up is taken up by the member who sets it going again.
    const isTakenUp = isUntaken(question);
    // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
    if (isTakenUp) {
      const subjects = extras.about.map((one) => one.subject);
      const warn = warned(state, ctx, question.words, subjects, args.acknowledged);
      if (!warn.ok) return warn;
    }
    const next = {
      ...question,
      state: "open" as const,
      extras: {
        ...extras,
        conclusion: null,
        reopenedAt: state.instant(),
        askedBy: extras.askedBy ?? ctx.caller,
        takenUp: isTakenUp ? { by: ctx.caller, at: state.instant(), reworded: false } : extras.takenUp,
      },
    };
    const made = writeQuestion(state, tx, ctx, question, next);
    if (!made.ok) return refuse("text_malformed");
    keepAct(state, tx, ctx, question.id, { did: "reopened", reason });
    tell(state, tx, question.id, stands === "concluded" ? "conclusion" : "state");
    flagDependents(state, tx, ctx, question.id);
    return accept({ question: question.id, seen: seenAs(state, made.value) });
  });

// ---- what rests on it ----

/** The questions whose live basis or an accepted version rests on this one, that the call may see. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const restingQuestions = (state: InquiryState, ctx: CallContext, id: string): readonly Id<string>[] =>
  state
    .rows(
      sql`SELECT DISTINCT question FROM ${LEG} WHERE kind = 'inquiry' AND target = ${id} AND question <> ${id} AND stands IN ('live', 'accepted') ORDER BY question`,
    )
    .map((row) => String(row.question) as Id<string>)
    .filter((one) => questionOf(state, ctx, one) !== null);

/** Flags what rests on a question whose standing changed. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
function flagDependents(state: InquiryState, tx: Transaction, ctx: CallContext, id: Id<string>): void {
  const set = cascade(state.given.record, tx, ctx, { cause: "source_status", source: id });
  if (!set.ok) throw new TypeError(`inquiry: what rests on a question could not be flagged (${set.code})`);
}

// ---- setting aside ----

// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:z7fmf4 — A published finding cannot be set down
export const asideRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly seen: string;
    readonly to: "deferred" | "dismissed";
    readonly reason: string;
  },
): Answer<
  C.QuestionJudged,
  | ActRefused
  | C.QuestionDivided
  | C.QuestionMoved
  | C.StateUnchanged
  | C.ConclusionStands
  | C.DrawnOn
  | C.RestedOn
  | C.PublishedFinding
  | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    const { state: stands, id } = question;
    if (stands === "divided") return refuse("question_divided");
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    if (stands === args.to) return refuse("state_unchanged");
    if (editionsIn(state, id).length > 0) return refuse("published_finding");
    if (stands === "concluded") return refuse("conclusion_stands");
    const drawing = drawingOn(state, ctx, id);
    if (drawing.length > 0) return refuse("drawn_on", { items: drawing });
    const resting = restingQuestions(state, ctx, id);
    if (resting.length > 0) return refuse("rested_on", { items: resting });
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const made = writeQuestion(state, tx, ctx, question, { ...question, state: args.to });
    if (!made.ok) return made.code === "retirement_cited" ? refuse("rested_on") : refuse("text_malformed");
    endWaits(tx, id);
    keepAct(state, tx, ctx, id, { did: "set_aside", reason });
    tell(state, tx, id, "state");
    // A dismissal flags whoever the call may not see resting on it; a deferral retires nothing, and is told alike.
    if (args.to === "deferred") flagDependents(state, tx, ctx, id);
    return accept({ question: id, seen: seenAs(state, made.value) });
  });

// ---- dividing ----

type Divide = {
  readonly question: string;
  readonly seen: string;
  readonly reason: string;
  readonly parts: readonly C.PartAsked[];
  readonly acknowledged: readonly string[];
};

// canon:nk4zry — An inquiry can be divided into two or more
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export async function divideRun(
  state: InquiryState,
  ctx: CallContext,
  args: Divide,
): Answer<
  C.QuestionJudged & { readonly parts: readonly C.QuestionId[] },
  | ActRefused
  | C.QuestionDivided
  | C.QuestionAside
  | C.QuestionMoved
  | C.InPublishedCase
  | C.RestedOn
  | C.PartsMiscounted
  | C.PartLegless
  | C.LegUnknown
  | C.LegUnplaced
  | C.LegUncitable
  | C.SubjectUnknown
  | C.PersonUnacknowledged
  | C.TextMalformed
> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const before = stoodOf(state, first.value.id);
  const stood = new Map<string, Stood>();
  for (const leg of first.value.live.legs) {
    const key = legKey(leg);
    stood.set(key, await standingNow(state, first.value, leg, before(null, key)));
  }
  return act(state, ctx, args.question, (tx, question) => {
    const { state: stands, id, live, extras } = question;
    if (stands === "divided") return refuse("question_divided");
    if (stands === "deferred" || stands === "dismissed") return refuse("question_aside");
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    if (isHeldByCase(state, question)) return refuse("in_published_case");
    const resting = restingQuestions(state, ctx, id);
    if (resting.length > 0) return refuse("rested_on", { items: resting });
    if (args.parts.length < 2 || args.parts.length > PARTS_MAX) return refuse("parts_miscounted");
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const hidden = hiddenIn(state, ctx, question, null);
    const known = new Map(live.legs.map((leg) => [legKey(leg) as string, leg]));
    const placed = new Set(args.parts.flatMap((part) => part.legs));
    for (const key of placed) if (!known.has(key) || hidden.has(key)) return refuse("leg_unknown");
    if (args.parts.some((part) => part.legs.length === 0)) return refuse("part_legless");
    // One the member may not see is told of by the code alone, since they can place it nowhere.
    if ([...known.keys()].some((key) => !placed.has(key))) return refuse("leg_unplaced");
    const again = uncitableAgain(state, ctx, question, null, live.legs);
    if (!again.ok) return again;
    const limitedTo = isLimited(question) ? wholeRestriction(state.given.record, id) : null;
    const read = [];
    for (const part of args.parts) {
      const words = lineOf(part.question, TEXT_MAX.question);
      if (words === null) return refuse("text_malformed");
      const about = subjectsRead(state, ctx, part.about, limitedTo);
      if (!about.ok) return about;
      const warn = warned(state, ctx, words, about.value, args.acknowledged);
      if (!warn.ok) return warn;
      const legs = [...new Set(part.legs)].map((key) => ({ ...(known.get(key) as Leg), ground: null }));
      read.push({ words, about: about.value, legs, drafted: part.drafted });
    }
    const parts = read.map(
      ({ words, about, legs, drafted }) =>
        makeQuestion(state, tx, ctx, {
          words,
          state: "open",
          drafted,
          origin: { from: "division", parent: id },
          askedBy: extras.askedBy ?? ctx.caller,
          about,
          limitedTo,
          project: null,
          // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
          legs: legs.map((leg) => ({ leg, marks: marksOf(question, null, legKey(leg)) })),
          stood: new Map(
            legs.flatMap((leg) => {
              const one = stood.get(legKey(leg));
              return one === undefined ? [] : [[stoodKey(null, legKey(leg)), one]];
            }),
          ),
        }).id,
    );
    const next = {
      ...question,
      state: "divided" as const,
      extras: {
        ...extras,
        conclusion: null,
        dividedInto: parts,
        placed: Object.fromEntries(
          [...known.keys()].map((key) => [key, parts.filter((_, i) => args.parts[i]?.legs.includes(key))]),
        ),
      },
    };
    const made = writeQuestion(state, tx, ctx, question, next);
    if (!made.ok) return made.code === "retirement_cited" ? refuse("rested_on") : refuse("text_malformed");
    endWaits(tx, id);
    keepAct(state, tx, ctx, id, { did: "divided", reason });
    tell(state, tx, id, "state");
    return accept({ question: id, seen: seenAs(state, made.value), parts });
  });
}
