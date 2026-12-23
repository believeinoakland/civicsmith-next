// The imported cases and their editions as they are held, and what an act or a read is refused of one it names.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { CaseDocument, PreviousEdition } from "@civicsmith/slice-case-document";
import type {
  EditionRefused,
  ImportedAsked,
  ImportedEditionId,
  ImportedFindingRef,
  ImportedRef,
  ImportId,
  ImportUnknown,
  PublisherShown,
} from "../contract.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { ImportState } from "./state.ts";
import { BRINGING, CHECKED, CHECKING, EDITION, GONE_EDITION, IMPORTED } from "./tables.ts";
import { bit, jsonOrNull, textOrNull } from "./values.ts";

export type Imported = {
  readonly id: ImportId;
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly latest: number;
};
export type Filing = "held_back" | "waits" | "done";
export type Edition = {
  readonly id: ImportedEditionId;
  readonly imported: ImportId;
  readonly number: number;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly title: string;
  readonly displayName: string | null;
  /** The address its signed text gives as the case's point of contact. */
  readonly address: string;
  readonly bar: CaseDocument["bar"];
  readonly previous: Pick<PreviousEdition, "edition" | "document"> | null;
  readonly signer: SshPublicKey | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly from: string | null;
  readonly bringing: Id<string>;
  /** When it was known to be published: as its bringing in began. */
  readonly knownAt: Instant;
  readonly rev: number;
  readonly filing: Filing;
  readonly filedBy: Actor;
  /** Whether a member's own act has its documents filed. */
  readonly isFiledByAct: boolean;
};

const importedRead = (row: Row): Imported => ({
  id: String(row.imported) as ImportId,
  team: String(row.team) as TeamSlug,
  case: String(row.case_id) as Id<"CASE">,
  latest: Number(row.latest),
});
export const editionRead = (row: Row): Edition => ({
  id: String(row.edition) as ImportedEditionId,
  imported: String(row.imported) as ImportId,
  number: Number(row.number),
  document: String(row.document) as Sha256Hex,
  manifest: String(row.manifest) as Sha256Hex,
  title: String(row.title),
  displayName: textOrNull(row.display_name),
  address: String(row.address),
  bar: jsonOrNull(row.bar),
  previous: jsonOrNull(row.previous),
  signer: textOrNull<SshPublicKey>(row.signer),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  from: textOrNull(row.came_from),
  bringing: String(row.bringing) as Id<string>,
  knownAt: String(row.known_at) as Instant,
  rev: Number(row.rev),
  filing: String(row.filing) as Filing,
  filedBy: String(row.filed_by) as Actor,
  isFiledByAct: bit(row.filed_act),
});

export function importedOf(state: ImportState, id: string): Imported | null {
  const row = state.row(sql`SELECT * FROM ${IMPORTED} WHERE imported = ${id}`);
  return row === null ? null : importedRead(row);
}
/** The imported cases that are of one team's case. */
export const importsOf = (state: ImportState, team: string, ofCase: string): readonly Imported[] =>
  state.rows(sql`SELECT * FROM ${IMPORTED} WHERE team = ${team} AND case_id = ${ofCase} ORDER BY n`).map(importedRead);
/** The editions of a case that are held, the newest first. */
export const editionsOf = (state: ImportState, imported: string): readonly Edition[] =>
  state.rows(sql`SELECT * FROM ${EDITION} WHERE imported = ${imported} ORDER BY number DESC`).map(editionRead);
export function editionOf(state: ImportState, id: string): Edition | null {
  const row = state.row(sql`SELECT * FROM ${EDITION} WHERE edition = ${id}`);
  return row === null ? null : editionRead(row);
}
export const isGone = (state: ImportState, id: string): boolean =>
  state.has(sql`SELECT 1 AS gone FROM ${GONE_EDITION} WHERE edition = ${id}`);

/** The edition a call names, or why it can't be had. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:tnxf4b — The removal of cited material is never silent
export function editionAsked(
  state: ImportState,
  { imported, edition }: ImportedAsked,
): Judged<Edition, EditionRefused> {
  if (importedOf(state, imported) === null) return refuse("import_unknown");
  const row = state.row(sql`SELECT * FROM ${EDITION} WHERE imported = ${imported} AND number = ${edition}`);
  if (row !== null) return accept(editionRead(row));
  const gone = sql`SELECT 1 AS gone FROM ${GONE_EDITION} WHERE imported = ${imported} AND number = ${edition}`;
  return refuse(state.has(gone) ? "edition_expunged" : "edition_not_held");
}
export function importAsked(state: ImportState, id: string): Judged<Imported, ImportUnknown> {
  const held = importedOf(state, id);
  return held === null ? refuse("import_unknown") : accept(held);
}

export const refOf = ({ imported, number }: Pick<Edition, "imported" | "number">): ImportedRef => ({
  imported,
  edition: number,
});
export const findingRef = (edition: Pick<Edition, "id" | "number">, finding: string): ImportedFindingRef =>
  ({ kind: "imported_finding", imported: edition.id, edition: edition.number, finding }) as ImportedFindingRef;

/** The last check of an edition that ended; `null` before the first. */
export type Checked = {
  readonly run: number;
  readonly at: Instant;
  readonly shown: PublisherShown;
  readonly row: Row;
};
export function checkedOf(state: ImportState, id: string): Checked | null {
  const row = state.row(sql`SELECT * FROM ${CHECKED} WHERE edition = ${id}`);
  return row === null
    ? null
    : { run: Number(row.run), at: String(row.at) as Instant, shown: String(row.shown) as PublisherShown, row };
}
export const shownOf = (state: ImportState, id: string): PublisherShown =>
  checkedOf(state, id)?.shown ?? "not_yet_checked";
/** Whether an edition waits to be checked, or is being: one never checked always does, and so does one whose publisher's
 *  keys are being read for a new check. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const isChecking = (state: ImportState, id: string): boolean =>
  checkedOf(state, id) === null ||
  state.has(
    sql`SELECT 1 AS due FROM ${CHECKING} WHERE edition = ${id} UNION ALL SELECT 1 FROM ${BRINGING} WHERE for_edition = ${id} AND listed = 0 AND state = 'coming'`,
  );
