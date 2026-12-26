// The three acts by which a member judges: making a determination, making another in its place, and looking at one again.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { acting, actOn, makeDetermination, onRecord } from "./acts.ts";
import { renewBundle } from "./bundles.ts";
import { leftByLook } from "./changed.ts";
import { copiesAtLook, piecesOfOwn } from "./copies.ts";
import { tellCures } from "./cures.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { EFFECTS } from "./effects.ts";
import { allOf, type Pieces } from "./evidence.ts";
import { actingIn, determinationSeen, type Eyes, wholeEyes } from "./eyes.ts";
import { takeEditions } from "./feed.ts";
import { figureName, figurePin } from "./figures.ts";
import { findingNow, judgeFinding, pinAnew } from "./findings.ts";
import { leftUnderFlag, settleFlag } from "./flags.ts";
import type { FindingJudged } from "./forms.ts";
import {
  eachOnce,
  findingFallen,
  judgeAct,
  judgeStated,
  prepare,
  type Rests,
  restNow,
  type StatedNow,
  tooMany,
} from "./judging.ts";
import { type DeterminationKept, keepStood, latestLook, lineOf, restsAt } from "./kept.ts";
import { actDay, normRefused } from "./norms.ts";
import { wholeShown } from "./reading.ts";
import { findingKey, findingNamed, isOurs, sameAct } from "./spelling.ts";
import { harmReadUnder, stoodNow } from "./standing.ts";
import { idOf, type State } from "./state.ts";
import { figuresOf, seenHolds } from "./stirred.ts";
import {
  accept,
  either,
  evidence,
  listOf,
  number,
  oneOf,
  orNull,
  parser,
  piece,
  refuse,
  row,
  shape,
  text,
  wording,
} from "./values.ts";
import { type Texts, textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;

// ---- the ops ----

const finding = either(
  shape({ from: oneOf("published"), case: text, edition: number, finding: text }),
  shape({ from: oneOf("held"), preparation: text, finding: text }),
  shape({ from: oneOf("accepted"), imported: text, edition: number, finding: text }),
);
const STATES = {
  act: shape({ event: text, office: text, shownBy: listOf(piece) }),
  findings: listOf(finding),
  norms: listOf(
    shape({
      norm: text,
      portion: orNull(text),
      outcome: oneOf("compliant", "noncompliant", "unclear"),
      rows: listOf(row),
      questions: listOf(either(shape({ question: text }), shape({ ask: wording, acknowledged: listOf(text) }))),
    }),
  ),
  cause: orNull(shape({ says: wording, shownBy: listOf(evidence) })),
  comparison: orNull(text),
} as const;
export const PARSE = {
  determine: parser<ArgsOf<typeof C.determine>>({ project: text, ...STATES }),
  supersede: parser<ArgsOf<typeof C.supersede>>({ determination: text, by: shape(STATES), reason: wording }),
  reevaluate: parser<ArgsOf<typeof C.reevaluate>>({
    determination: text,
    seen: text,
    findings: orNull(listOf(finding)),
    reason: wording,
  }),
};
export const determine: typeof C.determine = act("determine", PARSE.determine, "reasoned");
export const supersede: typeof C.supersede = act("supersede_determination", PARSE.supersede, "reasoned");
export const reevaluate: typeof C.reevaluate = act("reevaluate_determination", PARSE.reevaluate, "reasoned");

// ---- making one ----

/** Records what was judged in this transaction, with what stands of all it names as it does so. */
function recorded(
  eyes: Eyes,
  tx: Transaction,
  { stated, rests, texts }: StatedNow,
  pieces: Pieces,
  inPlaceOf: DeterminationKept | null,
): C.DeterminationId {
  const { state } = eyes;
  const whole = wholeEyes(state, eyes.project);
  // What the one before it left to be told to others is told of this one too.
  const left = inPlaceOf === null ? [] : leftByLook(eyes, whole, inPlaceOf, stated.norms);
  const pinned = [...stoodNow(state, tx, stated, rests), ...left, ...pieces.pinsOf(piecesOfOwn(stated))];
  const stood = (names: ReadonlySet<string>) =>
    inPlaceOf === null ? pinned : [...pinned, ...leftUnderFlag(eyes, whole, inPlaceOf.determination, names)];
  return makeDetermination(state, tx, eyes, stated, { texts, rests, stood, inPlaceOf });
}

// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:h7kqz5 — A determination is always made by a member of the team itself
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
export const runDetermine: RunOf<typeof C.determine> = (state, ctx, { project, ...asked }) =>
  acting(
    state,
    ctx,
    () => actingIn(state, ctx, project),
    (eyes) => prepare(eyes, asked),
    (tx, eyes, prepared) => {
      const judgedAct = judgeAct(eyes, asked.act);
      if (!judgedAct.ok) return judgedAct;
      const judged = judgeStated(eyes, tx, judgedAct.value, asked, prepared, null);
      return judged.ok ? accept({ determination: recorded(eyes, tx, judged.value, prepared.pieces, null) }) : judged;
    },
  );

// ---- one that stands ----

type OnRefused = C.DeterminationUnknown | C.DeterminationSuperseded;
/** The determination an act is on, which nothing took the place of; or the newest, which it is made on instead. */
function onNewest(state: State, ctx: CallContext, asked: string) {
  const on = onRecord(state, ctx, determinationSeen(state, ctx, asked), "determination_unknown");
  if (!on.ok) return on;
  const newest = lineOf(state, on.value.kept.line).at(-1)?.determination ?? on.value.kept.determination;
  return newest === on.value.kept.determination
    ? on
    : refuse<OnRefused, OffendingItems>("determination_superseded", { items: [newest] });
}

/** What was recorded of the harm and the cures of a breach goes on by itself, since both are read by the line. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const runSupersede: RunOf<typeof C.supersede> = (state, ctx, { determination, by, reason }) =>
  acting(
    state,
    ctx,
    () => onNewest(state, ctx, determination),
    ({ eyes }) => prepare(eyes, by),
    (tx, { kept, eyes }, prepared) => {
      const why = textOf(reason, "reason", "statement");
      if (!why.ok) return why;
      const judgedAct = judgeAct(eyes, by.act);
      if (!judgedAct.ok) return judgedAct;
      if (!sameAct(state, judgedAct.value, kept)) return refuse("act_differs");
      const judged = judgeStated(eyes, tx, judgedAct.value, by, prepared, kept);
      if (!judged.ok) return judged;
      judged.value.texts.set("reason", why.value);
      takeEditions(state, tx, kept);
      const made = recorded(eyes, tx, judged.value, prepared.pieces, kept);
      if (EFFECTS.supersede.ofCured) tellCures(state, tx, kept.line);
      return accept({ determination: made });
    },
  );

// ---- looking again ----

/** The findings a determination rests on now, by the name each has now and by the one it was pinned under, since a held
 *  one was published meanwhile. */
function pinnedNow(state: State, kept: DeterminationKept) {
  return restsAt(state, latestLook(state, kept.determination).act).map((one) => {
    const { named } = findingNow(state, one.pin);
    return { pin: one.pin, named, keys: [findingKey(named), findingKey(one)] };
  });
}
type PinnedNow = ReturnType<typeof pinnedNow>[number];
const isSeen = (eyes: Eyes, { named }: PinnedNow): boolean => eyes.sees(isOurs(named) ? named.finding : named.work);
/** A finding kept, pinned anew. It is refused only for what would leave the determination undetermined still. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
function keptAnew(eyes: Eyes, one: PinnedNow): Judged<Rests, C.FindingRefused> {
  const pin = pinAnew(eyes.state, one.pin);
  const fallen = findingFallen(eyes.state, pin);
  if (fallen === null) return accept({ ...one.named, pin });
  return isSeen(eyes, one) ? { ...fallen, items: [idOf(one.named.finding)] } : fallen;
}
/** Which of the findings pinned one that is asked for is, or `null` for one newly named: one the call may not see is
 *  judged as if it were new, and so refused as one that isn't there. */
const pinnedAs = (eyes: Eyes, pinned: readonly PinnedNow[], asked: C.FindingAsked): PinnedNow | null =>
  pinned.find((one) => one.keys.includes(findingKey(findingNamed(asked))) && isSeen(eyes, one)) ?? null;
type JudgedAnew = ReadonlyMap<C.FindingAsked, Judged<FindingJudged, C.FindingRefused>>;
/** What it is to rest on from this look on: the same, or what is named. One that the call may not see stays, since a
 *  member who is told only that something is withheld can't mean to leave it out. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
function restsAnew(
  eyes: Eyes,
  kept: DeterminationKept,
  asked: readonly C.FindingAsked[] | null,
  judged: JudgedAnew,
): Judged<readonly Rests[], C.FindingRefused | C.FindingsMissing> {
  const { state } = eyes;
  const pinned = pinnedNow(state, kept);
  if (asked === null) return allOf(pinned, (one) => keptAnew(eyes, one));
  if (asked.length === 0) return refuse("findings_missing");
  const named = allOf(asked, (one) => {
    const known = pinnedAs(eyes, pinned, one);
    if (known !== null) return keptAnew(eyes, known);
    const anew = judged.get(one);
    return anew === undefined ? refuse("not_held") : restNow(state, anew);
  });
  if (!named.ok) return named;
  const unseen = allOf(
    pinned.filter((one) => !isSeen(eyes, one)),
    (one) => keptAnew(eyes, one),
  );
  return unseen.ok ? accept(eachOnce([...named.value, ...unseen.value])) : unseen;
}

/** Refuses a norm that `determine` would refuse now with the outcome found, one that the call doesn't see among them,
 *  which is not named. One that was put back is refused no more. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
function normsApplyStill(eyes: Eyes, kept: DeterminationKept): Judged<true, C.NormRefused> {
  const day = actDay(eyes.state, kept.event);
  for (const one of kept.norms) {
    const code = normRefused(eyes.state, kept, one, day);
    if (code !== null) return refuse(code, eyes.sees(one.norm) ? { items: [one.norm] } : {});
  }
  return accept(true);
}

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:343836 — A write over a stale base is never silently applied
export const runReevaluate: RunOf<typeof C.reevaluate> = async (state, ctx, args) => {
  const looked = await acting(
    state,
    ctx,
    () => {
      const on = onNewest(state, ctx, args.determination);
      return !on.ok || seenHolds(on.value.eyes, on.value.kept, args.seen) ? on : refuse("determination_moved");
    },
    async ({ kept, eyes }) => {
      const sized = tooMany({ findings: args.findings ?? [], norms: [] });
      if (!sized.ok) return sized;
      const pinned = pinnedNow(state, kept);
      const judged = new Map<C.FindingAsked, Judged<FindingJudged, C.FindingRefused>>();
      for (const one of args.findings ?? [])
        if (pinnedAs(eyes, pinned, one) === null) judged.set(one, await judgeFinding(state, ctx, kept.project, one));
      return accept(judged);
    },
    (tx, { kept, eyes }, judged) => {
      const why = textOf(args.reason, "reason", "statement");
      if (!why.ok) return why;
      const rests = restsAnew(eyes, kept, args.findings, judged);
      if (!rests.ok) return rests;
      const applied = normsApplyStill(eyes, kept);
      if (!applied.ok) return applied;
      const harm = harmReadUnder(state, kept).map(({ consequence }) => consequence);
      const { determination } = kept;
      takeEditions(state, tx, kept);
      const texts: Texts = new Map([["reason", why.value]]);
      const more = { rests: rests.value };
      const whole = wholeEyes(state, kept.project);
      const left = leftByLook(eyes, whole, kept);
      const look = actOn(state, tx, eyes, "reevaluate", determination, determination, texts, more);
      keepStood(tx, look, determination, [...stoodNow(state, tx, kept, rests.value), ...left]);
      for (const [about, pins] of copiesAtLook(state, kept)) keepStood(tx, look, about, pins);
      for (const part of harm)
        keepStood(
          tx,
          look,
          part,
          figuresOf(state, part).map(({ from }) => ({
            what: "figure",
            name: figureName(from),
            pin: figurePin(state, from),
          })),
        );
      for (const bundle of [determination, ...harm]) settleFlag(eyes, whole, tx, bundle, look);
      renewBundle(state, tx, ctx, determination);
      if (EFFECTS.reevaluate.ofCured) tellCures(state, tx, kept.line);
      return accept({ eyes, kept });
    },
  );
  if (!looked.ok) return looked;
  const shown = await wholeShown(looked.value.eyes, looked.value.kept);
  return shown === null ? refuse("determination_unknown") : accept({ determination: shown });
};
