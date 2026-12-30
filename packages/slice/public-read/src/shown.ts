// What a page shows of an edition, read from its signed text: how each finding opens, which question each is of, its
// claim, and which documents were deleted from it.
import { ruleListKnown } from "@civicsmith/found-jurisdictions";
import { ratifyStatement, sha256Hex } from "@civicsmith/found-signatures";
import type { Id } from "@civicsmith/kernel-grammar";
import { againstBar, type Bar } from "@civicsmith/slice-basis";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { PartSignature, PublishedEdition } from "@civicsmith/slice-publication";
import type { DocumentTaken, EditionShown, FindingOpening, ListCorrected } from "../contract.ts";

/** The finding at a place among the case's own, with where its chain states it. */
function findingAt({ findings, chain }: CaseDocument, place: number) {
  const finding = findings[place];
  const chained = chain.find(({ key }) => key === finding?.key);
  if (finding === undefined || chained === undefined) throw new Error("public-read: a case has no such finding");
  return { finding, chained };
}

/** What an edition says of a question that is a finding of it. */
export function findingOf(document: CaseDocument, question: Id<"INQ">) {
  const key = document.chain.find(({ inquiry }) => inquiry === question)?.key;
  const place = document.findings.findIndex((one) => one.key === key);
  const { finding, chained } = findingAt(document, place);
  return { findingEdition: finding.edition, claim: chained.claim, opening: openingOf(document, place) };
}

/** The claim of the first finding the case relies on, in the case's order, or `null` for a case that relies on none. */
export function firstReliedOn(document: CaseDocument): string | null {
  const place = document.findings.findIndex(({ role }) => role === "relied_on");
  return place < 0 ? null : findingAt(document, place).chained.claim;
}

/** The axes a bar sets, without when and why it was declared. */
function barOf({ declaredAt: _at, reason: _why, ...axes }: NonNullable<CaseDocument["bar"]>): Bar {
  return axes;
}

/** What the finding at a place opens with. */
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
function openingOf(document: CaseDocument, place: number): FindingOpening {
  const { finding, chained } = findingAt(document, place);
  const { key, role, strength } = finding;
  const { bar } = document;
  return {
    key,
    question: chained.inquiry,
    role,
    bar: bar === null ? null : barOf(bar),
    strength: { capture: strength.capture, connection: strength.connection, testimony: strength.testimony },
    against: againstBar(bar, strength),
  };
}

/** How each finding opens, in the case's order. */
export const openings = (document: CaseDocument): readonly FindingOpening[] =>
  document.findings.map((_, place) => openingOf(document, place));

/** Each document deleted from the edition, by its place. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const documentsTaken = ({ case: of, document, standing }: PublishedEdition): readonly DocumentTaken[] =>
  document.document.materials.flatMap(({ sha256 }, at) =>
    standing.stamps.flatMap((one) =>
      one.is === "document_deleted" && one.material === sha256 ? [{ at, deleted: { case: of, entry: one.entry } }] : [],
    ),
  );

/** Each list by which the edition states an outcome and that a release corrected since, once, in the text's order. `known`
 *  says what became of a list. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
export function listsCorrected(
  { determinations }: Pick<CaseDocument, "determinations">,
  known: typeof ruleListKnown = ruleListKnown,
): readonly ListCorrected[] {
  const lists = determinations.flatMap(({ rules = [] }) =>
    rules.flatMap((rule) => ("none" in rule ? [] : [rule.list])),
  );
  return [...new Map(lists.map((one) => [one.sha256, one])).values()].flatMap((named) => {
    const its = known(named);
    if (its.is !== "corrected") return [];
    const { list, version } = named;
    return [{ list, version, by: its.by, why: its.corrections.map(({ why }) => why) }];
  });
}

/** The edition as a page gives it. */
export const editionShown = ({ document: { text }, ...edition }: PublishedEdition): EditionShown => ({
  ...edition,
  document: { text },
});

/** The statement a part's signature is over, as text. */
export function partStatement({ id, sha256 }: PartSignature): Uint8Array {
  const digest = sha256Hex(sha256);
  if (digest === null) throw new Error("public-read: a published digest is not one");
  return ratifyStatement(id, digest);
}
