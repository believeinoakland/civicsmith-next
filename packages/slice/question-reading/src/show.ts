// What a call is shown of a basis read whole: the one place where what it may not see is left out.

import type { AsData } from "@civicsmith/intake-file-safety";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import {
  type HeldBasis,
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  targetsSeen,
} from "@civicsmith/slice-question-keeping";
import { factOf, MONEY_FACT_ID, type MoneyFactId } from "@civicsmith/substrate-money";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { dutyTold } from "./duties.ts";
import { Look } from "./earns.ts";
import { Gone, oneEach } from "./gone.ts";
import { FOR_THE_TEAM, type LegRead } from "./legs.ts";
import { amountsOf, isUndoneTo, moveOf, nowOf, staleTold, undoneTold } from "./now.ts";
import { State } from "./state.ts";
import { orNull } from "./values.ts";
import { basisNamed, strengthIn, type Walked, walk } from "./walk.ts";

/** Of each leg, in order, whether the call may see it. */
export const legsSeen = (state: State, ctx: CallContext, legs: readonly HeldLeg[]): readonly boolean[] =>
  targetsSeen(
    state.given.held,
    ctx,
    legs.map(({ target, stood }) => ({ target, stood })),
  ).map((one) => one === "seen");

/** Whether whoever asks keeps a leg from its own reader besides, by what the leg names. */
type Keeps = (target: LegTarget) => boolean;
const keepsNone: Keeps = () => false;

/** Of each finding of a walk, by its question's id: the question as the call reads it, or `null` where it may not see it
 *  or no leg that it may see leads there; and which of its legs the call may see. What is told of a finding beneath goes
 *  by the way down to it, since else it would tell what a withheld leg above it rests on. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type Sight = ReadonlyMap<string, { readonly known: HeldQuestion | null; readonly legs: readonly boolean[] }>;
export function sightOf(state: State, ctx: CallContext, walked: Walked, keeps: Keeps = keepsNone): Sight {
  const { root, findings } = walked;
  const sight = new Map(
    [...findings].map(([id, one]) => [
      id,
      { known: null as HeldQuestion | null, legs: one.basis.legs.map(() => false) as readonly boolean[] },
    ]),
  );
  const reached = new Set([root]);
  for (const one of reached) {
    const { id } = one.question;
    const known = one === root ? one.question : orNull(heldQuestion(state.given.held, ctx, id));
    if (known === null) continue;
    const seen = legsSeen(state, ctx, one.basis.legs);
    const legs = one.basis.legs.map(({ target }, place) => seen[place] === true && !keeps(target));
    sight.set(id, { known, legs });
    for (const [place, { facts }] of one.legs.entries()) {
      const beneath = legs[place] && facts.inherits?.from === "finding" ? findings.get(facts.inherits.finding) : null;
      if (beneath != null) reached.add(beneath);
    }
  }
  return sight;
}

/** Whether a leg's connection was earned, or may have been, through a document that the call may not see, which the
 *  question as that call read it says. */
const isThroughWithheld = (question: HeldQuestion, { earns }: LegRead): boolean =>
  earns.through.some(
    ({ subject, why }) =>
      (why === "established" || why === "undetermined") &&
      question.about.some((one) => !one.seen && JSON.stringify(one.subject) === JSON.stringify(subject)),
  );
/** Whether the call may see what a condition would tell of, or an amount. */
const isToldOf = (state: State, ctx: CallContext, id: Id<"STD"> | MoneyFactId): boolean => {
  const fact = parseId(MONEY_FACT_ID, id);
  return (fact.ok ? factOf(state.given.money, ctx, fact.value) : normOf(state.given.norms, ctx, id as Id<"STD">)).ok;
};
/** Whether something that these legs of a question rest on is withheld from the call: a leg, a document that a passage's
 *  connection came through, or an amount by which it is told whether an event sets a duty running. */
export const isWithheld = (
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  legs: readonly LegRead[],
  seen: readonly boolean[],
): boolean =>
  seen.includes(false) ||
  legs.some(
    (one) =>
      isThroughWithheld(question, one) ||
      amountsOf(state, one.earns.now, one.earns.occurrence).some((fact) => !isToldOf(state, ctx, fact)),
  );

/** The conditions of a leg that the call is told: one that would tell of a later norm it may not see is left out; and that
 *  a calculation went stale, that a duty stands otherwise or is none any more, or that a connection is undone, is told as
 *  it did to this call. */
export const conditionsTold = async (
  state: State,
  ctx: CallContext,
  { held, conditions, earns: { now } }: Pick<LegRead, "held" | "conditions" | "earns">,
): Promise<readonly C.LegCondition[]> => [
  ...conditions
    .filter(({ what }) => what !== "underived" || isUndoneTo(state, ctx, held.target, now))
    .filter((one) => one.tells.every((id) => isToldOf(state, ctx, id)))
    .map(({ what, since, move }) => ({ what, since, move })),
  ...(legsSeen(state, ctx, [held])[0] === true ? undoneTold(state, ctx, held.target, now) : []),
  ...staleTold(state, ctx, held),
  ...(await dutyTold(state, ctx, held)),
];

export const underivedMoves: typeof C.underivedMoves = (reading, ctx, question, target) => {
  const state = State.of(reading);
  const held = orNull(heldQuestion(state.given.held, state.whole, question));
  const toSome = held === null ? [] : undoneTold(state, ctx, target, nowOf(state, target, held.limitedTo));
  return [moveOf("underived", target, null), ...toSome.map(({ move }) => move)];
};

/** A leg as it is read, for a call that may see it: the question as that call read it, and the leg read whole in a walk
 *  from it. */
// canon:bxd3z6 — Every ungraded leg is named
async function legShown(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  walked: Walked,
  read: LegRead,
  gone: Gone,
): Promise<C.LegShown> {
  const { held, earns, facts } = read;
  const { stated } = held;
  const piece = earns.now.kind === "content" ? earns.now.piece : null;
  const told = new Set(question.about.flatMap((one) => (one.seen ? [JSON.stringify(one.subject)] : [])));
  return {
    leg: held.leg,
    target: held.target as AsData<LegTarget>,
    role: held.role,
    ground: held.ground,
    hunch: held.hunch,
    stated: { capture: stated.capture ?? null, connection: stated.connection ?? null },
    note: held.note,
    drafted: held.drafted,
    by: held.by,
    at: held.at,
    capture: earns.capture,
    connection: earns.connection,
    testimony: facts.testimony,
    through: earns.through.filter((one) => told.has(JSON.stringify(one.subject))),
    inherits: inheritsShown(walked, facts.inherits),
    cited: held.stood?.cited ?? null,
    applied: held.applied,
    conditions: await conditionsTold(state, ctx, read),
    readInPart: piece?.readInPart ?? false,
    wordsWider: piece?.wordsWider ?? false,
    removed: await gone.ofLeg(question, read),
  };
}

/** The strength a leg on a finding takes from it, with the version read, or `null` where it can't be read. */
function inheritsShown(walked: Walked, inherits: LegRead["facts"]["inherits"]): C.LegShown["inherits"] {
  if (inherits === null || inherits.from === "unread") return null;
  if (inherits.from === "edition") return { version: null, strength: inherits.strength };
  const beneath = walked.findings.get(inherits.finding);
  return beneath === undefined ? null : { version: beneath.version, strength: strengthIn(walked, inherits.finding) };
}

/** A basis as the call reads it: the legs it may see, in order; each set of reasons it may see a leg of; and whether
 *  something the basis rests on is withheld. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export async function basisShown(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  walked: Walked,
  basis: HeldBasis,
  gone: Gone = new Gone(state, ctx),
): Promise<C.BasisShown> {
  const seen = legsSeen(state, ctx, basis.legs);
  const legs = walked.root.legs.filter((_, place) => seen[place]);
  const labels = new Set(legs.map((one) => one.held.ground));
  const shown: C.LegShown[] = [];
  for (const one of legs) shown.push(await legShown(state, ctx, question, walked, one, gone));
  return {
    legs: shown,
    grounds: basis.grounds.filter((one) => labels.has(one.label)),
    withheld: isWithheld(state, ctx, question, walked.root.legs, seen),
  };
}

/** What the call is told went of all that a walk read, by the legs it may see and is not kept from, those beneath too. */
export async function goneIn(
  state: State,
  ctx: CallContext,
  walked: Walked,
  { gone = new Gone(state, ctx), keeps }: { readonly gone?: Gone; readonly keeps?: Keeps } = {},
): Promise<C.LegShown["removed"]> {
  const told: C.LegShown["removed"][number][] = [];
  for (const [id, { known, legs }] of sightOf(state, ctx, walked, keeps))
    for (const [place, leg] of (walked.findings.get(id)?.legs ?? []).entries())
      if (known !== null && legs[place]) told.push(...(await gone.ofLeg(known, leg)));
  return oneEach(told);
}

/** One leg of a question as the call that wrote it reads it, with what it takes from beneath. */
export const legRead: typeof C.legRead = async (reading, ctx, question, version, leg) => {
  const state = State.of(reading);
  const basis = basisNamed(state, ctx, question, version);
  const held = basis?.legs.find((one) => one.leg === leg);
  if (basis === null || held === undefined || legsSeen(state, ctx, [held])[0] !== true)
    throw new TypeError("question-reading: the question holds no such leg there that the call may see");
  const alone = { ...basis, legs: [held] };
  const walked = await walk(new Look(state), { ...FOR_THE_TEAM, question, version, basis: alone, stands: new Map() });
  return legShown(state, ctx, question, walked, walked.root.legs[0] as LegRead, new Gone(state, ctx));
};
