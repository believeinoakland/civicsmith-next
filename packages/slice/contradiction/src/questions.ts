// A candidate as a question: opened with both sides as its legs, explored one respect at a time, and concluded with
// what the conflict turned out to be, the resolution landing with the conclusion or not at all.
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { LegTarget } from "@civicsmith/slice-basis";
import { armCiting, concludeFor, type LegOpened, openFor, readVersion, readyLegs } from "@civicsmith/slice-citing";
import { cite } from "@civicsmith/slice-content";
import { type LegKey, type QuestionId, type SubjectAsked } from "@civicsmith/slice-inquiry";
import { basesHeld } from "@civicsmith/slice-question-reading";
import { mentionsOf, reportWrongResolution } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type ActRefused, actedOn } from "./acting.ts";
import { type Candidate, candidateSeen, isShown, type Said, standingOf } from "./candidate.ts";
import { isStoodOn, saidRead } from "./deciding.ts";
import { TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { shownOf } from "./reading.ts";
import { recommendedOn, respectsRead } from "./recommendations.ts";
import { respectsFor } from "./respects.ts";
import { Stated } from "./shown.ts";
import { isPlural, kindOf, otherName } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { actRefused, ContradictionState, positionRefused, runIn } from "./state.ts";
import { EXPLORED, TAKEN } from "./tables.ts";
import { lineOf, plain } from "./values.ts";
import { keepAct, openToAll } from "./write.ts";

const NAMES = ["a", "b"] as const;

// ---- taking one up ----

/** What a leg on a side rests on: an amount by the passage it was read from; `null` for one read from none. */
// canon:sxt8qr — What a leg may rest on, and nothing else
async function targetOf(eyes: Eyes, side: C.Side): Promise<LegTarget | null> {
  if ("claim" in side) return { kind: "inquiry", inquiry: side.claim.question };
  if ("conclusion" in side) return { kind: "inquiry", inquiry: side.conclusion.question };
  if ("passage" in side) return { kind: "content", ...side.passage };
  if ("rule" in side) return { kind: "standard", norm: side.rule.norm, portion: side.rule.portion };
  const from = eyes.readFrom(side.amount);
  if (from === null) return null;
  const { state, ctx } = eyes;
  const cited = await cite(state.given.contents, ctx, from.document, from.extent);
  return cited.ok ? { kind: "content", document: cited.value.document, address: cited.value.address } : null;
}

type TakeRefused =
  | ActRefused
  | C.CandidateClosed
  | C.SideNotHeld
  | PositionCode
  | C.TextMalformed
  | "subject_unknown"
  | "person_unacknowledged"
  | C.SideUncitable;
type Opened = { readonly question: QuestionId; readonly already: boolean };
type Taking = {
  readonly candidate: string;
  readonly around: C.SideName;
  readonly words: string;
  readonly drafted: DraftMark | null;
  readonly project: string | null;
  readonly about: readonly SubjectAsked[];
  readonly acknowledged: readonly string[];
  readonly limited: boolean;
};

/** The legs a question of a candidate opened with, each named as inquiry names it. */
function legsOpened(
  eyes: Eyes,
  question: QuestionId,
  targets: Readonly<Record<C.SideName, LegTarget>>,
  around: C.SideName,
) {
  const { state, ctx } = eyes;
  const bases = basesHeld(state.given.reading, ctx, question, null, 1);
  const legs = bases.ok ? (bases.value.items[0]?.legs ?? []) : [];
  const keyOf = (name: C.SideName): LegKey => {
    const role = name === around ? "supports" : "cuts_against";
    const leg = legs.find((one) => one.role === role && sameTarget(one.target, targets[name]));
    if (leg === undefined) throw new TypeError("contradiction: a question opened without the legs it was given");
    return leg.leg;
  };
  return { a: keyOf("a"), b: keyOf("b") };
}
const sameTarget = (one: LegTarget, other: LegTarget): boolean =>
  one.kind === other.kind &&
  Object.entries(other).every(([key, held]) => (one as Readonly<Record<string, unknown>>)[key] === held);

// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:76shbk — A contradiction in the world is one inquiry whose conclusion is the discrepancy
export async function takeUpRun(
  state: ContradictionState,
  ctx: CallContext,
  args: Taking,
  isAgain = false,
): Answer<Opened, TakeRefused> {
  type Fit = { readonly one: Candidate; readonly eyes: Eyes; readonly taken: QuestionId | null };
  const judge = (): Judged<Fit, TakeRefused> => {
    const on = actedOn(state, ctx, args.candidate);
    if (!on.ok) return on;
    const { eyes, one, standing } = on.value;
    if (standing.taken !== null) return accept({ one, eyes, taken: standing.taken.question });
    if (standing.state === "dismissed" || standing.state === "resolved") return refuse("candidate_closed");
    const gone = NAMES.filter((name) => !eyes.isHeld(one[name]));
    return gone.length > 0 ? refuseOf("side_not_held", gone) : accept({ one, eyes, taken: null });
  };
  const first = judge();
  if (!first.ok) return first;
  const { one, eyes, taken } = first.value;
  if (taken !== null) return accept({ question: taken, already: true });
  const position = positionRefused(state, ctx, args.project);
  if (position !== null) return refuse(position);
  if (lineOf(args.words, TEXT_MAX.question) === null) return refuse("text_malformed");

  const { around } = args;
  const project = args.project as Id<string> | null;
  const [a, b] = [await targetOf(eyes, one.a), await targetOf(eyes, one.b)];
  if (a === null || b === null)
    return refuseOf("side_uncitable", [...(a === null ? ["a"] : []), ...(b === null ? ["b"] : [])]);
  const targets = { a, b };
  const legs = NAMES.map(
    (name): LegOpened => ({
      target: targets[name],
      role: name === around ? "supports" : "cuts_against",
      // The note says which side it is by the letter alone: words are the member's to add.
      note: name.toUpperCase(),
      drafted: null,
      limited: args.limited,
    }),
  );
  const ready = await readyLegs(state.given.opener, ctx, project, legs);
  if (!ready.ok) {
    if (ready.code === "not_a_session" || ready.code === "capability_missing") return refuse(ready.code);
    if (isPosition(ready.code)) return refuse(ready.code);
    return refuseOf("side_uncitable", sidesRefused(ready));
  }

  const done = state.transact(ctx, (tx): Judged<Opened, TakeRefused> => {
    const again = judge();
    if (!again.ok) return again;
    if (again.value.taken !== null) return accept({ question: again.value.taken, already: true });
    const before = Number(state.row(sql`SELECT count(*) AS n FROM ${TAKEN} WHERE candidate = ${one.id}`)?.n);
    const opened = openFor(state.given.opener, tx, ctx, {
      words: args.words,
      drafted: args.drafted,
      project,
      about: plain<never>(args.about),
      acknowledged: args.acknowledged,
      // One set aside or divided since, or that the caller may not see, is not this one again.
      of: `${one.id} ${before + 1}`,
      surfaced: null,
      legs: ready.value,
      concludesItself: true,
    });
    if (!opened.ok) {
      const { code, items = [] } = opened;
      if (code === "subject_unknown" || code === "person_unacknowledged") return refuseOf(code, items);
      if (code === "text_malformed" || code === "not_a_session" || code === "capability_missing" || isPosition(code))
        return refuse(code);
      return refuse("side_uncitable");
    }
    const { question } = opened.value;
    const named = legsOpened(new Eyes(state, ctx), question, targets, around);
    runIn(
      tx,
      sql`INSERT INTO ${TAKEN} (candidate, question, by_actor, at, leg_a, leg_b) VALUES (${one.id}, ${question}, ${ctx.caller}, ${state.instant()}, ${named.a}, ${named.b})`,
    );
    keepAct(state, tx, ctx, one.id, { did: "taken_up", question });
    openToAll(tx, one);
    return accept({ question, already: false });
  });
  if (!done.ok && done.code === "side_uncitable") {
    // What a leg names moved since the legs were made ready: only making them ready tells which side it is.
    if (isAgain) throw new TypeError("contradiction: legs twice made ready were refused as the question opened");
    return takeUpRun(state, ctx, args, true);
  }
  if (done.ok) await armed(state);
  return done;
}
const isPosition = (code: string): code is PositionCode =>
  ["project_absent", "not_a_participant", "not_joined", "not_an_owner"].includes(code);
/** The sides whose legs were refused, each leg told by its place in the order given: as a fact, or among the items. */
const sidesRefused = ({ items = [], facts = [] }: OffendingItems): readonly string[] => {
  const told = facts.flatMap(({ name, value }) => (name === "place" ? [String(value)] : []));
  return (told.length > 0 ? told : items).map((place) => (place === "1" ? "b" : "a"));
};

// ---- a question opened of a candidate ----

type OfQuestion = {
  readonly eyes: Eyes;
  readonly one: Candidate;
  readonly question: QuestionId;
  readonly legs: { readonly a: LegKey; readonly b: LegKey };
};
/** The candidate a question was opened of, where the call sees the question and both sides. */
// canon:gmn2hs — A candidate is shown only to a member who may see both sides
function ofQuestion(eyes: Eyes, id: string): OfQuestion | null {
  const question = eyes.question(id);
  const row = question === null ? null : eyes.state.row(sql`SELECT * FROM ${TAKEN} WHERE question = ${question.id}`);
  const one = row === null ? null : candidateSeen(eyes, row.candidate);
  if (question === null || row === null || one === null) return null;
  return {
    eyes,
    one,
    question: question.id,
    legs: { a: String(row.leg_a) as LegKey, b: String(row.leg_b) as LegKey },
  };
}

/** Leaves the alarm armed at what this package's consumer wants, and those that read of the question that was written. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
async function armed({ given }: ContradictionState): Promise<void> {
  await arm(given.scheduler);
  await armCiting(given.citing);
}

/** The questions that explored a respect for a question, newest first, of those the call may see. */
const exploredFor = (eyes: Eyes, question: string, respect: C.Respect) =>
  eyes.state
    .rows(sql`SELECT child FROM ${EXPLORED} WHERE question = ${question} AND respect = ${respect} ORDER BY n DESC`)
    .flatMap(({ child }) => {
      const read = eyes.question(String(child));
      return read === null ? [] : [read];
    });

export async function exploreRun(
  state: ContradictionState,
  ctx: CallContext,
  args: Omit<Taking, "candidate" | "around" | "limited"> & { readonly question: string; readonly respect: C.Respect },
): Answer<
  Opened,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | C.NotAContradiction
  | C.RespectUnknown
  | PositionCode
  | C.TextMalformed
  | "subject_unknown"
  | "person_unacknowledged"
> {
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof exploreRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const of = ofQuestion(new Eyes(state, ctx), args.question);
    if (of === null) return refuse("not_a_contradiction");
    const { eyes, one, question } = of;
    if (!respectsFor(one.a, one.b).includes(args.respect)) return refuse("respect_unknown");
    const open = exploredFor(eyes, question, args.respect).find((each) => each.state === "open");
    if (open !== undefined) return accept({ question: open.id, already: true });
    const position = positionRefused(state, ctx, args.project);
    if (position !== null) return refuse(position);
    if (lineOf(args.words, TEXT_MAX.question) === null) return refuse("text_malformed");
    const before = state.row(
      sql`SELECT count(*) AS n FROM ${EXPLORED} WHERE question = ${question} AND respect = ${args.respect}`,
    );
    const opened = openFor(state.given.opener, tx, ctx, {
      words: args.words,
      drafted: args.drafted,
      project: args.project as Id<string> | null,
      about: plain<never>(args.about),
      acknowledged: args.acknowledged,
      of: `${question} ${args.respect} ${Number(before?.n) + 1}`,
      surfaced: null,
      legs: null,
      concludesItself: false,
    });
    if (!opened.ok) {
      const { code, items = [] } = opened;
      if (code === "subject_unknown" || code === "person_unacknowledged") return refuseOf(code, items);
      if (code === "text_malformed" || code === "not_a_session" || code === "capability_missing" || isPosition(code))
        return refuse(code);
      throw new TypeError(`contradiction: a question that explores a respect was refused (${code})`);
    }
    const child = opened.value.question;
    runIn(tx, sql`INSERT INTO ${EXPLORED} (question, respect, child) VALUES (${question}, ${args.respect}, ${child})`);
    return accept({ question: child, already: false });
  });
  if (done.ok) await armed(state);
  return done;
}

// ---- concluding ----

type Concluding = {
  readonly question: string;
  readonly seen: string;
  readonly version: string;
  readonly falsifier: { readonly stated: string } | { readonly none: true };
  readonly drafted: DraftMark | null;
  readonly acknowledged?: readonly string[];
  readonly limited?: boolean;
  readonly turnedOut: C.TurnedOut;
};

/** Whether a kind is one two such sides can turn out to be. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:537qee — Obligation against act is routed to the determination
// canon:5h32xe — A conflict of norms is explored by the canons that reconcile rules
function isFit(one: Candidate, turned: C.TurnedOut): boolean {
  const kinds = NAMES.map((name) => kindOf(one[name]));
  switch (turned.kind) {
    case "obligation_against_act":
      return kindOf(one[turned.obligation]) !== "amount" && kindOf(one[otherName(turned.obligation)]) !== "rule";
    case "conflict_of_norms":
      return !kinds.includes("amount");
    case "reversal":
      return !kinds.includes("rule");
    case "two_opinions":
      return !kinds.includes("rule") && !kinds.includes("amount");
    case "differ": {
      const through = one.joined?.through ?? null;
      const canBeWrong = (name: C.SideName): boolean =>
        "passage" in one[name] && through !== null && "entity" in through;
      return turned.wrongSubject.every(canBeWrong);
    }
    default:
      return true;
  }
}

/** What a leg of the version concluded on shows of a difference. */
const evidenceIn = (leg: LegKey, target: LegTarget): C.Evidence =>
  target.kind === "content"
    ? { passage: { document: target.document, address: target.address } }
    : target.kind === "inquiry"
      ? { question: target.inquiry }
      : { leg };

type ConcludeRefused =
  | C.NotAContradiction
  | C.KindUnfit
  | C.RespectUnknown
  | C.RecommendationUnknown
  | C.LegShowsNothing
  | C.NoWrongSide
  | C.TextMalformed;

type Turned = {
  readonly said: Said;
  readonly wrote: { readonly words: string | null; readonly a: string | null; readonly b: string | null };
  readonly shownBy: ReadonlyMap<C.Respect, readonly C.Evidence[]>;
};
/** What a conflict turned out to be, as it is kept, or why it cannot stand. */
function turnedRead(
  { eyes, one, legs }: OfQuestion,
  turned: C.TurnedOut,
  held: ReadonlyMap<string, LegTarget>,
): Judged<Turned, ConcludeRefused> {
  if (!isFit(one, turned)) return refuse("kind_unfit");
  const none = { shownBy: new Map(), wrote: { words: null, a: null, b: null } } as const;
  const turnedOut = turned.kind;
  switch (turned.kind) {
    case "differ": {
      const respects = respectsRead(eyes, one, turned.respects);
      if (!respects.ok) return respects;
      const shownBy = new Map<C.Respect, readonly C.Evidence[]>();
      const own = [held.get(legs.a), held.get(legs.b)];
      /** Whether a leg is one of the two sides, or rests on what one of them is. */
      const isSide = (leg: string, target: LegTarget): boolean =>
        leg === legs.a || leg === legs.b || own.some((side) => side !== undefined && sameTarget(side, target));
      const absent: string[] = [];
      for (const { respect, shownBy: named } of turned.respects)
        shownBy.set(
          respect,
          named.flatMap((leg) => {
            const target = held.get(leg);
            if (target !== undefined && !isSide(leg, target)) return [evidenceIn(leg as LegKey, target)];
            absent.push(leg);
            return [];
          }),
        );
      if (absent.length > 0) return refuseOf("leg_shows_nothing", absent);
      const said = saidRead(turned.said);
      if (said === undefined) return refuse("text_malformed");
      const recommended = recommendedOn(eyes, one).map(({ proposal }) => proposal);
      return accept({
        said: { turnedOut, respects: respects.value, recommended },
        wrote: { words: null, ...said },
        shownBy,
      });
    }
    case "two_opinions": {
      const said = saidRead(turned.said);
      if (said === undefined) return refuse("text_malformed");
      return accept({ ...none, said: { turnedOut }, wrote: { words: null, ...said } });
    }
    case "corrected": {
      if (isStoodOn(eyes.whole, one, turned.wrong)) return refuse("no_wrong_side");
      const reason = lineOf(turned.reason, TEXT_MAX.reason);
      if (reason === null) return refuse("text_malformed");
      const said = { turnedOut, wrong: turned.wrong, error: turned.error };
      return accept({ ...none, said, wrote: { ...none.wrote, words: reason } });
    }
    case "obligation_against_act":
      return accept({ ...none, said: { turnedOut, obligation: turned.obligation } });
    case "conflict_of_norms":
      return accept({ ...none, said: { turnedOut, reconciledBy: turned.reconciledBy } });
    default:
      return accept({ ...none, said: { turnedOut } });
  }
}

type Conclusion = Extract<ReturnType<typeof concludeFor>, { readonly ok: true }>["value"];
type ConcludeCode = Extract<ReturnType<typeof concludeFor>, { readonly ok: false }>["code"] | "person_unacknowledged";

// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export async function concludeRun(
  state: ContradictionState,
  ctx: CallContext,
  args: Concluding,
): Answer<
  { readonly candidate: C.CandidateId } & Conclusion,
  ArgumentsMalformed | ConcludeRefused | Exclude<ConcludeCode, "question_unknown" | "concluded_elsewhere">
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const first = ofQuestion(new Eyes(state, ctx), args.question);
  if (first === null) return refuse("not_a_contradiction");
  const { turnedOut, ...concluding } = args;
  // The version may be the member's own and not accepted yet, so its legs are read by the op that reads any.
  const { ops } = state.given;
  const read = await call(ops, ctx, readVersion, { question: first.question, version: args.version });
  const held = new Map<string, LegTarget>(
    read.ok ? read.value.basis.legs.map(({ leg, target }) => [leg, plain<never>(target)]) : [],
  );
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof concludeRun>> => {
    const of = ofQuestion(new Eyes(state, ctx), args.question);
    if (of === null) return refuse("not_a_contradiction");
    // A version that is not there is told of before what its legs show.
    const turned = read.ok ? turnedRead(of, turnedOut, held) : null;
    if (turned?.ok === false) return turned;
    const asked = { ...concluding, question: of.question };
    const concluded: Outcome<Conclusion, ConcludeCode, OffendingItems> = concludeFor(
      state.given.opener,
      tx,
      ctx,
      asked,
    );
    if (!concluded.ok) {
      const { ok: _, code, ...why } = concluded;
      if (code === "question_unknown" || code === "concluded_elsewhere") return refuse("not_a_contradiction");
      return refuse(code, why);
    }
    if (turned === null) throw new TypeError("contradiction: a question was concluded on a version it does not have");
    const { said, wrote, shownBy } = turned.value;
    // A difference that nothing shows is said, and resolves nothing.
    const isOpen = !isPlural(of.one.a, of.one.b) && [...shownBy.values()].some((given) => given.length === 0);
    keepAct(state, tx, ctx, of.one.id, {
      did: isOpen ? "said_to_differ" : "resolved_by_question",
      question: of.question,
      said,
      wrote,
      shownBy,
    });
    openToAll(tx, of.one);
    return accept({ candidate: of.one.id, ...concluded.value });
  });
  if (!done.ok) return done;
  if (turnedOut.kind === "differ") {
    const reason = reportReason(first.question, done.value.conclusion.claim);
    for (const name of new Set(turnedOut.wrongSubject)) await reportSubject(state, ctx, first.one, name, reason);
  }
  await armed(state);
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
  state: ContradictionState,
  ctx: CallContext,
  one: Candidate,
  name: C.SideName,
  reason: string,
): Promise<void> {
  const side = one[name];
  const through = one.joined?.through;
  if (!("passage" in side) || through === undefined || !("entity" in through)) return;
  const { document } = side.passage;
  const { entities, ops } = state.given;
  const found = mentionsOf(entities, ctx, document, through.entity as never, 500, "now");
  for (const { reference } of found.ok ? found.value.mentions : [])
    await call(ops, ctx, reportWrongResolution, { document, reference, entity: through.entity, reason });
}

// ---- reading one ----

// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export async function questionRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly question: string },
): Answer<
  {
    readonly candidate: C.CandidateShown;
    readonly legs: { readonly a: LegKey; readonly b: LegKey };
    readonly respects: readonly C.RespectLookedInto[];
  },
  ArgumentsMalformed | C.NotAContradiction
> {
  const of = ofQuestion(new Eyes(state, ctx), args.question);
  if (of === null) return refuse("not_a_contradiction");
  const { eyes, one, question, legs } = of;
  const standing = standingOf(eyes, one);
  const open = recommendedOn(eyes, one);
  // What a member said last stands beside the question, also while the question decides nothing yet.
  const said = standing.acts.find((act) => !act.undone && act.said.respects !== undefined) ?? null;
  const candidate = await shownOf(new Stated(eyes), one, standing);
  const { shown } =
    said === null || said.act === standing.decided?.act ? standing : { shown: isShown(eyes, one, said) };
  const respects = respectsFor(one.a, one.b).map((respect): C.RespectLookedInto => {
    const isSaid = said?.said.respects?.some((each) => each.respect === respect) === true;
    return {
      respect,
      recommended: open.flatMap(({ proposal, respects: named }) =>
        named.filter((each) => each.respect === respect).map(({ reason }) => ({ proposal, reason })),
      ),
      said: said === null || !isSaid ? null : { shown, by: said.by, at: said.at },
      explored: exploredFor(eyes, question, respect).map((each) => ({
        question: each.id,
        state: each.state,
        claim: each.conclusion?.claim ?? null,
      })),
    };
  });
  return accept({ candidate, legs, respects });
}

// canon:537qee — Obligation against act is routed to the determination
export async function contradictionOf(
  contradictions: C.Contradictions,
  ctx: CallContext,
  question: Id<string>,
): Promise<C.CandidateShown | null> {
  const state = ContradictionState.of(contradictions);
  const of = ofQuestion(new Eyes(state, ctx), question);
  return of === null ? null : shownOf(new Stated(of.eyes), of.one);
}
