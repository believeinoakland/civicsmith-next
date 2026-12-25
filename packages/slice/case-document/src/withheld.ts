// Which of a case's documents a leg's evidence is taken from, and what of them may be carried in no file.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseLeg, Material } from "@civicsmith/slice-case-facts";
import type { CaseDocument, CaseLists } from "../contract.ts";
import { capturesOf } from "./facts.ts";

/** The documents and observations of the case that a leg's evidence is taken from. */
export const materialsOf = (lists: CaseLists, leg: CaseLeg): readonly Material[] =>
  capturesOf(lists, leg).flatMap((capture) => lists.materials.get(capture) ?? []);

/** The digests that no file may be carried under, each with the document or observation it is of, `null` for a
 *  workbook's: the original of each thing that does not travel whole, and its text; and each workbook as it was
 *  supplied, whatever else it is listed as, but for one that held nothing to clean. What something carried whole is, or
 *  has as its text, is otherwise that thing's own. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
export function withheldDigests({ materials, calculations }: CaseDocument): ReadonlyMap<Sha256Hex, Material | null> {
  // A covered copy's text is its own, and is carried with it.
  const digestsOf = ({ sha256, text, travels }: Material): readonly Sha256Hex[] =>
    text === null || travels.as === "covered_copy" ? [sha256] : [sha256, text];
  const withheld = new Map<Sha256Hex, Material | null>();
  for (const one of materials)
    if (one.travels.as !== "whole") for (const digest of digestsOf(one)) withheld.set(digest, one);
  // A file that held nothing to clean is its own cleaned copy.
  for (const one of materials)
    if (one.travels.as === "cleaned_copy" && one.travels.nothingToClean) withheld.delete(one.sha256);
  for (const one of materials)
    if (one.travels.as === "whole") for (const digest of digestsOf(one)) withheld.delete(digest);
  for (const { workbook } of calculations)
    if (workbook !== null && !workbook.nothingToClean && !withheld.has(workbook.original))
      withheld.set(workbook.original, null);
  return withheld;
}
