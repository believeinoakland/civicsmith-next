// The acts beside which a wizard's step may offer the member a labeled draft. No declaration says which field of an act
// describes something and which asks for the member's reason, and an act's weight doesn't tell either; so each act here
// was read for it: it takes words that describe (a note, a question, a request, an account), with the mark of the draft
// they began as, and it has no field for a reason or a judgment. An act that isn't here takes no draft from a wizard;
// `cite_leg` isn't, since its note may be the member's own word for a letter they state.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { AuthoredNature, Op } from "@civicsmith/kernel-ops";
import type { DraftMark } from "@civicsmith/kernel-work";
import { askFromAction, recordNoResponse } from "@civicsmith/slice-action";
import { declareAspiration, declareGoal } from "@civicsmith/slice-aspirations";
import { recordObservation } from "@civicsmith/slice-content";
import { exploreRespect, takeUpCandidate } from "@civicsmith/slice-contradiction-acts";
import { writeGuide } from "@civicsmith/slice-guides";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { askFromPressure } from "@civicsmith/slice-litigation-holds";
import { keepReport, recordClaim } from "@civicsmith/slice-project-journal";
import { askOfNoticed } from "@civicsmith/slice-understanding";
import { reviseScript } from "@civicsmith/slice-wizard-scripts";

/** `true` for a field that is a draft's mark, or words with theirs beside them; a reason's mark is always `null`. */
type IsMarked<V> = V extends DraftMark
  ? true
  : V extends { readonly drafted: null }
    ? never
    : V extends { readonly drafted: DraftMark | null }
      ? true
      : never;
type Marked<A> = true extends { [K in keyof A]: IsMarked<A[K]> }[keyof A] ? A : never;
/** The name of an act that takes a draft's mark; of any other it doesn't compile. */
const marked = <A, T extends JsonValue, C extends string>(act: Op<A & Marked<A>, T, C, AuthoredNature>): string =>
  act.description.name;

// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
// canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
export const DRAFTED: readonly string[] = [
  marked(askFromAction),
  marked(recordNoResponse),
  marked(declareAspiration),
  marked(declareGoal),
  marked(recordObservation),
  marked(exploreRespect),
  marked(takeUpCandidate),
  marked(writeGuide),
  marked(openQuestion),
  marked(askFromPressure),
  marked(keepReport),
  marked(recordClaim),
  marked(askOfNoticed),
  marked(reviseScript),
];
