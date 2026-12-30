// The words this package gives a case in the case's own voice, for what the record holds as a code or as somebody else's
// words. A code that has no words here doesn't compile.
import type { Did, NormShown } from "@civicsmith/slice-determinations";
import type { BindingBasis } from "@civicsmith/substrate-norm-binding";

/** Whatever isn't known of how a rule stood, whether the record can't tell or a case can't show it: one wording, since
 *  another for what is held back would tell that something is. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export const UNTOLD_HERE = "What this case carries doesn't show it.";

type InForce = NonNullable<NormShown["inForce"]>;
/** Why a rule was in force on the day of the act, or wasn't. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function inForceBecause({ answer, reason }: InForce): string {
  if ("overriddenBy" in reason) return "it was in force, and another rule applied in its place";
  if ("covered" in reason) return "the period stated for it covers the day of the act";
  if ("knownThrough" in reason) return "it is recorded as known in force through a day no earlier than the act";
  return answer === "in_force"
    ? "the record says that it was in force on the day of the act"
    : "the record says that something else applied on the day of the act";
}

/** Why something binds the office; `null` for what binds it by nothing, which is told apart. */
const basisSaid = (one: BindingBasis): string | null => {
  if ("issued" in one) return "the office issued it";
  if ("adoption" in one) return "the office adopted it";
  if ("incorporatedBy" in one) return "another norm that applies to the office takes it in";
  if ("imposition" in one) return "it was imposed on the office";
  if ("reliance" in one) return "the office relied on it to justify a decision of its own";
  if ("partOf" in one)
    return "adoption" in one.partOf.by
      ? "the office is part of a body that adopted it"
      : "the office is part of a body that issued it";
  if ("outside" in one || "benchmark" in one || "kindDefault" in one) return null;
  return one satisfies never;
};
/** Why nothing binds the office to a rule that is a benchmark for it: the office, or one that it is part of, is recorded
 *  as outside the rule; or a member declared it one. */
const notSaid = (one: BindingBasis): string | null => {
  if ("outside" in one)
    return one.outside.lines.length === 0
      ? "the office is recorded as outside it"
      : "the office is part of another that is recorded as outside it";
  return "benchmark" in one ? "the team holds the office to it as a benchmark alone" : null;
};
/** What makes a rule bind the office, or a benchmark for it; each ground once. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
export function bindsBecause(all: readonly NonNullable<NormShown["binds"]>[], answer: "binds" | "benchmark"): string {
  const isOwn = (one: BindingBasis): boolean => "outside" in one && one.outside.lines.length === 0;
  // Of each day by itself, since another ground may make it on another day.
  const making = all.flatMap(({ restsOn }) => {
    const named = restsOn as readonly BindingBasis[];
    // Where it binds, the last ground named is the one that makes it: those before were looked at first, and may not hold.
    if (answer === "binds") return named.slice(-1);
    // The office's own record shows it by itself, and one on a way there may be of a body that the office is only perhaps part of.
    return named.some(isOwn) ? named.filter((one) => isOwn(one) || !("outside" in one)) : named;
  });
  const words = answer === "binds" ? basisSaid : notSaid;
  const said = new Set(making.flatMap((one) => words(one) ?? []));
  return said.size === 0 ? "the record says so" : [...said].join("; ");
}
/** Whether something puts a norm in force for the office on another day than the act's, as an adoption that had ended:
 *  what binds it on another day is no benchmark. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export const isAnotherDays = (basis: BindingBasis): boolean =>
  "incorporatedBy" in basis
    ? basis.incorporatedBy.restsOn?.some(isAnotherDays) === true
    : !("benchmark" in basis || "outside" in basis || "kindDefault" in basis);

/** What was done, on a row beside a rule without an outcome, is said to stand in what shows it, and never in its words:
 *  a finding that relies on a passage quotes it, and is judged for that. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export const DONE = {
  shown: "What was done stands in the material shown here.",
  notCarried: "What was done stands in material that this case does not carry.",
} as const;
/** What was done, where a calculation says it. Its result is read where the case states the calculation, and nowhere
 *  else, so that the two can't differ. */
export const COMPUTED = {
  shown: "What was done is measured by the calculation shown here.",
  notCarried: "What was done is measured by a calculation that this case does not carry.",
} as const;
export const isPiece = (did: Did): did is Extract<Did, { readonly piece: unknown }> => "piece" in did;
