// What is taken out here once a document is removed from the record for good: the address of each piece of it that the harm
// of a breach or a cure names, which is a digest of what the document held and where, and by which somebody outside could
// test that the team held it. The row stays, with the document's id.
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { partsRecordedOn, statementsOn } from "./kept.ts";
import { idOf, runIn, type State } from "./state.ts";
import { CONSEQUENCE, CURE, HARMED, IN_COPY, STATEMENT, STOOD } from "./tables.ts";
import { readAs, written } from "./values.ts";

/** What stands in the place of an address that went. */
export const NOWHERE = "";
type IsGone = (document: string) => boolean;
/** Whether a document was removed from the record for good, or its project was purged; each asked once. */
function goneNow(state: State): IsGone {
  const known = new Map<string, boolean>();
  return (document) => {
    const { record, whole } = state.given;
    const is = known.get(document) ?? !heldAndVisible(record, whole(), idOf(document)).ok;
    known.set(document, is);
    return is;
  };
}
/** The same value with no address in a document that is gone. A piece is named alike wherever it stands: its document and its
 *  address. */
function without(isGone: IsGone, value: unknown): unknown {
  if (Array.isArray(value)) return value.map((one) => without(isGone, one));
  if (typeof value !== "object" || value === null) return value;
  const { document, address } = value as { readonly document?: unknown; readonly address?: unknown };
  if (typeof document === "string" && typeof address === "string")
    return isGone(document) ? { ...value, address: NOWHERE } : value;
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, without(isGone, one)]));
}
/** What is held in the place of a value, or `null` where nothing in it goes. */
function anew(isGone: IsGone, held: unknown): string | null {
  const now = written(without(isGone, held));
  return now === written(held) ? null : now;
}

/** Takes the addresses out of all that was recorded on a determination itself: its round comes by each of a line. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:tnxf4b — The removal of cited material is never silent
export function takeAddresses(state: State, tx: Transaction, determination: string): void {
  const isGone = goneNow(state);
  for (const { undone_document: document } of state.rows(
    sql`SELECT DISTINCT undone_document FROM ${CURE} WHERE breach = ${determination} AND undone_document IS NOT NULL AND undone_address <> ${NOWHERE}`,
  ))
    if (isGone(String(document)))
      runIn(
        tx,
        sql`UPDATE ${CURE} SET undone_address = ${NOWHERE} WHERE breach = ${determination} AND undone_document = ${String(document)}`,
      );
  for (const part of partsRecordedOn(state, determination)) {
    const { consequence, extent, affected } = part;
    const rests = anew(isGone, extent);
    if (rests !== null) runIn(tx, sql`UPDATE ${CONSEQUENCE} SET extent = ${rests} WHERE consequence = ${consequence}`);
    if (affected.is === "person" && affected.named !== null && isGone(affected.named.in.document))
      runIn(tx, sql`UPDATE ${HARMED} SET address = ${NOWHERE} WHERE consequence = ${consequence}`);
    for (const { act, shownBy } of statementsOn(state, consequence)) {
      const shown = anew(isGone, shownBy);
      if (shown !== null) runIn(tx, sql`UPDATE ${STATEMENT} SET shown_by = ${shown} WHERE act = ${act}`);
    }
    takePieces(state, tx, consequence, isGone);
  }
}
/** The same of the pieces pinned for a part, and of how each stood in a newer copy: these say nothing once the document is
 *  gone, and go whole. */
function takePieces(state: State, tx: Transaction, about: string, isGone: IsGone): void {
  for (const { name } of state.rows(
    sql`SELECT DISTINCT name FROM ${STOOD} WHERE about = ${about} AND what = 'piece'`,
  )) {
    const [document = ""] = readAs<readonly string[]>(name);
    if (isGone(document))
      runIn(tx, sql`DELETE FROM ${STOOD} WHERE about = ${about} AND what = 'piece' AND name = ${String(name)}`);
  }
  for (const { document } of state.rows(sql`SELECT DISTINCT document FROM ${IN_COPY} WHERE about = ${about}`))
    if (isGone(String(document)))
      runIn(tx, sql`DELETE FROM ${IN_COPY} WHERE about = ${about} AND document = ${String(document)}`);
}
