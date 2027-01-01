// The records a case names, by the fields that give an id. They are read one by one and not gathered from every text,
// since a title or a sentence may hold any id its writer typed.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDetermination, CaseDocument, CaseOutcome } from "@civicsmith/slice-case-document";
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

const ofDetermination = ({ determination, act, norms, rules = [], rests }: CaseDetermination): readonly Named[] => [
  [determination, "determination"],
  ...(act.numbersFrom ?? []).flatMap(({ paper }): readonly Named[] =>
    paper?.is === "rule" ? [[paper.norm, "standard"]] : [],
  ),
  ...[...norms, ...rules].map(({ norm }): Named => [norm, "standard"]),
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

// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export function recordsNamed(document: CaseDocument): readonly RecordNamed[] {
  const members = new Set(document.findings.map(({ key }) => key));
  const { chain, materials, calculations, determinations, leftOut, outcomes, previous } = document;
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
    ...(leftOut?.rules ?? []).map(({ norm }): Named => [norm, "standard"]),
    ...[
      ...(leftOut?.evidence ?? []),
      ...(leftOut?.ends ?? []),
      ...(leftOut?.suggestions ?? []).flatMap(({ things }) => things),
    ].flatMap(({ thing }): readonly Named[] =>
      thing.is === "rule"
        ? [[thing.norm, "standard"]]
        : thing.is === "published_finding"
          ? [
              [thing.case, "case"],
              [thing.finding, "question"],
            ]
          : [],
    ),
    ...outcomes.flatMap(ofOutcome),
    ...(previous?.findings ?? []).map(({ inquiry }): Named => [inquiry, "question"]),
  ];
  const named = new Map<string, RecordNamed>();
  for (const [id, as] of all) if (!named.has(id)) named.set(id, { id, as });
  return [...named.values()];
}
