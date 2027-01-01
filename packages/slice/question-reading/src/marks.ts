// The mark of which legs of a finding share an origin, read at once: by the steps of the one walk and by the two answers
// of `origins.ts`, over what each leg names and never what it earns, since for that some legs must be waited for; and by
// how what could change and be changed back went, so that one undone is not as if it had never been.
import { DEPTH_BOUND } from "@civicsmith/slice-basis";
import { type HeldLeg, heldQuestion } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { documentsOf } from "./earns.ts";
import { inheritsFrom, type LegTraced } from "./legs.ts";
import { nowOf } from "./now.ts";
import { counts, independentWithin, movesOf, originsWithin, reachedFrom } from "./origins.ts";
import { State } from "./state.ts";
import { digestOf, orNull } from "./values.ts";
import { basisNamed, steps } from "./walk.ts";

/** A leg as what it comes from is told by. Of one on an occurrence that is not all: its event and papers are waited
 *  for. */
function traced(state: State, held: HeldLeg): LegTraced {
  // Of a connection its ends alone are read here, whoever derives it.
  const now = nowOf(state, held.target, null);
  const rows = now.kind === "standard" ? documentsOf(now.text ?? []) : [];
  return { held, earns: { now, rows, startedBy: null, amountsPlaced: true }, facts: { inherits: inheritsFrom(now) } };
}
const isWaitedFor = ({ earns }: LegTraced): boolean => earns.now.kind === "occurrence";
const isCompared = (leg: LegTraced): boolean => counts(leg) && leg.held.ground !== null;

export const originsMark: typeof C.originsMark = (reading, { question: id, version, stands }, sight = null) => {
  const state = State.of(reading);
  const question = orNull(heldQuestion(state.given.held, state.whole, id));
  const basis = question && basisNamed(state, state.whole, question, version);
  if (question === null || basis === null) return null;
  // What a finding beneath comes from is asked only for sets of reasons to be compared by.
  const sets = new Set(basis.legs.flatMap((held) => (counts({ held }) && held.ground !== null ? [held.ground] : [])));
  const depth = sets.size > 1 ? DEPTH_BOUND : 1;
  const walking = steps<{ readonly legs: readonly LegTraced[] }>(state, { question, version, basis, stands, depth });
  let at = walking.next();
  while (!at.done) at = walking.next({ legs: at.value.basis.legs.map((held) => traced(state, held)) });
  const { root, findings } = at.value;
  const legs = [...new Set([...root.legs, ...reachedFrom(at.value, root.legs.filter(isCompared))])];
  if (legs.some(isWaitedFor)) return null;
  const seen = new Map([...findings].map(([key, { legs: all }]) => [key, all.map(() => true)]));
  const { state: answer, shared } = originsWithin(state, state.whole, at.value, question.id, seen);
  const independent = independentWithin(state, root.legs);
  // The kinds two sets share are told in the order they were found in, which says nothing.
  const pairs = shared.map(({ first, second, through }) => [first, second, [...through].sort()]);
  return digestOf(question.id, version, JSON.stringify([answer, pairs, independent, movesOf(state, legs, sight)]));
};
