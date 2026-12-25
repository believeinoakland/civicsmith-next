// What `slice/basis`, the one judge of a basis' form, is asked before anything is written: whether a label, a name or a
// grouping would stand in a question's document. And a version in the form its digest and a comparison take. Pure.
import { frontMatterCarries, type Instant } from "@civicsmith/kernel-grammar";
import {
  type BasisFault,
  type BasisFaultCode,
  type BasisVersion,
  type Ground,
  type Leg,
  type QuestionBasis,
  readQuestionBasis,
  writeQuestionBasis,
} from "@civicsmith/slice-basis";
import type { HeldBasis, HeldLeg, HeldVersion, QuestionId } from "@civicsmith/slice-question-keeping";

/** Whoever and whenever: a form is judged alike for all. */
const BY = "citing";
const WHEN = "2026-01-01T00:00:00Z" as Instant;

function faultOf(question: QuestionId, basis: QuestionBasis, code: BasisFaultCode): BasisFault | undefined {
  const fields = writeQuestionBasis(basis) as Parameters<typeof readQuestionBasis>[1];
  const read = readQuestionBasis(question, fields, "being_written");
  return read.ok ? undefined : read.faults.find((fault) => fault.code === code);
}
const version = (name: string, basis: Pick<BasisVersion, "legs" | "grounds">, derivedFrom: string | null) => ({
  ...basis,
  name,
  description: "An account.",
  claim: null,
  derivedFrom,
  by: { by: "member", member: BY } as const,
  at: WHEN,
  regrouped: null,
});
const ground = (label: string): Ground => ({ label, assertedBy: BY, at: WHEN, statement: null });

/** The label that is refused among those asked, or `null`. */
export function labelRefused(question: QuestionId, labels: readonly string[]): string | null {
  const broken = labels.find((label) => !frontMatterCarries(label));
  if (broken !== undefined) return broken;
  const live = { legs: [], grounds: labels.map(ground) };
  const fault = faultOf(question, { live, versions: [] }, "ground_label_refused");
  return fault === undefined ? null : (fault.at.ground ?? "");
}

/** Whether a version may not have this name for its form. */
export const isNameMalformed = (question: QuestionId, name: string): boolean =>
  !frontMatterCarries(name) ||
  faultOf(
    question,
    { live: { legs: [], grounds: [] }, versions: [version(name, { legs: [], grounds: [] }, null)] },
    "version_name_refused",
  ) !== undefined;

/** Whether legs stand in other sets of reasons than they do in the basis they come from: judged of the legs both have,
 *  and by how they belong together, whatever the sets are called. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export function isRegrouped(question: QuestionId, from: readonly HeldLeg[], legs: readonly HeldLeg[]): boolean {
  const plain = (all: readonly HeldLeg[]) => ({
    legs: all.map(
      ({ target, role, ground: label }): Leg => ({
        target,
        role,
        ground: label,
        stated: {},
        hunch: false,
        applied: [],
        note: null,
        by: { by: "member", member: BY },
        at: WHEN,
      }),
    ),
    grounds: [...new Set(all.flatMap((one) => one.ground ?? []))].map(ground),
  });
  const versions = [version("From", plain(from), null), version("To", plain(legs), "From")];
  return faultOf(question, { live: { legs: [], grounds: [] }, versions }, "regroup_unattributed") !== undefined;
}

type Told = Pick<HeldVersion, "name" | "description" | "claim" | "derivedFrom" | "by" | "at" | "regrouped">;
/** A version as its digest is made and as two are compared. A statement recorded with a leg is one text there, its set
 *  and its own id, as the question's document holds it: `writeHeld` refuses a digest made otherwise. */
export const composed = (told: Told, { legs, grounds }: HeldBasis): BasisVersion => ({
  ...told,
  grounds,
  legs: legs.map((leg) => ({
    ...leg,
    applied: leg.applied.map(({ statement, effect }) => ({
      statement: `${statement.set}/${statement.statement}`,
      effect,
    })),
  })),
});
