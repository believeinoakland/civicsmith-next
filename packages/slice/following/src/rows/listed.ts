// What two readings of a register, or of a portal's listing, say otherwise, as rows. Pure.

import { type Change, compareRegisters, type RegisterReading, type RegisterRow } from "@civicsmith/found-readers-civic";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { RowChanged, RowCounts, RowsUnread } from "../../contract.ts";
import { fieldsOf, type NoRows, noRows } from "./compare.ts";
import type { Row } from "./values.ts";

export type Differences = { readonly rows: readonly RowChanged[]; readonly counts: RowCounts };

export function counted(rows: readonly RowChanged[]): Differences {
  const counts = noRows();
  for (const { became } of rows) counts[became] += 1;
  return { rows, counts };
}

/** A register's row by the fields its page gives. */
const registerRow = ({ entryId, date, text, filer, kindAsWritten, documents, sealing }: RegisterRow): Row => ({
  entry: entryId,
  date,
  text,
  filer,
  kind: kindAsWritten,
  sealing,
  documents: documents.length === 0 ? null : (documents as unknown as JsonValue),
});

const PARTIAL: readonly (string | null)[] = ["page_of_several", "rows_short"];

/** What two readings of one register say otherwise, or why that cannot be told: one read in part would tell rows as
 *  gone that were only not read. What the register says of its proceeding is told as a row of no key. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export function registerDifferences(before: RegisterReading, now: RegisterReading): Differences | RowsUnread | NoRows {
  if (PARTIAL.includes(before.incomplete) || PARTIAL.includes(now.incomplete)) return "not_the_same_list";
  const compared = compareRegisters(before, now);
  if (!compared.ok) {
    if (compared.code === "readings_differ") return "not_the_same_list";
    return (before.rows.length === 0) === (now.rows.length === 0) ? "no_rows" : "rows_in_one";
  }
  const [was, is] = [before, now].map(({ rows }) => new Map(rows.map((row) => [row.key, registerRow(row)])));
  const byKey = new Map<string | null, Change[]>();
  for (const change of compared.changes) byKey.set(change.key, [...(byKey.get(change.key) ?? []), change]);
  const rows = [...byKey].map(([key, changes]): RowChanged => {
    if (key === null)
      return {
        key,
        became: "changed",
        why: null,
        fields: changes.map(({ field, was: old, now: read }) => ({ field: field ?? "register", was: old, now: read })),
      };
    const [earlier, later] = [was?.get(key) ?? null, is?.get(key) ?? null];
    const became = earlier === null ? "added" : later === null ? "removed" : "changed";
    return { key, became, why: null, fields: fieldsOf(earlier, later) };
  });
  return counted(rows);
}

/** What two readings of a portal's listing list otherwise, each entry known by its address. A page that lists nothing
 *  where the other lists something is as likely an outage's as a listing's, and is set against nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function listingDifferences(
  before: ReadonlyMap<string, Row>,
  now: ReadonlyMap<string, Row>,
): Differences | NoRows {
  if ((before.size === 0) !== (now.size === 0)) return "rows_in_one";
  const rows: RowChanged[] = [];
  for (const [key, row] of now) {
    const held = before.get(key) ?? null;
    const fields = fieldsOf(held, row);
    if (held === null) rows.push({ key, became: "added", why: null, fields });
    else if (fields.length > 0) rows.push({ key, became: "changed", why: null, fields });
  }
  for (const [key, row] of before)
    if (!now.has(key)) rows.push({ key, became: "removed", why: null, fields: fieldsOf(row, null) });
  return counted(rows);
}
