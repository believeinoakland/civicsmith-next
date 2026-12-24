// What a new draft begins with where it is to be the next edition of a published case: the newest edition's findings,
// title, addressee, area and related work, as anybody may be shown them, and its scope, with what that cites from the
// draft the edition was published from.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { FindingRole, MachineDraft, RelatedWork } from "@civicsmith/slice-case-document";
import { type EditionRef } from "@civicsmith/slice-public-docket";
import { publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { partsOf } from "./parts.ts";
import type { Shelf } from "./state.ts";
import { NAMING } from "./tables.ts";
import { isObject, type Loose } from "./values.ts";

/** The parts a next edition's draft begins with; one left out is not begun. */
export type Carried = {
  readonly [Part in "title" | "addressed" | "area" | "findings" | "related_work" | "scope"]?: NonNullable<
    C.DraftWords[Part]
  >;
};

const list = (value: unknown): readonly Loose[] => (Array.isArray(value) ? value.filter(isObject) : []);
const text = (value: unknown): string | null => (typeof value === "string" ? value : null);

/** The newest edition's facts as anybody may be shown them, each field an order withholds replaced; or none, where the
 *  whole is withheld or deleted. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function factsOf(shelf: Shelf, of: EditionRef): Loose {
  const edition = publishedEdition(shelf.state.given.publication, of);
  if (!edition.ok) return {};
  const { document } = edition.value;
  if (document.shown === "whole") return document.document as unknown as Loose;
  return document.shown === "in_part" && isObject(document.facts) ? document.facts : {};
}

/** The findings of the edition that no order withholds the role of, by the question each answers. */
function findingsOf(shelf: Shelf, facts: Loose): readonly C.DraftFinding[] {
  const questions = new Map(list(facts.chain).map((one) => [text(one.key), text(one.inquiry)]));
  return list(facts.findings).flatMap(({ key, role }): C.DraftFinding[] => {
    const question = questions.get(text(key));
    if (question === undefined || question === null || (role !== "relied_on" && role !== "supporting")) return [];
    const entry = `entry-${shelf.state.draw(8)}` as C.EntryKey;
    return [{ key: entry, question: question as Id<string>, role: role as FindingRole }];
  });
}

/** The scope as the draft that edition was published from holds it, by the naming that stands for the edition, which no
 *  act changes once it is published, whether or not the signing went on to close the draft: each sentence that the edition still shows. What a
 *  sentence cited of that draft's own exclusions is left behind with them. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function scopeOf(shelf: Shelf, facts: Loose, { case: of, edition }: EditionRef): readonly C.DraftSentence[] {
  const row = shelf.row(
    sql`SELECT draft FROM ${NAMING} WHERE project = ${shelf.project} AND case_id = ${of} AND edition = ${edition}`,
  );
  if (row === null) return [];
  const statements = isObject(facts.statements) ? facts.statements : {};
  const shown = new Set(list(statements.scope).map((one) => text(one.text)));
  return (partsOf(shelf, String(row.draft)).scope.words ?? [])
    .filter((one) => shown.has(one.text))
    .map((one) => ({ ...one, cites: one.cites.filter((cite) => !("to" in cite) || cite.to !== "exclusion") }));
}

// canon:krb8v7 — A published case is revised only as a new edition
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
// canon:r61a2m — The acknowledgment is fresh for each edition
// canon:qpfzb5 — Why the acknowledgment is checked for freshness and the manifest is not
export function carriedFrom(
  shelf: Shelf,
  of: EditionRef,
): { readonly words: Carried; readonly began: (part: C.DraftPart) => C.Began | null } {
  const facts = factsOf(shelf, of);
  const [title, area] = [text(facts.title), text(facts.area)];
  const addressed = isObject(facts.addressed) ? facts.addressed : {};
  const [to, what] = [text(addressed.to), text(addressed.for)];
  const findings = findingsOf(shelf, facts);
  const related = list(facts.relatedWork).filter((one) =>
    [one.team, one.title, one.address].every((line) => text(line) !== null),
  ) as unknown as readonly RelatedWork[];
  const scope = scopeOf(shelf, facts, of);
  const drafted = list(facts.machineDrafts) as unknown as readonly MachineDraft[];
  return {
    words: {
      ...(title === null ? {} : { title }),
      ...(to === null || what === null ? {} : { addressed: { to, for: what } }),
      ...(area === null ? {} : { area }),
      ...(findings.length === 0 ? {} : { findings }),
      ...(related.length === 0 ? {} : { related_work: related }),
      ...(scope.length === 0 ? {} : { scope }),
    },
    // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
    began: (part) => {
      const mark = drafted.find((one) => one.part === part);
      return mark === undefined ? null : { edition: of, edited: mark.then === "revised" };
    },
  };
}
