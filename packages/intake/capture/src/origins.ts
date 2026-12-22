// What a document was cut or made from, and what was made from it: a file of an archive may be held as one document
// however many archives it lay in, and a redacted copy as one however many documents it was made from.
import type { Actor, Row } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import { documentRow, holderOf } from "./sight.ts";
import type { CaptureState } from "./state.ts";
import { ARRIVAL, CONFIDED, REDACTION } from "./tables.ts";
import { json, textOrNull } from "./values.ts";

/** The ways a document comes in that name the document it was cut or made from. */
const MADE: readonly string[] = ["unpacked", "redacted"];
/** The other ways that say that it was not published: handed over, and made in person. */
const NOT_PUBLIC: readonly string[] = ["given", "pulled", "in_person"];

const arrivalsAt = (state: CaptureState, document: string): readonly Row[] =>
  state.rows(
    sql`SELECT came, address, by_member, from_document, published FROM ${ARRIVAL} WHERE document = ${document}`,
  );
const isMade = (arrival: Row): boolean => MADE.includes(String(arrival.came));
const madeOf = (arrival: Row): string => String(arrival.from_document);

/** The documents that the approved redacted copies of a document are. A copy whose bytes were held already is the
 *  document that held them, so only the redaction says what each copy became. */
export const copiesOf = (state: CaptureState, document: string): readonly string[] =>
  state
    .rows(sql`SELECT approved FROM ${REDACTION} WHERE document = ${document} AND approved IS NOT NULL ORDER BY turn`)
    .map((row) => json<{ readonly document: string }>(row.approved).document);

/** Whether a document was published: it was fetched, or came with a public address, or something it was cut or made from
 *  was, that being gone included. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function isPublished(state: CaptureState, document: string, asked = new Set<string>()): boolean {
  if (asked.has(document)) return false;
  asked.add(document);
  return arrivalsAt(state, document).some(
    (one) =>
      one.address !== null ||
      Number(one.published) === 1 ||
      (isMade(one) ? isPublished(state, madeOf(one), asked) : !NOT_PUBLIC.includes(String(one.came))),
  );
}

/** Whether another member brought in a document, or something it was cut or made from that is none of the documents
 *  given. Whoever holds what they were handed stands in the place of who brought that in; and of what it was made from
 *  that is gone, only the arrival says who brought it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export function isBroughtByAnother(
  state: CaptureState,
  member: Actor,
  document: string,
  among: ReadonlySet<string>,
  asked = new Set<string>(),
): boolean {
  if (asked.has(document)) return false;
  asked.add(document);
  const row = documentRow(state, document);
  const stoodFor = row !== null && row.made === null && holderOf(row) === member ? String(row.brought_by) : member;
  return arrivalsAt(state, document).some((one) => {
    if (isMade(one)) {
      const from = madeOf(one);
      if (among.has(from)) return false;
      if (documentRow(state, from) !== null) return isBroughtByAnother(state, member, from, among, asked);
    }
    return one.by_member !== member && one.by_member !== stoodFor;
  });
}

/** Whose a document is, for a member: `mine` where they hold it, or something it was cut or made from; `anothers` where
 *  it, or any of that, was handed to somebody else, who holds it now. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export function whose(
  state: CaptureState,
  member: Actor,
  document: string,
  asked = new Set<string>(),
): "mine" | "anothers" | "nobodys" {
  const row = asked.has(document) ? null : documentRow(state, document);
  if (row === null) return "nobodys";
  asked.add(document);
  const holder = holderOf(row);
  if (holder === member) return "mine";
  const handed = state.row(
    sql`SELECT to_member FROM ${CONFIDED} WHERE document = ${document} AND act = 'handed' ORDER BY turn DESC LIMIT 1`,
  );
  if (textOrNull(handed?.to_member) === holder) return "anothers";
  const above = arrivalsAt(state, document)
    .filter(isMade)
    .map((one) => whose(state, member, madeOf(one), asked));
  return above.includes("anothers") ? "anothers" : above.includes("mine") ? "mine" : "nobodys";
}
