// The mark of which legs of a finding share an origin, read at once: by the steps of the one walk and by the two answers
// of `origins.ts`, over what each leg names and never what it earns, since for that some legs must be waited for.
import { DEPTH_BOUND } from "@civicsmith/slice-basis";
import { type HeldLeg, heldQuestion } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { documentsOf } from "./earns.ts";
import { inheritsFrom, type LegTraced } from "./legs.ts";
import { nowOf } from "./now.ts";
import { counts, independentWithin, originsWithin } from "./origins.ts";
import { State } from "./state.ts";
import { digestOf, orNull } from "./values.ts";
import { basisNamed, steps } from "./walk.ts";

/** A leg as what it comes from is told by; `null` for one on an occurrence, whose event and papers are waited for. */
function traced(state: State, held: HeldLeg): LegTraced | null {
  const now = nowOf(state, held.target);
  if (now.kind === "occurrence") return null;
  const rows = now.kind === "standard" ? documentsOf(now.text ?? []) : [];
  return { held, earns: { now, rows, startedBy: null }, facts: { inherits: inheritsFrom(now) } };
}

export const originsMark: typeof C.originsMark = (reading, { question: id, version, stands }) => {
  const state = State.of(reading);
  const question = orNull(heldQuestion(state.given.held, state.whole, id));
  const basis = question && basisNamed(state, state.whole, question, version);
  if (question === null || basis === null) return null;
  // What a finding beneath comes from is asked only for sets of reasons to be compared by.
  const sets = new Set(basis.legs.flatMap((held) => (counts({ held }) && held.ground !== null ? [held.ground] : [])));
  const depth = sets.size > 1 ? DEPTH_BOUND : 1;
  const walking = steps<{ readonly legs: readonly LegTraced[] }>(state, { question, version, basis, stands, depth });
  let at = walking.next();
  while (!at.done) {
    const legs: LegTraced[] = [];
    for (const held of at.value.basis.legs) {
      const leg = traced(state, held);
      if (leg !== null) legs.push(leg);
      // Beneath, a leg that no set of reasons is judged by is asked for nothing.
      else if (at.value.question.id === question.id || counts({ held })) return null;
    }
    at = walking.next({ legs });
  }
  const { root, findings } = at.value;
  const seen = new Map([...findings].map(([key, { legs }]) => [key, legs.map(() => true)]));
  const { state: answer, shared } = originsWithin(state, state.whole, at.value, question.id, seen);
  const independent = independentWithin(state, root.legs);
  // The kinds two sets share are told in the order they were found in, which says nothing.
  const pairs = shared.map(({ first, second, through }) => [first, second, [...through].sort()]);
  return digestOf(question.id, version, JSON.stringify([answer, pairs, independent]));
};
