// What of a reading's references is kept from a call, by the one slot that the composition root fills with what tells
// which texts are kept inside the team.
import { readExtent } from "@civicsmith/found-passages";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DocumentId, Entities, EntityId, KeptReader, LeftOut, Reference } from "../contract.ts";
import { EntitiesState, text, textOrNull } from "./state.ts";
import { REFERENCE, RESOLUTION, STALE } from "./tables.ts";

/** A reference as a read holds it, with whether a later reading no longer gives it. */
type Read = { readonly reference: Reference; readonly stale?: unknown };

/** Tells of a document whether a reference in it is kept from a call, or `null` where none is. */
export type KeptOf = (document: DocumentId) => IsKept | null;
export type IsKept = (one: Read) => boolean;

export function registerKeptReader(entities: Entities, kept: KeptReader): void {
  const state = EntitiesState.of(entities);
  if (state.kept !== null)
    throw new TypeError("entities: what tells of texts kept inside the team is registered already");
  state.kept = kept;
}

/** Whether nothing is ever kept from a call: a member's own session, a member who is away, and the scheduler's own call,
 *  which answers nobody. */
export const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

/** What a page of documents says to a call that anything may be kept from, whether or not anything was: said only where
 *  something was, it would confirm that a kept text names the entity asked about. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const notCounted = (ctx: CallContext): LeftOut => (isGivenAll(ctx) ? {} : { membersOnly: true });

/** Whether a resolution or an unresolved reference is kept from the call, by where its words stand; `null` for a
 *  document of which nothing is. The place of one that a later reading no longer gives is of an earlier reading, and
 *  nothing tells where that is by the current one, so it is kept wherever anything of its document is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function keptIn(state: EntitiesState, ctx: CallContext): KeptOf {
  // Until the slot is filled nothing says which texts are kept, so all are.
  const places = state.kept?.(ctx) ?? (isGivenAll(ctx) ? () => null : () => () => true);
  const asked = new Map<DocumentId, IsKept | null>();
  const test = (document: DocumentId): IsKept | null => {
    const isKept = places(document);
    if (isKept === null) return null;
    return ({ reference, stale }) => {
      const place = readExtent(reference.passage.extent);
      return stale !== undefined || !place.ok || isKept(place.extent);
    };
  };
  return (document) => {
    const known = asked.get(document);
    const isKept = known === undefined ? test(document) : known;
    asked.set(document, isKept);
    return isKept;
  };
}

/** Whether a reference is kept, by its row: its `body`, and in `gone` whether a later reading no longer gives it. */
export const isRowKept = (isKept: IsKept, { body, gone }: Row): boolean =>
  isKept({ reference: JSON.parse(text(body)) as Reference, ...(gone === 1 ? { stale: true } : {}) });

/** Of references read in one document, each with `read_at`, those that still stand (`standing` of `EntitiesState`): all
 *  but those read in a file that gave way. */
export function standingOf(state: EntitiesState, document: DocumentId, rows: readonly Row[]): readonly Row[] {
  const stands = state.standing();
  return rows.filter((row) => stands(document, textOrNull(row.read_at) as Instant | null));
}

/** The document's resolutions, to the entity where one is given, strongest first in the order that the reads of the
 *  strongest pick by: those given to the call; and those left out, kept from it or of a reference that no longer
 *  stands. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function resolutionsApart(
  state: EntitiesState,
  isKept: IsKept | null,
  document: DocumentId,
  entity: EntityId | null,
): { readonly given: readonly Row[]; readonly left: readonly Row[] } {
  const given: Row[] = [];
  const left: Row[] = [];
  const rows = state.rows(
    sql`SELECT r.*, f.body, f.unchecked, f.read_at, EXISTS (SELECT 1 FROM ${STALE} s WHERE s.document = r.document AND s.ref_key = r.ref_key) AS gone FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.document = ${document} AND (${entity} IS NULL OR r.entity = ${entity}) ORDER BY r.rank DESC, r.made_at, r.ref_key`,
  );
  const standing = new Set(standingOf(state, document, rows));
  for (const row of rows) (!standing.has(row) || (isKept !== null && isRowKept(isKept, row)) ? left : given).push(row);
  return { given, left };
}
