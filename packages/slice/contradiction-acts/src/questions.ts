// A candidate as a question: opened with both sides as its legs, explored one respect at a time, and concluded with
// what the conflict turned out to be, the resolution landing with the conclusion or not at all.
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { LegTarget } from "@civicsmith/slice-basis";
import { concludeFor, type LegOpened, openFor, readVersion, readyLegs } from "@civicsmith/slice-citing";
import { cite, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import {
  type ActToKeep,
  type CandidateId,
  type CandidateShown,
  type CandidateToActOn,
  candidateToActOn,
  type Evidence,
  keepAct,
  type Respect,
  type Side,
  type SideName,
  type TextMalformed,
  takenUpAs,
} from "@civicsmith/slice-contradiction";
import type {
  LegKey,
  PersonUnacknowledged,
  Question,
  QuestionId,
  SubjectAsked,
  SubjectUnknown,
} from "@civicsmith/slice-inquiry";
import { questionOf } from "@civicsmith/slice-inquiry";
import { basesHeld } from "@civicsmith/slice-question-reading";
import { mentionsOf, reportWrongResolution } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type ActRefused, actedOn, areHeld, shownNow } from "./acting.ts";
import { isStoodOn } from "./deciding.ts";
import { type Answer, accept, factsOf, type Judged, passOn, refuse, refuseRespects, refuseSides } from "./outcome.ts";
import { readFrom } from "./reads.ts";
import { respectsRead } from "./recommendations.ts";
import { respectsFor } from "./respects.ts";
import { kindOf, NAMES, otherName } from "./sides.ts";
import { ActsState, actRefused, positionRefused, runIn } from "./state.ts";
import { EXPLORED, EXPLORED_BY } from "./tables.ts";
import { plain } from "./values.ts";

type Legs = NonNullable<CandidateToActOn["takenUp"]>["legs"];
type Opened = { readonly question: QuestionId; readonly already: boolean };
type Opening = {
  readonly words: string;
  readonly drafted: DraftMark | null;
  readonly project: string | null;
  readonly about: readonly SubjectAsked[];
  readonly acknowledged: readonly string[];
};
type OpenRefused =
  NotASession | CapabilityMissing | PositionCode | TextMalformed | SubjectUnknown | PersonUnacknowledged;
const OPEN_REFUSED: ReadonlySet<string> = new Set<OpenRefused>([
  "not_a_session",
  "capability_missing",
  "project_absent",
  "not_a_participant",
  "not_joined",
  "not_an_owner",
  "text_malformed",
  "subject_unknown",
  "person_unacknowledged",
]);
/** Whether opening a question was refused for what the member asked, and not for what a leg names. */
const isAsked = (code: string): code is OpenRefused => OPEN_REFUSED.has(code);

// ---- taking one up ----

/** What a leg on a side rests on: an amount by the passage it was read from; `null` for one read from none. */
// canon:sxt8qr — What a leg may rest on, and nothing else
async function targetOf(state: ActsState, ctx: CallContext, side: Side): Promise<LegTarget | null> {
  if ("claim" in side) return { kind: "inquiry", inquiry: side.claim.question };
  if ("conclusion" in side) return { kind: "inquiry", inquiry: side.conclusion.question };
  if ("passage" in side) return { kind: "content", ...side.passage };
  if ("rule" in side) return { kind: "standard", norm: side.rule.norm, portion: side.rule.portion };
  const from = readFrom(state, ctx, side.amount);
  if (from === null) return null;
  const cited = await cite(state.given.contents, ctx, from.document, plain(from.extent));
  return cited.ok ? { kind: "content", document: cited.value.document, address: cited.value.address } : null;
}

const sameTarget = (one: LegTarget, other: LegTarget): boolean =>
  one.kind === other.kind &&
  Object.entries(other).every(([key, held]) => (one as Readonly<Record<string, unknown>>)[key] === held);
const roleOf = (name: SideName, around: SideName) => (name === around ? "supports" : "cuts_against");

/** The legs a question of a candidate opened with, each named as inquiry names it. */
function legsOpened(
  state: ActsState,
  ctx: CallContext,
  question: QuestionId,
  targets: Readonly<Record<SideName, LegTarget>>,
  around: SideName,
): Legs {
  const bases = basesHeld(state.given.reading, ctx, question, null, 1);
  const legs = bases.ok ? (bases.value.items[0]?.legs ?? []) : [];
  const keyOf = (name: SideName): LegKey => {
    const leg = legs.find((one) => one.role === roleOf(name, around) && sameTarget(one.target, targets[name]));
    if (leg === undefined) throw new TypeError("contradiction-acts: a question opened without the legs it was given");
    return leg.leg;
  };
  return { a: keyOf("a"), b: keyOf("b") };
}

type TakeRefused =
  | ActRefused
  | C.CandidateClosed
  | C.SideNotHeld
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged
  | C.SideUncitable;
type Taking = Opening & { readonly candidate: string; readonly around: SideName; readonly limited: boolean };

// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:76shbk — A contradiction in the world is one inquiry whose conclusion is the discrepancy
export async function takeUpRun(
  state: ActsState,
  ctx: CallContext,
  args: Taking,
  isAgain = false,
): Answer<Opened, TakeRefused> {
  const { given } = state;
  /** The candidate as it may be taken up, or the question it was taken up as already. */
  const judge = (): Judged<CandidateToActOn, TakeRefused> => {
    const on = actedOn(state, ctx, args.candidate);
    if (!on.ok || on.value.takenUp !== null) return on;
    if (on.value.state === "dismissed" || on.value.state === "resolved") return refuse("candidate_closed");
    const held = areHeld(on.value);
    return held.ok ? on : held;
  };
  const first = judge();
  if (!first.ok) return first;
  const one = first.value;
  if (one.takenUp !== null) return accept({ question: one.takenUp.question, already: true });
  const position = positionRefused(state, ctx, args.project);
  if (position !== null) return refuse(position);

  const { around } = args;
  const project = args.project as Id<string> | null;
  const [a, b] = [await targetOf(state, ctx, one.a.side), await targetOf(state, ctx, one.b.side)];
  if (a === null || b === null)
    return refuseSides(
      "side_uncitable",
      NAMES.filter((name) => (name === "a" ? a : b) === null),
    );
  const targets = { a, b };
  const legs = NAMES.map(
    (name): LegOpened => ({
      target: targets[name],
      role: roleOf(name, around),
      // Nothing is written there for the member, who wrote nothing: which side it is, the candidate keeps.
      // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
      note: null,
      drafted: null,
      limited: args.limited,
    }),
  );
  const ready = await readyLegs(given.opener, ctx, project, legs);
  if (!ready.ok) {
    const { code } = ready;
    return isAsked(code) && code !== "text_malformed" ? passOn(code, ready) : uncitable(ready);
  }

  const done = state.transact(ctx, (tx): Judged<Opened, TakeRefused> => {
    const again = judge();
    if (!again.ok) return again;
    const { candidate, takenUp, timesTakenUp } = again.value;
    if (takenUp !== null) return accept({ question: takenUp.question, already: true });
    const opened = openFor(given.opener, tx, ctx, {
      words: args.words,
      drafted: args.drafted,
      project,
      about: plain<never>(args.about),
      acknowledged: args.acknowledged,
      // One set aside or divided since, or that the caller may not see, is not this one again.
      of: `${candidate} ${timesTakenUp + 1}`,
      surfaced: null,
      legs: ready.value,
      concludesItself: true,
    });
    if (!opened.ok) return isAsked(opened.code) ? passOn(opened.code, opened) : refuse("side_uncitable");
    const { question } = opened.value;
    const as = { question, legs: legsOpened(state, ctx, question, targets, around) };
    const taken = takenUpAs(given.acting, tx, ctx, candidate, as);
    return taken.ok ? accept({ question, already: false }) : refuse(taken.code);
  });
  if (!done.ok && done.code === "side_uncitable") {
    // What a leg names moved since the legs were made ready: only making them ready tells which side it is.
    if (isAgain) throw new TypeError("contradiction-acts: legs twice made ready were refused as the question opened");
    return takeUpRun(state, ctx, args, true);
  }
  if (done.ok) await state.armed(true);
  return done;
}
/** The refusal of a side that cannot be a leg, by the leg's place in the order given, with whatever else was told. */
// canon:sxt8qr — What a leg may rest on, and nothing else
function uncitable(refused: OffendingItems): Judged<never, C.SideUncitable> {
  const { items, heldFor, outside, facts = [] } = refused;
  const sides = facts.flatMap(({ name, value }): readonly SideName[] =>
    name === "place" ? [value === 1 || value === "1" ? "b" : "a"] : [],
  );
  return refuse("side_uncitable", {
    ...(items === undefined ? {} : { items }),
    ...(heldFor === undefined ? {} : { heldFor }),
    ...(outside === undefined ? {} : { outside }),
    facts: [...factsOf("side", sides), ...facts.filter(({ name }) => name !== "place")],
  });
}

// ---- a question opened of a candidate ----

/** The questions that explored a respect for a question, newest first, of those the call may see. */
const exploredFor = (state: ActsState, ctx: CallContext, question: string, respect: Respect): readonly Question[] =>
  state
    .rows(
      sql`SELECT b.child FROM ${EXPLORED} e JOIN ${EXPLORED_BY} b ON b.n = e.n WHERE e.question = ${question} AND e.respect = ${respect} ORDER BY e.n DESC`,
    )
    .flatMap(({ child }) => {
      const read = questionOf(state.given.inquiries, ctx, child);
      return read.ok ? [read.value] : [];
    });

export async function exploreRun(
  state: ActsState,
  ctx: CallContext,
  args: Opening & { readonly question: string; readonly respect: Respect },
): Answer<
  Opened,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | C.NotAContradiction
  | C.RespectUnknown
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged
> {
  const { given } = state;
  const { question, respect } = args;
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof exploreRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = candidateToActOn(given.acting, ctx, { question });
    if (one === null) return refuse("not_a_contradiction");
    if (!respectsFor(one.a.side, one.b.side).includes(respect)) return refuseRespects("respect_unknown", [respect]);
    const open = exploredFor(state, ctx, question, respect).find((each) => each.state === "open");
    if (open !== undefined) return accept({ question: open.id, already: true });
    const position = positionRefused(state, ctx, args.project);
    if (position !== null) return refuse(position);
    // Above the numbers of both tables, since a purge may leave the row of one without that of the other.
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${EXPLORED} (n, question, respect) SELECT 1 + max(coalesce((SELECT max(n) FROM ${EXPLORED}), 0), coalesce((SELECT max(n) FROM ${EXPLORED_BY}), 0)), ${question}, ${respect} RETURNING n`,
    );
    const n = Number(row?.n);
    const opened = openFor(given.opener, tx, ctx, {
      words: args.words,
      drafted: args.drafted,
      project: args.project as Id<string> | null,
      about: plain<never>(args.about),
      acknowledged: args.acknowledged,
      of: `${question} ${respect} ${n}`,
      surfaced: null,
      legs: null,
      concludesItself: false,
    });
    if (!opened.ok) {
      if (isAsked(opened.code)) return passOn(opened.code, opened);
      throw new TypeError(`contradiction-acts: a question that explores a respect was refused (${opened.code})`);
    }
    const { question: child } = opened.value;
    runIn(tx, sql`INSERT INTO ${EXPLORED_BY} (n, child) VALUES (${n}, ${child})`);
    return accept({ question: child, already: false });
  });
  if (done.ok) await state.armed(true);
  return done;
}

// ---- concluding ----

type Concluding = {
  readonly question: string;
  readonly seen: string;
  readonly version: string;
  readonly falsifier: { readonly stated: string } | { readonly none: true };
  readonly drafted: DraftMark | null;
  readonly againstOffice?: unknown;
  readonly acknowledged?: readonly string[];
  readonly limited?: boolean;
  readonly turnedOut: C.TurnedOut;
};

/** Whether a kind is one two such sides can turn out to be. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:537qee — Obligation against act is routed to the determination
// canon:5h32xe — A conflict of norms is explored by the canons that reconcile rules
function isFit(one: CandidateToActOn, turned: C.TurnedOut): boolean {
  const kinds = NAMES.map((name) => kindOf(one[name].side));
  switch (turned.kind) {
    case "obligation_against_act":
      return (
        kindOf(one[turned.obligation].side) !== "amount" && kindOf(one[otherName(turned.obligation)].side) !== "rule"
      );
    case "conflict_of_norms":
      return !kinds.includes("amount");
    case "reversal":
      return !kinds.includes("rule");
    case "two_opinions":
      return !kinds.includes("rule") && !kinds.includes("amount");
    case "differ": {
      const isThroughEntity = one.joined !== null && "entity" in one.joined.through;
      return turned.wrongSubject.every((name) => "passage" in one[name].side && isThroughEntity);
    }
    default:
      return true;
  }
}

/** What a leg of the version concluded on shows of a difference. */
const evidenceIn = (leg: LegKey, target: LegTarget): Evidence =>
  target.kind === "content"
    ? { passage: { document: target.document, address: target.address } }
    : target.kind === "inquiry"
      ? { question: target.inquiry }
      : { leg };

/** Whether a source may say in the very passage that it differs so from another. */
const isSaidInPlace = (respect: Respect): boolean => respect === "standing" || respect === "time_or_occasion";

/** Every text a member says of a conflict as they conclude it: beside either side, or why one is wrong. */
const saidOf = (turned: C.TurnedOut): readonly string[] =>
  "said" in turned
    ? [turned.said.a, turned.said.b].filter((one) => one !== null)
    : turned.kind === "corrected"
      ? [turned.reason]
      : [];

type ConcludeRefused =
  | C.NotAContradiction
  | C.KindUnfit
  | C.RespectUnknown
  | C.RecommendationUnknown
  | C.LegShowsNothing
  | C.NoWrongSide
  | TextMalformed;
type TurnedOutKept = Extract<ActToKeep, { readonly did: "resolved_by_question" }>["turnedOut"];

/** What a conflict turned out to be, as it is kept, or why it cannot stand. */
function turnedRead(
  one: CandidateToActOn,
  legs: Legs,
  turned: C.TurnedOut,
  held: ReadonlyMap<string, LegTarget>,
  isHeld: (passage: PieceNamed) => boolean,
): Judged<TurnedOutKept, ConcludeRefused> {
  if (!isFit(one, turned)) return refuse("kind_unfit");
  if (turned.kind === "corrected") return isStoodOn(one, turned.wrong) ? refuse("no_wrong_side") : accept(turned);
  if (turned.kind !== "differ") return accept(turned);
  const respects = respectsRead(one, turned.respects);
  if (!respects.ok) return respects;
  const own = [held.get(legs.a), held.get(legs.b)];
  /** Whether a leg is one of the two sides, or rests on what one of them is. */
  const isSide = (leg: string, target: LegTarget): boolean =>
    leg === legs.a || leg === legs.b || own.some((side) => side !== undefined && sameTarget(side, target));
  const absent: string[] = [];
  // A passage of a letter's old file is held no more, and shows nothing.
  const isThere = (target: LegTarget): boolean => target.kind !== "content" || isHeld(target);
  const kept = respects.value.map(({ respect, accepted, shownBy }) => ({
    respect,
    accepted,
    shownBy: shownBy.flatMap((leg): readonly Evidence[] => {
      const target = held.get(leg);
      if (target !== undefined && isThere(target) && (isSaidInPlace(respect) || !isSide(leg, target)))
        return [evidenceIn(leg as LegKey, target)];
      absent.push(leg);
      return [];
    }),
  }));
  if (absent.length > 0)
    return refuse("leg_shows_nothing", { facts: absent.map((leg) => ({ name: "leg", value: leg })) });
  return accept({ kind: "differ", respects: kept, said: turned.said });
}

type Conclusion = Extract<ReturnType<typeof concludeFor>, { readonly ok: true }>["value"];
type ConcludeCode = Extract<ReturnType<typeof concludeFor>, { readonly ok: false }>["code"];

// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export async function concludeRun(
  state: ActsState,
  ctx: CallContext,
  args: Concluding,
): Answer<
  { readonly candidate: CandidateId } & Conclusion,
  ArgumentsMalformed | ConcludeRefused | Exclude<ConcludeCode, "question_unknown" | "concluded_elsewhere">
> {
  const { given } = state;
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { turnedOut, againstOffice: _, ...said } = args;
  const concluding = { ...said, beside: saidOf(turnedOut) };
  const of = { question: args.question };
  const one = candidateToActOn(given.acting, ctx, of);
  if (one === null || one.takenUp === null) return refuse("not_a_contradiction");
  const { question } = one.takenUp;
  // The version may be the member's own and not accepted yet, so its legs are read by the op that reads any.
  const read = await call(given.ops, ctx, readVersion, { question, version: args.version });
  const held = new Map<string, LegTarget>(
    read.ok ? read.value.basis.legs.map(({ leg, target }) => [leg, plain<never>(target)]) : [],
  );
  const isHeld = (passage: PieceNamed) => contentNamed(given.contents, given.whole(), [passage])[0] !== null;
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof concludeRun>> => {
    const now = candidateToActOn(given.acting, ctx, of);
    if (now === null || now.takenUp === null) return refuse("not_a_contradiction");
    // A version that is not there is told of before what its legs show.
    const turned = read.ok ? turnedRead(now, now.takenUp.legs, turnedOut, held, isHeld) : null;
    if (turned?.ok === false) return turned;
    const concluded = concludeFor(given.opener, tx, ctx, { ...concluding, question });
    if (!concluded.ok) {
      const { code } = concluded;
      if (code === "question_unknown" || code === "concluded_elsewhere") return refuse("not_a_contradiction");
      return passOn(code, concluded);
    }
    if (turned === null)
      throw new TypeError("contradiction-acts: a question was concluded on a version it does not have");
    const { candidate } = now;
    const act: ActToKeep = { did: "resolved_by_question", question, turnedOut: turned.value };
    const kept = keepAct(given.acting, tx, ctx, candidate, act);
    if (kept.ok) return accept({ candidate, ...concluded.value });
    if (kept.code === "evidence_gone") return refuse("leg_shows_nothing");
    return kept.code === "text_malformed" ? passOn(kept.code, kept) : refuse("not_a_contradiction");
  });
  if (!done.ok) return done;
  if (turnedOut.kind === "differ") {
    const reason = reportReason(question, done.value.conclusion.claim);
    for (const name of new Set(turnedOut.wrongSubject)) await reportSubject(state, ctx, one, name, reason);
  }
  await state.armed(true);
  return done;
}

/** What a wrong subject is reported with: the claim concluded, or the question it stands in where the claim begins with a
 *  web address, since `substrate/entities` takes no such reason: nothing could cut it there later. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
const reportReason = (question: string, claim: string): string =>
  beginsWithAddress(claim) ? `The conclusion of the question ${question} says why.` : claim;

/** Reports, as the member's, that a document was taken to name what the two were joined through and does not. */
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
async function reportSubject(
  state: ActsState,
  ctx: CallContext,
  one: CandidateToActOn,
  name: SideName,
  reason: string,
): Promise<void> {
  const { side } = one[name];
  if (!("passage" in side) || one.joined === null || !("entity" in one.joined.through)) return;
  const { document } = side.passage;
  const { entity } = one.joined.through;
  const { entities, ops } = state.given;
  const found = mentionsOf(entities, ctx, document, entity, 500, "now");
  for (const { reference } of found.ok ? found.value.mentions : [])
    await call(ops, ctx, reportWrongResolution, { document, reference, entity, reason });
}

// ---- reading one ----

// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export async function questionRun(
  state: ActsState,
  ctx: CallContext,
  { question }: { readonly question: string },
): Answer<
  { readonly candidate: CandidateShown; readonly legs: Legs; readonly respects: readonly C.RespectLookedInto[] },
  ArgumentsMalformed | C.NotAContradiction
> {
  const one = candidateToActOn(state.given.acting, ctx, { question });
  if (one === null || one.takenUp === null) return refuse("not_a_contradiction");
  const respects = respectsFor(one.a.side, one.b.side).map((respect): C.RespectLookedInto => {
    // What a member said stands beside the respect also once it was undone, since the respect was looked into; one that
    // stands goes before.
    const named = one.differences.filter((each) => each.respects.some((had) => had.respect === respect));
    const said = named.find(({ undone }) => !undone) ?? named[0] ?? null;
    return {
      respect,
      recommended: one.recommended.flatMap(({ proposal, respects: named }) =>
        named.filter((each) => each.respect === respect).map(({ reason }) => ({ proposal, reason })),
      ),
      said: said === null ? null : { shown: said.shown, by: said.by, at: said.at },
      explored: exploredFor(state, ctx, question, respect).map((each) => ({
        question: each.id,
        state: each.state,
        words: each.words,
        claim: each.conclusion?.claim ?? null,
      })),
    };
  });
  return accept({ candidate: await shownNow(state, ctx, one.candidate), legs: one.takenUp.legs, respects });
}

// canon:537qee — Obligation against act is routed to the determination
export async function contradictionOf(
  acts: C.ContradictionActs,
  ctx: CallContext,
  question: Id<string>,
): Promise<CandidateShown | null> {
  const state = ActsState.of(acts);
  const one = candidateToActOn(state.given.acting, ctx, { question });
  return one === null ? null : shownNow(state, ctx, one.candidate);
}
