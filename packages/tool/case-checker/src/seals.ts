// An opened week beside the case it was opened for.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { checkOpening, type Opening } from "@civicsmith/slice-seal-format";
import type { SealCheck } from "../contract.ts";

/** Every text that stands whole in a case's facts, its records' ids among them. An id inside a sentence is that
 *  sentence's words and names nothing the case holds. */
function textsOf(value: JsonValue, into: Set<string> = new Set()): ReadonlySet<string> {
  if (typeof value === "string") into.add(value);
  else if (typeof value === "object" && value !== null) for (const one of Object.values(value)) textsOf(one, into);
  return into;
}

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export function checkSeals(document: CaseDocument, openings: readonly Opening[]): readonly SealCheck[] {
  const named = textsOf(document as unknown as JsonValue);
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
      lines: work.length,
      states: timestamp.states,
      differs: [
        ...checkOpening(opening),
        ...(isOfCase ? [] : [{ fault: "opening_other_case" } as const]),
        ...work.flatMap(({ record }, line) =>
          named.has(record) ? [] : [{ fault: "record_not_in_case", line } as const],
        ),
      ],
      limit: "shows_only_that_the_list_existed",
    };
  });
}
