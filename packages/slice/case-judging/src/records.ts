// The records a case names, by the fields that give an id. They are read one by one and not gathered from every text,
// since a title or a sentence may hold any id its writer typed.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDetermination, CaseDocument, CaseOutcome, PreviousEdition } from "@civicsmith/slice-case-document";
import type { EntryRef } from "@civicsmith/slice-case-facts";
import type { RecordNamed } from "../contract.ts";

type Target = CaseDocument["chain"][number]["legs"][number]["target"];
type Named = readonly [id: Id<string>, as: RecordNamed["as"]];

/** The ids a leg's target gives. A target of a new kind does not compile until it is judged here. */
function ofTarget(target: Target): readonly Named[] {
  switch (target.kind) {
    case "content":
      return [[target.document, "document"]];
    case "inquiry":
      return [[target.inquiry, "question"]];
    case "published_case":
      return [
        [target.case, "case"],
        [target.finding, "question"],
      ];
    case "imported_finding":
      return [[target.imported, "imported"]];
    case "standard":
      return [[target.norm, "standard"]];
    case "calculation":
      return [[target.calculation, "calculation"]];
    case "occurrence":
      return [[target.obligation, "obligation"]];
    case "derived_connection":
      return [
        [target.from, "entity"],
        [target.to, "entity"],
      ];
  }
}

const ofDetermination = ({ determination, norms, rests }: CaseDetermination): readonly Named[] => [
  [determination, "determination"],
  ...norms.map(({ norm }): Named => [norm, "standard"]),
  ...rests.flatMap((on): readonly Named[] =>
    on.from === "published"
      ? [
          [on.case, "case"],
          [on.finding, "question"],
        ]
      : [],
  ),
];

/** The record an outcome is of its own. A cure has none: it joins two determinations. */
const ofOutcome = (outcome: CaseOutcome): readonly Named[] =>
  outcome.is === "success"
    ? [[outcome.success, "success"]]
    : outcome.is === "harm_addressed"
      ? [[outcome.consequence, "consequence"]]
      : [];

function ofPrevious(previous: PreviousEdition): readonly Named[] {
  // An edition is deleted by an entry of its own case's docket.
  if ("deletedBy" in previous) return [];
  const said = previous.findings.flatMap(({ claim, role, strength }): readonly unknown[] => [claim, role, strength]);
  return [
    ...previous.findings.map(({ inquiry }): Named => [inquiry, "question"]),
    ...[previous.title, ...said].flatMap((one): readonly Named[] =>
      typeof one === "object" && one !== null && "withheldBy" in one
        ? [[(one.withheldBy as EntryRef).case, "case"]]
        : [],
    ),
  ];
}

// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export function recordsNamed(document: CaseDocument): readonly RecordNamed[] {
  const members = new Set(document.findings.map(({ key }) => key));
  const { chain, materials, calculations, determinations, outcomes, previous } = document;
  const all: readonly Named[] = [
    [document.case, "case"],
    [document.project, "project"],
    ...chain.filter(({ key }) => members.has(key)).map(({ inquiry }): Named => [inquiry, "finding"]),
    ...materials.map((one): Named => [one.document, "document"]),
    ...calculations.map(({ calculation }): Named => [calculation, "calculation"]),
    ...chain.flatMap(({ inquiry, dividedFrom, legs }): readonly Named[] => [
      [inquiry, "question"],
      ...(dividedFrom === null
        ? []
        : [...(dividedFrom.parent === "not_published" ? [] : [dividedFrom.parent]), ...dividedFrom.siblings].map(
            (one): Named => [one, "question"],
          )),
      ...legs.flatMap(({ target }) => ofTarget(target)),
    ]),
    ...determinations.flatMap(ofDetermination),
    ...outcomes.flatMap(ofOutcome),
    ...(previous === null ? [] : ofPrevious(previous)),
  ];
  const named = new Map<string, RecordNamed>();
  for (const [id, as] of all) if (!named.has(id)) named.set(id, { id, as });
  return [...named.values()];
}
