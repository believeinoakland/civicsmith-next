// The acts of a member's on a determination: beginning one, making another in its place, saying why the act fell short, and
// looking at one again. None takes an outcome.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { keepNorms } from "@civicsmith/slice-norm-answers";
import type { EventUnknown } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { acting, actOn, makeDetermination, onRecord } from "./acts.ts";
import { pairOf } from "./answers.ts";
import { renewBundle } from "./bundles.ts";
import { leftByLook } from "./changed.ts";
import { copiesAtLook, piecesOfOwn } from "./copies.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { EFFECTS } from "./effects.ts";
import { allOf, Pieces, piecesOf } from "./evidence.ts";
import { actingIn, determinationSeen, type Eyes, wholeEyes } from "./eyes.ts";
import { takeEditions } from "./feed.ts";
import { findingNow, judgeFinding, pinAnew } from "./findings.ts";
import { leftUnderFlag, settleFlag } from "./flags.ts";
import type { FindingJudged } from "./forms.ts";
import {
  type Asked,
  accuses,
  eachOnce,
  findingFallen,
  judgeAct,
  judgeCause,
  judgeStated,
  type Prepared,
  prepare,
  type Rests,
  restNow,
  type StatedNow,
  tooMany,
} from "./judging.ts";
import {
  copiesKnown,
  type DeterminationKept,
  determinationKept,
  keepStood,
  latestLook,
  restsAt,
  stoodOf,
} from "./kept.ts";
import { type QuestionPin, Questions } from "./questions.ts";
import { wholeShown } from "./reading.ts";
import { copiesTakenOver, settledFrom } from "./shown.ts";
import { findingKey, findingNamed, isOurs, sameAct } from "./spelling.ts";
import { isActSeenAs, isOfWithdrawn, lineTold, pinIn, pinOf, standingOf, stoodNow } from "./standing.ts";
import { idOf, runIn, type State } from "./state.ts";
import { seenHolds } from "./stirred.ts";
import { CAUSE } from "./tables.ts";
import {
  accept,
  atField,
  either,
  evidence,
  listOf,
  number,
  oneOf,
  orNull,
  parser,
  piece,
  reasonGiven,
  refuse,
  row,
  shape,
  text,
  wording,
  written,
} from "./values.ts";
import { type Texts, textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;
/** Why something is done, which says of nobody that a rule was or wasn't followed. */
function reasonOf(state: State, given: C.Reason) {
  const why = textOf(given, "reason", "statement");
  return why.ok && accuses(state, why.value, []) ? refuse("words_accuse", atField("reason")) : why;
}

// ---- the ops ----

const finding = either(
  shape({ from: oneOf("published"), case: text, edition: number, finding: text }),
  shape({ from: oneOf("held"), preparation: text, finding: text }),
  shape({ from: oneOf("accepted"), imported: text, edition: number, finding: text }),
);
const CAUSE_ASKED = orNull(shape({ says: wording, shownBy: listOf(evidence) }));
const STATES = {
  act: shape({ event: text, office: text, shownBy: listOf(piece) }),
  findings: listOf(finding),
  norms: listOf(
    shape({
      norm: text,
      portion: orNull(text),
      rows: listOf(row),
    }),
  ),
  cause: CAUSE_ASKED,
  comparison: orNull(text),
} as const;
export const PARSE = {
  begin: parser<ArgsOf<typeof C.beginDetermination>>({ project: text, ...STATES }),
  cause: parser<ArgsOf<typeof C.stateCause>>({ determination: text, cause: CAUSE_ASKED, reason: reasonGiven }),
  supersede: parser<ArgsOf<typeof C.supersede>>({ determination: text, by: shape(STATES), reason: reasonGiven }),
  reevaluate: parser<ArgsOf<typeof C.reevaluate>>({
    determination: text,
    seen: text,
    findings: orNull(listOf(finding)),
    reason: reasonGiven,
  }),
};
export const beginDetermination: typeof C.beginDetermination = act("begin_determination", PARSE.begin, "reversible");
export const stateCause: typeof C.stateCause = act("state_cause", PARSE.cause, "reasoned");
export const supersede: typeof C.supersede = act("supersede_determination", PARSE.supersede, "reasoned");
export const reevaluate: typeof C.reevaluate = act("reevaluate_determination", PARSE.reevaluate, "reasoned");

// ---- making one ----

/** Records what was judged in this transaction, with what stands of all it names as it does so. */
function recorded(
  eyes: Eyes,
  tx: Transaction,
  { stated, rests, texts }: StatedNow,
  { pieces, questions }: PreparedWith,
  inPlaceOf: DeterminationKept | null,
): C.DeterminationId {
  const { state } = eyes;
  const whole = wholeEyes(state, eyes.project);
  // What the one before it left to be told to others is told of this one too.
  const left = inPlaceOf === null ? [] : leftByLook(eyes, whole, inPlaceOf, stated.norms);
  const was = inPlaceOf?.determination ?? null;
  const pins = settledFrom(eyes, was, [
    ...stoodNow(eyes, tx, stated, rests, questions),
    ...pieces.pinsOf(piecesOfOwn(stated)),
  ]);
  const stood = (names: ReadonlySet<string>) => [
    ...[...pins, ...left],
    ...(was === null ? [] : leftUnderFlag(eyes, whole, was, names)),
  ];
  keepNorms(
    state.given.answers,
    tx,
    stated.norms.map((one) => pairOf(stated, one)),
  );
  const made = makeDetermination(state, tx, eyes, stated, { texts, rests, stood, inPlaceOf });
  if (was !== null) copiesTakenOver(state, tx, was, made, pins);
  return made;
}
type PreparedWith = Prepared & { readonly questions: Questions };
/** Takes what only waiting answers, that of the questions it is to rest on among it. */
async function preparedWith(eyes: Eyes, asked: Asked, inPlaceOf: DeterminationKept | null) {
  const prepared = await prepare(eyes, asked);
  if (!prepared.ok) return prepared;
  const pinned = pinnedOf(eyes.state, inPlaceOf);
  return accept({ ...prepared.value, questions: await Questions.taken(eyes, pinned, questionsIn(asked.findings)) });
}
/** What a determination pinned of a question, `null` for nothing, as of one there is none of. */
const pinnedOf =
  (state: State, kept: DeterminationKept | null) =>
  (question: string): QuestionPin | null => {
    const pins = kept === null ? [] : (stoodOf(state, kept.determination)?.pins ?? []);
    const pin = pinOf(pins, "question", question);
    return pin === null ? null : pinIn<QuestionPin>(pin);
  };
/** The questions of the findings of ours among those asked for. */
const questionsIn = (asked: readonly C.FindingAsked[]): readonly string[] =>
  asked.filter((one) => isOurs(findingNamed(one))).map((one) => one.finding);

// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
export const runBegin: RunOf<typeof C.beginDetermination> = (state, ctx, { project, ...asked }) =>
  acting(
    state,
    ctx,
    () => actingIn(state, ctx, project),
    (eyes) => preparedWith(eyes, asked, null),
    (tx, eyes, prepared) => {
      const judgedAct = judgeAct(eyes, asked.act);
      if (!judgedAct.ok) return judgedAct;
      const judged = judgeStated(eyes, tx, judgedAct.value, asked, prepared, null);
      return judged.ok ? accept({ determination: recorded(eyes, tx, judged.value, prepared, null) }) : judged;
    },
  );

// ---- one that stands ----

type OnRefused = C.DeterminationUnknown | C.DeterminationSuperseded | EventUnknown;
/** The determination an act is on, which nothing took the place of; or the newest, which it is made on instead, as far as
 *  the call is told of any. Of an act that the call is told was withdrawn nothing is made. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function onNewest(state: State, ctx: CallContext, asked: string) {
  const on = onRecord(state, ctx, determinationSeen(state, ctx, asked), "determination_unknown");
  if (!on.ok) return on;
  const { eyes, kept } = on.value;
  if (isOfWithdrawn(eyes, kept))
    return refuse<OnRefused, OffendingItems>("event_unknown", { items: [kept.determination] });
  const newest = lineTold(eyes, kept).at(-1)?.determination ?? kept.determination;
  return newest === kept.determination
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
    ({ eyes, kept }) => preparedWith(eyes, by, kept),
    (tx, { kept, eyes }, prepared) => {
      const why = reasonOf(state, reason);
      if (!why.ok) return why;
      const judgedAct = judgeAct(eyes, by.act);
      if (!judgedAct.ok) return judgedAct;
      const { event } = judgedAct.value;
      if (!isActSeenAs(eyes, kept, event) || !sameAct(state, judgedAct.value, kept)) return refuse("act_differs");
      const judged = judgeStated(eyes, tx, judgedAct.value, by, prepared, kept);
      if (!judged.ok) return judged;
      judged.value.texts.set("reason", why.value);
      takeEditions(state, tx, kept);
      const made = recorded(eyes, tx, judged.value, prepared, kept);
      if (EFFECTS.supersede.ofCured) state.effects?.lineMoved(tx, kept.determination);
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
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
function keptAnew(eyes: Eyes, one: PinnedNow): Judged<Rests, C.FindingRefused> {
  const pin = pinAnew(eyes.state, one.pin, isSeen(eyes, one));
  const fallen = findingFallen(eyes.state, pin);
  if (fallen === null) return accept({ ...findingNow(eyes.state, pin).named, pin });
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

// ---- why the act fell short ----

/** Says why the act fell short, anew or for the first time, or takes back what was said. What was said before stays in the
 *  history, by the act that said it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export const runStateCause: RunOf<typeof C.stateCause> = async (state, ctx, { determination, cause, reason }) => {
  const said = await acting(
    state,
    ctx,
    () => onNewest(state, ctx, determination),
    async ({ eyes }) => {
      const shownBy = cause?.shownBy ?? [];
      const sized = tooMany({ norms: [], shownBy: [shownBy] });
      return sized.ok ? accept(await Pieces.taken(state, eyes.ctx, piecesOf(shownBy))) : sized;
    },
    (tx, { kept, eyes }, pieces) => {
      const why = reasonOf(state, reason);
      if (!why.ok) return why;
      // While it is undetermined every norm of it reads so, and nothing is stated for a cause to explain.
      const isLive = standingOf(state, kept).is === "live";
      const judged = cause === null ? accept(null) : judgeCause(eyes, pieces, cause, kept, isLive ? kept.norms : []);
      if (!judged.ok) return judged;
      const texts: Texts = new Map([
        ["reason", why.value] as const,
        ...(judged.value === null ? [] : [["cause", judged.value.text] as const]),
      ]);
      const shownBy = judged.value === null ? null : written(judged.value.shownBy);
      const by = actOn(state, tx, eyes, "cause", kept.determination, kept.determination, texts, {
        causes: (act) => (shownBy === null ? [] : [act]),
      });
      runIn(
        tx,
        sql`INSERT INTO ${CAUSE} (act, determination, shown_by) VALUES (${by}, ${kept.determination}, ${shownBy})`,
      );
      if (judged.value !== null) pinCopies(eyes, tx, by, kept.determination, pieces, judged.value.shownBy);
      renewBundle(state, tx, ctx, kept.determination);
      return accept({ eyes, id: kept.determination });
    },
  );
  if (!said.ok) return said;
  const now = determinationKept(state, said.value.id);
  const shown = now === null ? null : await wholeShown(said.value.eyes, now);
  return shown === null ? refuse("determination_unknown") : accept({ determination: shown });
};
/** Pins the pieces that show the cause with the copies of their documents known by now, but for one pinned before. */
function pinCopies(
  eyes: Eyes,
  tx: Transaction,
  by: C.DeterminationActId,
  about: string,
  pieces: Pieces,
  shownBy: readonly C.Evidence[],
): void {
  const pins = pieces.pinsOf(shownBy.flatMap((one) => ("piece" in one ? [one.piece] : [])));
  keepStood(
    tx,
    by,
    about,
    pins.filter(({ name }) => copiesKnown(eyes.state, about, name) === null),
  );
}

// ---- looking again, recorded ----

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:343836 — A write over a stale base is never silently applied
export const runReevaluate: RunOf<typeof C.reevaluate> = async (state, ctx, args) => {
  const looked = await acting(
    state,
    ctx,
    () => {
      const on = onNewest(state, ctx, args.determination);
      return !on.ok || seenHolds(on.value.eyes, on.value.kept, args.seen, null) ? on : refuse("determination_moved");
    },
    async ({ kept, eyes }) => {
      const sized = tooMany({ findings: args.findings ?? [], norms: [] });
      if (!sized.ok) return sized;
      const pinned = pinnedNow(state, kept);
      const judged = new Map<C.FindingAsked, Judged<FindingJudged, C.FindingRefused>>();
      for (const one of args.findings ?? [])
        if (pinnedAs(eyes, pinned, one) === null) judged.set(one, await judgeFinding(state, ctx, kept.project, one));
      const questions = [
        ...pinned.filter(({ named }) => isOurs(named)).map(({ named }) => named.finding),
        ...questionsIn(args.findings ?? []),
      ];
      const taken = await Questions.taken(eyes, pinnedOf(state, kept), questions);
      // What the look settles of them is what it takes here, so that has to be what was read.
      return seenHolds(eyes, kept, args.seen, taken.under())
        ? accept({ judged, questions: taken })
        : refuse("determination_moved");
    },
    (tx, { kept, eyes }, { judged, questions }) => {
      const why = reasonOf(state, args.reason);
      if (!why.ok) return why;
      const rests = restsAnew(eyes, kept, args.findings, judged);
      if (!rests.ok) return rests;
      const { determination } = kept;
      takeEditions(state, tx, kept);
      const texts: Texts = new Map([["reason", why.value]]);
      const more = { rests: rests.value };
      const whole = wholeEyes(state, kept.project);
      const left = leftByLook(eyes, whole, kept);
      const copies = copiesAtLook(eyes, kept);
      const pins = settledFrom(eyes, determination, stoodNow(eyes, tx, kept, rests.value, questions));
      const look = actOn(state, tx, eyes, "reevaluate", determination, determination, texts, more);
      for (const [about, pins] of copies) keepStood(tx, look, about, pins);
      keepStood(tx, look, determination, [...pins, ...left]);
      settleFlag(eyes, whole, tx, determination, look);
      state.effects?.lookedAgain(tx, ctx, determination, look);
      renewBundle(state, tx, ctx, determination);
      if (EFFECTS.reevaluate.ofCured) state.effects?.lineMoved(tx, determination);
      return accept({ eyes, kept });
    },
  );
  if (!looked.ok) return looked;
  const shown = await wholeShown(looked.value.eyes, looked.value.kept);
  return shown === null ? refuse("determination_unknown") : accept({ determination: shown });
};
