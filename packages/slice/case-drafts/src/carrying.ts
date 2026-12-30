// What a new draft begins with where it is to be the next edition of a published case: the newest edition's findings,
// title, addressee, area and related work, and its scope, with what that cites from the draft the edition was published
// from.
import { sql } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { must } from "./outcome.ts";
import { partsOf } from "./parts.ts";
import type { Shelf } from "./state.ts";
import { NAMING } from "./tables.ts";

/** The parts a next edition's draft begins with; one left out is not begun. */
export type Carried = {
  readonly [Part in "title" | "addressed" | "area" | "findings" | "related_work" | "scope"]?: NonNullable<
    C.DraftWords[Part]
  >;
};

/** The findings of the edition, by the question each answers. */
function findingsOf(shelf: Shelf, facts: CaseDocument): readonly C.DraftFinding[] {
  const questions = new Map(facts.chain.map((one) => [one.key, one.inquiry]));
  return facts.findings.flatMap(({ key, role }): C.DraftFinding[] => {
    const question = questions.get(key);
    return question === undefined ? [] : [{ key: `entry-${shelf.state.draw(8)}` as C.EntryKey, question, role }];
  });
}

/** The scope as the draft that edition was published from holds it, by the naming that stands for the edition,
 *  which no act changes once it is published, whether or not the signing went on to close the draft: each sentence
 *  that the edition has. What a sentence cited of that draft's own exclusions is left behind with them. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function scopeOf(shelf: Shelf, facts: CaseDocument, { case: of, edition }: EditionRef): readonly C.DraftSentence[] {
  const row = shelf.row(
    sql`SELECT draft FROM ${NAMING} WHERE project = ${shelf.project} AND case_id = ${of} AND edition = ${edition}`,
  );
  if (row === null) return [];
  const stated = new Set(facts.statements.scope.map((one) => one.text));
  return (partsOf(shelf, String(row.draft)).scope.words ?? [])
    .filter((one) => stated.has(one.text))
    .map((one) => ({ ...one, cites: one.cites.filter((cite) => !("to" in cite) || cite.to !== "exclusion") }));
}

// canon:krb8v7 — A published case is revised only as a new edition
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
// canon:qpfzb5 — Why the acknowledgment is given anew for each edition and the manifest is not
export function carriedFrom(
  shelf: Shelf,
  of: EditionRef,
): { readonly words: Carried; readonly began: (part: C.DraftPart) => C.Began | null } {
  const { publication } = shelf.state.given;
  const facts = must(publishedEdition(publication, of), "the newest edition").document.document;
  const { title, addressed, area, relatedWork } = facts;
  const findings = findingsOf(shelf, facts);
  const scope = scopeOf(shelf, facts, of);
  return {
    words: {
      title,
      addressed: { to: addressed.to, for: addressed.for },
      area,
      ...(findings.length === 0 ? {} : { findings }),
      ...(relatedWork.length === 0 ? {} : { related_work: relatedWork }),
      ...(scope.length === 0 ? {} : { scope }),
    },
    // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
    began: (part) => {
      const mark = facts.machineDrafts.find((one) => one.part === part);
      return mark === undefined ? null : { edition: of, edited: mark.then === "revised" };
    },
  };
}
