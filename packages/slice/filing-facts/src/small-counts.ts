// Whether a calculation may tell how many people there were of a race, an ethnicity, a sex, an age or the like, from a list
// that isn't known to have been public: no sentence that leaves the team and rests on one says a number under ten. Which
// columns a calculation goes by is told by `whatItTells` of `substrate/like-cases`, and no recipe is followed a second time
// for that. It is asked what is known, and never which numbers it gives: whatever can't be told counts as one that may.
import { personHeading } from "@civicsmith/found-jurisdictions";
import type { Id } from "@civicsmith/kernel-grammar";
import { wasPublic } from "@civicsmith/slice-renditions";
import { calculationForCase, gradeFactsOf } from "@civicsmith/substrate-analysis";
import { whatItTells } from "@civicsmith/substrate-like-cases";
import type { Eyes } from "./sight.ts";

type Calculation = Id<"CALC">;

/** Whether a calculation, and each that it takes in, can be read and is made by a recipe. Of a workbook nobody can tell
 *  by which column each of its cells goes. */
function isRecipe(eyes: Eyes, id: Calculation): boolean {
  const read = calculationForCase(eyes.state.given.analysis, eyes.ctx, id);
  if (!read.ok || read.value.workbook !== null || read.value.calculation.recipe === null) return false;
  return read.value.calculation.inputs.every(({ ref }) => !("calculation" in ref) || isRecipe(eyes, ref.calculation));
}
/** Whether it is known to go by no such column: of a table of acts by what the column is, of a declared one by what its
 *  heading says. A heading that says nothing of the kind counts as none. */
function goesByNone(eyes: Eyes, id: Calculation): boolean {
  const { likeCases, profiles } = eyes.state.given;
  const told = whatItTells(likeCases, eyes.ctx, id);
  if (!told.ok || told.value.people.length > 0) return false;
  const reads = personHeading(profiles().view);
  const isFact = (heading: string): boolean => reads === null || ["fact", "both"].includes(reads(heading) ?? "");
  return isRecipe(eyes, id) && !told.value.declared.some(({ column }) => isFact(column));
}

/** What is known of a calculation: `none`, that it tells nothing of people by such a column, or that all it was made of was
 *  public, down through those that it takes in, by the record alone, since nobody is asked about a letter; `may`, where
 *  neither is known; and `unseen`, where the call doesn't see it, or it is held no more. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export function tellsOfFew(eyes: Eyes, id: Calculation): "none" | "may" | "unseen" {
  const { analysis, renditions } = eyes.state.given;
  const facts = gradeFactsOf(analysis, eyes.ctx, id);
  if (!facts.ok) return "unseen";
  if (goesByNone(eyes, id)) return "none";
  const rests = renditions === undefined ? [] : facts.value.restsOn();
  const isPublic = rests.every(
    ({ whole, documents }) =>
      whole && documents.length > 0 && documents.every((one) => renditions !== undefined && wasPublic(renditions, one)),
  );
  return rests.length > 0 && isPublic ? "none" : "may";
}
