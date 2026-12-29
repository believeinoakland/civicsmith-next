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

const basisSaid = (one: BindingBasis): string => {
  if ("issued" in one) return "the office issued it";
  if ("adoption" in one) return "the office adopted it";
  if ("incorporatedBy" in one) return "another norm that applies to the office takes it in";
  if ("imposition" in one) return "it was imposed on the office";
  if ("benchmark" in one) return "the team holds the office to it as a benchmark alone";
  return "nothing in the record makes it binding on the office";
};
/** What makes a rule bind the office, or a benchmark for it; each ground once. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export function bindsBecause(all: readonly NonNullable<NormShown["binds"]>[]): string {
  const said = [...new Set(all.flatMap(({ restsOn }) => restsOn.map((one) => basisSaid(one as BindingBasis))))];
  return said.length === 0 ? "the record says so" : said.join("; ");
}
/** Whether something puts a norm in force for the office on another day than the act's, as an adoption that had ended:
 *  what binds it on another day is no benchmark. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export const isAnotherDays = (basis: BindingBasis): boolean =>
  "incorporatedBy" in basis
    ? basis.incorporatedBy.restsOn?.some(isAnotherDays) === true
    : !("benchmark" in basis || "kindDefault" in basis);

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
