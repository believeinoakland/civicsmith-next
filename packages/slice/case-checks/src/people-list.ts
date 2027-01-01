// A calculation that goes by people's race, ethnicity, sex, age or the like, and what a case may give of it: no figure,
// where the draft calls that fact material to the case and something that it was made of isn't known to have been public.
// A heading is a guess from a few words, so a word that nobody called material refuses nothing: an owner is asked about it
// (`person-facts.ts`), and may say that it tells no such fact of anybody.

import { personHeading } from "@civicsmith/found-jurisdictions";
import type { Id } from "@civicsmith/kernel-grammar";
import { whatItTells } from "@civicsmith/substrate-like-cases";
import type { Making } from "./making.ts";
import { calculationGraded, calculationIn } from "./once.ts";

type Calculation = Id<"CALC">;
/** Whether the heading of a column reads as a fact about a person; `null` where no list of words tells that. */
export function factReader(making: Making): ((heading: string) => boolean) | null {
  const reads = personHeading(making.state.given.jurisdiction().view);
  if (reads === null) return null;
  return (heading) => {
    const is = reads(heading);
    return is === "fact" || is === "both";
  };
}
/** The headings of the columns of declared tables that a calculation goes by, or one that it takes in, by the names that
 *  they have there, whatever a join calls them since. */
export function headingsBeneath(making: Making, id: Calculation): readonly string[] {
  const told = whatItTells(making.state.given.likeCases, making.ctx, id);
  return told.ok ? told.value.declared.map(({ column }) => column) : [];
}
/** Whether a calculation, or one that it takes in, is named with a fact about people that the draft calls material. */
function isCalledMaterial(making: Making, id: Calculation): boolean {
  const named = new Set(
    (making.asked.draft.parts.person_facts.words ?? []).flatMap(({ cites }) =>
      cites.flatMap((cite): readonly string[] => ("to" in cite && cite.to === "calculation" ? [cite.calculation] : [])),
    ),
  );
  const beneath = new Set<string>(named.size === 0 ? [] : [id]);
  // Each that it takes in is added as it is found, each once.
  for (const one of beneath) {
    if (named.has(one)) return true;
    const read = calculationIn(making.state, { of: making.ctx }, one);
    for (const { ref } of read.ok ? read.value.calculation.inputs : [])
      if ("calculation" in ref) beneath.add(ref.calculation);
  }
  return false;
}
/** Whether no figure of a calculation may stand in the case for what its list tells of people: by the record, or a
 *  member's word where anybody can get it, every document that it was made of was public, and those are told to be all, or it
 *  isn't so; as a letter is judged (`tellsOfFew` of `slice/filing-facts`). A document that the case can't state yet is
 *  wanted by itself. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
export function isOfPeopleList(making: Making, id: Calculation): boolean {
  const isFact = factReader(making);
  // Where no list of words tells a heading, whoever called the calculation material said what it is of.
  const goesBy = headingsBeneath(making, id).some((one) => isFact === null || isFact(one));
  if (!goesBy || !isCalledMaterial(making, id)) return false;
  const rests = calculationGraded(making.state, { of: making.ctx }, id)?.rests ?? [];
  const wasPublic = (document: Id<string>): boolean => {
    const one = making.stated(document);
    return one === null || one.covers.publicBy !== null;
  };
  return !(
    rests.length > 0 &&
    rests.every(({ whole, documents }) => whole && documents.length > 0 && documents.every(wasPublic))
  );
}
