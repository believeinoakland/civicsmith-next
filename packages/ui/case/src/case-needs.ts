// What a case still needs before it could be published, each in words, with where in it and the way to mend it. The checks
// decide; nothing is judged here.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseFault, CaseWant } from "@civicsmith/slice-case-checks";
import type { StatementKind } from "@civicsmith/slice-case-document";
import type { Missing } from "@civicsmith/slice-review-copies";
import {
  called,
  identifier,
  layout,
  type Phrase,
  row,
  said,
  section,
  strong,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type CaseView, documentsHeld, evidenceOf, findingHere, projectOf, questionByKey } from "./case-seen.ts";
import { asked, biasOf, documentAmong, isOwner, line, sentences, small, unreadSaid, valueIn, way } from "./parts.ts";

/** Something a check found, of the case as an owner would sign it or of the draft's copy. */
type Fault = CaseFault | Missing;

/** Under which heading of this page each thing is mended that is mended here. */
const HERE: Readonly<Partial<Record<Fault["check"], Phrase>>> = {
  no_relied_on_finding: "screen.case.findings",
  finding_below_bar: "screen.case.findings",
  person_without_basis: codeWord("case-document", "people"),
  contradiction_undisclosed: "screen.case.tensions",
  calculation_undisclosed: "screen.case.tensions",
  metadata_missing: "screen.case.details",
  framing_carried: "screen.case.each-sentence",
  not_factual: "screen.case.each-sentence",
};
const PARTS: Readonly<Record<"account" | StatementKind, Phrase>> = {
  account: codeWord("case-document", "account"),
  says: codeWord("case-document", "says"),
  why_this_subject: codeWord("case-document", "why_this_subject"),
  scope: codeWord("case-document", "scope"),
  left_out: codeWord("case-document", "left_out"),
  acknowledgment: "screen.case.bias",
  what_changed: codeWord("case-document", "what_changed"),
};

const under = (heading: Phrase): View => sentences(said("screen.case.mend-here"), strong(said(heading)));

/** Where in the case a fault lies, as far as it says. */
function placeOf(view: CaseView, fault: Fault): View {
  const facts = evidenceOf(view);
  const question = questionByKey(view, fault.finding);
  const title =
    fault.material === null ? null : (facts?.materials?.find(({ sha256 }) => sha256 === fault.material)?.title ?? null);
  const name = "name" in fault ? fault.name : null;
  return line(
    fault.finding === null ? null : question === null ? said("screen.case.a-finding") : findingHere(view, question),
    fault.leg === null ? null : said({ key: "screen.published.leg-of", values: { n: fault.leg + 1 } }),
    fault.axis === null ? null : said(codeWord("basis", fault.axis)),
    fault.material === null ? null : title === null ? said("screen.document.a-document") : called(title),
    fault.calculation === null ? null : identifier(fault.calculation),
    fault.part === null ? null : said(PARTS[fault.part]),
    fault.sentence === null ? null : said({ key: "screen.case.sentence-at", values: { n: fault.sentence + 1 } }),
    name === null ? null : written(name),
    fault.hour === null ? null : said(codeWord("case-judging", fault.hour)),
    "why" in fault && fault.why !== null ? said(codeWord("publication.edition-refusal", fault.why)) : null,
  );
}

function faultRow(view: CaseView, fault: Fault, at: number): View {
  const isUnmade = "unmade" in fault && fault.unmade;
  const here = fault.part !== null ? PARTS[fault.part] : (HERE[fault.check] ?? null);
  return row({
    key: `fault-${at}`,
    mark: withIcon("clock"),
    words: isUnmade
      ? undetermined(said(codeWord("review-copies", fault.check)))
      : said(codeWord("review-copies", fault.check)),
    beneath: isUnmade ? said("screen.case.check-unmade") : placeOf(view, fault),
    says: here === null ? null : small(under(here)),
  });
}

/** Something wanted, with the way to what it is about. */
// canon:8ghvb1 — Undetermined is a first-class answer
function wantRow(view: CaseView, want: CaseWant, at: number): View {
  const document = "document" in want ? want.document : want.want === "how_they_know" ? want.material : null;
  return row({
    key: `want-${at}`,
    mark: withIcon("clock"),
    words: said(codeWord("case-checks.want", want.want)),
    beneath: line(
      "finding" in want ? findingHere(view, want.finding) : null,
      document === null ? null : documentAmong(documentsHeld(view), document),
      want.want === "calculation_stated" ? identifier(want.calculation) : null,
      want.want === "calculation_stated" ? said(codeWord("case-checks", want.why)) : null,
      want.want === "readable" ? said(codeWord("review-copies.evidence-part", want.part)) : null,
    ),
    says:
      want.want === "conflict_acknowledged"
        ? small(under("screen.case.tensions"))
        : want.want === "factual_only"
          ? small(under("screen.case.each-sentence"))
          : null,
  });
}

/** What the case still needs: for an owner by every check as the record stands now, for anybody else as the draft's copy
 *  was drawn, less what only owners may be told. That it needs nothing is said only where every check was made. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export function needs(view: CaseView): View {
  const { check, copy } = view.readings;
  const isTheirs = isOwner(view);
  const read = isTheirs ? asked(check) : asked(copy);
  const checked = isTheirs ? valueIn(check)?.given : undefined;
  const drawn = isTheirs ? undefined : valueIn(copy)?.copy.missing;
  const rows: readonly View[] = [
    ...(checked?.wants ?? []).map((one, at) => wantRow(view, one, at)),
    ...(checked?.faults ?? drawn?.missing ?? []).map((one, at) => faultRow(view, one, at)),
  ];
  const isWhole = checked !== undefined ? checked.ready : drawn?.judged === "whole" && !drawn.more;
  return section(
    "screen.case.needs",
    layout(
      "stack",
      unreadSaid(read),
      rows.length === 0 ? null : layout("sheet", ...rows),
      read.is !== "read"
        ? null
        : rows.length === 0
          ? layout("note", said(isWhole ? "screen.case.needs-nothing" : "screen.case.needs-untold"))
          : null,
      rows.length > 0 && drawn?.judged === "undetermined" ? small(said("screen.case.needs-untold")) : null,
      drawn?.more === true ? small(said("screen.case.needs-more")) : null,
      checked !== undefined && !checked.foreseen ? small(said("screen.case.not-foreseen")) : null,
      small(said("screen.case.needs-never-block")),
    ),
    { means: "screen.case.needs-means" },
  );
}

/** The way to the declared bias of the draft's project. */
export const toBias = (view: CaseView): View =>
  layout("links", way(biasOf(projectOf(view.address)), "screen.case.to-bias"));
