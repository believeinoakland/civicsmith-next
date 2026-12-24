// An opened week beside the case it was opened for.

import { type CaseDocument } from "@civicsmith/slice-case-document";
import { recordsNamed } from "@civicsmith/slice-case-judging";
import { checkOpening, type Opening } from "@civicsmith/slice-seal-format";
import type { SealCheck, SealLimits } from "../contract.ts";

const LIMITS: SealLimits = [
  "authority_not_checked",
  "case_and_edition_not_sealed",
  "work_is_the_teams_word",
  "other_lists_not_shown",
  "maker_not_shown",
  "cited_is_not_worked_on",
  "openings_not_compared",
];

/** The records a line of a seal may name: those the case does, but for the project itself. */
const recordsIn = (document: CaseDocument): ReadonlySet<string> =>
  new Set(recordsNamed(document).flatMap(({ id, as }) => (as === "project" ? [] : [id])));

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export function checkSeals(document: CaseDocument, openings: readonly Opening[]): readonly SealCheck[] {
  const named = recordsIn(document);
  return openings.map((opening, given) => {
    const { week, part, parts, work, timestamp } = opening;
    const isOfCase =
      opening.team === document.team.slug &&
      opening.case === document.case &&
      opening.edition === document.edition &&
      opening.project.project === document.project;
    return {
      given,
      week,
      part,
      parts,
      lines: work.map(({ record, as }) => ({ record, as })),
      states: timestamp.states,
      differs: [
        ...checkOpening(opening),
        ...(isOfCase ? [] : [{ fault: "opening_other_case" } as const]),
        ...work.flatMap(({ record }, line) =>
          named.has(record) ? [] : [{ fault: "record_not_in_case", line } as const],
        ),
      ],
      limits: LIMITS,
    };
  });
}
