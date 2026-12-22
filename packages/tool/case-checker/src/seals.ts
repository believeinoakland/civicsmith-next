// An opened week beside the case it was opened for.

import type { CaseDocument } from "@civicsmith/slice-case-document";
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

type Target = CaseDocument["chain"][number]["legs"][number]["target"];

/** The ids a leg's target gives. A target of a new kind does not compile until it is judged here. */
function idsOf(target: Target): readonly string[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "inquiry":
      return [target.inquiry];
    case "published_case":
      return [target.case, target.finding];
    case "imported_finding":
      return [target.imported];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return [target.from, target.to];
  }
}

/** Every record the case names, by the fields that give an id. They are read one by one and not gathered from every
 *  text, since a title or a sentence may hold any id its writer typed. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
function recordsNamed({ case: of, project, chain, materials, calculations, previous }: CaseDocument): Set<string> {
  const withheld = [
    previous?.title,
    ...(previous?.findings ?? []).flatMap((one) => [one.claim, one.role, one.strength]),
  ];
  const named = new Set<string>([
    of,
    ...chain.flatMap(({ inquiry, dividedFrom, legs }) => [
      inquiry,
      ...(dividedFrom === null ? [] : [dividedFrom.parent, ...dividedFrom.siblings]),
      ...legs.flatMap(({ target }) => idsOf(target)),
    ]),
    ...materials.map(({ document }) => document),
    ...calculations.map(({ calculation }) => calculation),
    ...(previous?.findings ?? []).map(({ inquiry }) => inquiry),
    ...withheld.flatMap((one) => (typeof one === "object" && "withheldBy" in one ? [one.withheldBy.case] : [])),
  ]);
  named.delete(project);
  return named;
}

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export function checkSeals(document: CaseDocument, openings: readonly Opening[]): readonly SealCheck[] {
  const named = recordsNamed(document);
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
