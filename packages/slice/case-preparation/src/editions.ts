// Which edition of which case a draft stands for, as this package keys what holds for one edition; and the case's own
// published editions.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DraftStands } from "@civicsmith/slice-case-drafts";
import { type EditionRef, editionsOf, isPublished } from "@civicsmith/slice-publication";
import type { Pins } from "./pins.ts";
import type { Shelf } from "./state.ts";
import { CASE_OF, PREPARATION } from "./tables.ts";
import { json, textOrNull } from "./values.ts";

/** What is kept for the edition a draft stands for is kept under: a case and a number, or the draft itself while it is a
 *  new case's. A draft whose new case has been published reads as it did before. */
export const editionKey = (shelf: Shelf, draft: string, stands: DraftStands): string =>
  stands.as === "new_case" || stands.case === caseOf(shelf, draft) ? `${draft} 1` : `${stands.case} ${stands.edition}`;

/** The id a new case was given at its draft's first preparation, or `null`. */
export const caseOf = (shelf: Shelf, draft: string): Id<"CASE"> | null =>
  textOrNull<Id<"CASE">>(
    shelf.row(sql`SELECT case_id FROM ${CASE_OF} WHERE project = ${shelf.project} AND draft = ${draft}`)?.case_id,
  );

/** The edition a key stands for, `null` for a new case with no id yet. */
export function editionOf(shelf: Shelf, key: string): EditionRef | null {
  const [of = "", number = "1"] = key.split(" ");
  const named = of.startsWith("CASE-") ? (of as Id<"CASE">) : caseOf(shelf, of);
  return named === null ? null : { case: named, edition: Number(number) };
}
export function isOut(shelf: Shelf, key: string): boolean {
  const at = editionOf(shelf, key);
  return at !== null && isPublished(shelf.state.given.publication, at);
}

/** The prepared case that an edition was published from, by the digest of its signed text; `null` where none here is. */
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
export function publishedFrom(shelf: Shelf, at: EditionRef): Row | null {
  const edition = editionsOf(shelf.state.given.publication, at.case).find((one) => one.edition === at.edition);
  if (edition === undefined) return null;
  return shelf.row(
    sql`SELECT * FROM ${PREPARATION} WHERE project = ${shelf.project} AND case_id = ${at.case} AND edition = ${at.edition} AND sha256 = ${edition.sha256} ORDER BY n DESC LIMIT 1`,
  );
}

/** How members were credited in the last published edition of the case a key's edition is of; none for a first one. */
// canon:9xr2xx — Choose how I am named for my observation in a case
export function creditsBefore(
  shelf: Shelf,
  key: string,
): { readonly edition: number; readonly credits: Pins["credits"] } {
  const at = editionOf(shelf, key);
  const last =
    at === null
      ? undefined
      : editionsOf(shelf.state.given.publication, at.case).findLast((one) => one.edition < at.edition);
  const from =
    at === null || last === undefined ? null : publishedFrom(shelf, { case: at.case, edition: last.edition });
  return { edition: last?.edition ?? 0, credits: from === null ? [] : json<Pins>(from.pins).credits };
}
