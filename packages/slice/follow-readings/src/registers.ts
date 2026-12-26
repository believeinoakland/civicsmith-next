// A register as its page states it, read by the reader of the system that publishes it.
import {
  detectRegister,
  MAX_REGISTER_BYTES,
  type RegisterKind,
  type RegisterPage,
  type RegisterReading,
  type RegisterRow,
  readRegister,
} from "@civicsmith/found-readers-civic";
import type { SourceRow } from "@civicsmith/found-row-changes";
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { markupOf, over, type Unread, unread } from "./files.ts";
import { jurisdictionOf, type State } from "./state.ts";

const KINDS: readonly RegisterKind[] = ["courtlistener_docket", "cpuc_proceeding", "ecourt_roa"];

/** Whether a document came by a member's own act: by their own browser, as a file they gave, or fetched for them signed
 *  in. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
const isMembers = (state: State, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>).some(
    ({ came, signedIn }) =>
      came === "own_browser" || came === "given" || came === "in_person" || (came === "fetched" && signedIn === true),
  );

/** Reads the register that a page is, or says why none is read of it. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export async function registerOf(
  state: State,
  ctx: CallContext,
  document: string,
  address: string,
): Promise<{ readonly ok: true; readonly reading: RegisterReading } | Unread> {
  const read = await markupOf(state, ctx, document, MAX_REGISTER_BYTES);
  if (!read.ok) return read;
  const page: RegisterPage = { locator: address, text: read.text, memberCapture: isMembers(state, document) };
  const jurisdiction = jurisdictionOf(state);
  const judged = KINDS.map((kind) => ({ kind, is: detectRegister(kind, page, jurisdiction) }));
  const matched = judged.filter(({ is }) => is.match);
  const found = matched.find(({ is }) => is.match && is.confidence === "certain") ?? matched[0];
  if (found === undefined) {
    // Where the words of a system are lacking no page of it is told apart, so it can't be said that this is none.
    const isUntold = judged.some(
      ({ is }) => !is.match && (is.code === "no_register_words" || is.code === "no_language"),
    );
    return unread(isUntold ? "words_lacking" : "no_rows");
  }
  const reading = readRegister(found.kind, page, jurisdiction);
  if (!("ok" in reading)) return reading.failed === null ? { ok: true, reading } : unread("no_rows");
  return "size" in reading ? over(reading.size, reading.limit) : unread("words_lacking");
}

/** The list that a register's page is of, or `null` where it holds part of it alone: one page of several, or fewer rows
 *  than it says there are. One that says nothing of its pages is taken for the whole. */
export function listOfRegister(reading: RegisterReading): string | null {
  if (reading.incomplete === "page_of_several" || reading.incomplete === "rows_short") return null;
  // A proceeding's card holds no register, so its rows were not emptied.
  return `${reading.kind} ${reading.register ? "register" : "card"}`;
}
/** The number of the proceeding, for telling two apart; `null` where the page states none. */
export const numberOf = ({ proceeding: { number, numberAsWritten } }: RegisterReading): string | null =>
  number?.normal ?? numberAsWritten;

/** A register's row as it is compared. One that the page keys by its place among those of its day is told by its words. */
export const rowOfRegister =
  ({ keyBasis }: RegisterReading) =>
  (row: RegisterRow): SourceRow => {
    const words = [row.date, row.text].filter((word) => word !== null).join(" ");
    const documents = row.documents.map(({ document, description }) => ({ document, description }));
    return {
      key: keyBasis === "date_order" ? words || null : row.key,
      fields: [
        { field: "entry", value: row.entryId },
        { field: "date", value: row.date },
        { field: "text", value: row.text },
        { field: "filer", value: row.filer },
        { field: "kind", value: row.kindAsWritten },
        { field: "documents", value: documents.length === 0 ? null : documents },
      ],
    };
  };

/** What a register says of its proceeding, by field. */
export function aboutProceeding({ proceeding, parties }: RegisterReading): ReadonlyMap<string, JsonValue> {
  const named = parties.map(({ name, roleAsWritten }) => ({ name, role: roleAsWritten }));
  return new Map<string, JsonValue>([
    ["number", proceeding.numberAsWritten],
    ["caption", proceeding.caption],
    ["forum", proceeding.forumAsWritten],
    ["kind", proceeding.kindAsWritten],
    ["status", proceeding.statusAsWritten],
    ["filed", proceeding.filed],
    ...Object.entries(proceeding.fieldsAsWritten),
    ["parties", named.length === 0 ? null : named],
  ]);
}
