// The standing lines and person facts in the order of their ids, for the rendering of an export: read only from the
// tables whose rows travel, so no declared tie, address or contact is among them, whoever calls.
import { type IdKind, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import type { Line, Organisations, PersonFact } from "../contract.ts";
import { LINE_ID, PERSON_FACT_ID } from "./declare.ts";
import { lineView } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { factView } from "./people.ts";
import { text } from "./shapes.ts";
import { OrgState } from "./state.ts";
import { LINE, LINE_WITHDRAWAL, PERSON_FACT } from "./tables.ts";

/** The most records one page holds. */
const LISTED_MAX = 1000;
/** How many rows are read from storage at a time. */
const BATCH = 200;

type Listed<T> = Outcome<Page<T>, "arguments_malformed" | "position_malformed">;

/** A page of what the rows after an id give the call, in the order of the ids; the next page's place is the last
 *  record answered, so it tells of none passed over. */
function listed<T extends { readonly id: string }>(
  state: OrgState,
  kind: IdKind<string>,
  after: string | null,
  limit: number,
  rowsAfter: (cursor: string) => Statement,
  read: (row: Row) => T | null,
): Listed<T> {
  if (!Number.isInteger(limit) || limit < 1 || limit > LISTED_MAX) return refuse("arguments_malformed");
  if (after !== null && !parseId(kind, after).ok) return refuse("position_malformed");
  const seen: T[] = [];
  let cursor = after ?? "";
  for (;;) {
    const rows = state.rows(rowsAfter(cursor));
    for (const row of rows) {
      const one = read(row);
      if (one !== null) seen.push(one);
      if (seen.length > limit) break;
    }
    const last = rows.at(-1);
    if (seen.length > limit || last === undefined || rows.length < BATCH) break;
    cursor = text(last.id);
  }
  const items = seen.slice(0, limit);
  return accept({ items, next: seen.length > limit ? (items.at(-1)?.id ?? null) : null });
}

// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:ttfbje — A member's ties are seen by that member and by administrators
export function linesListed(
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Listed<Line> {
  const state = OrgState.of(organisations).serve();
  return listed(
    state,
    LINE_ID,
    after,
    limit,
    (cursor) =>
      sql`SELECT * FROM ${LINE} WHERE id > ${cursor} AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL}) ORDER BY id LIMIT ${BATCH}`,
    (row) => lineView(state, ctx, row, "no ties"),
  );
}

// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export function personFactsListed(
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Listed<PersonFact> {
  const state = OrgState.of(organisations).serve();
  return listed(
    state,
    PERSON_FACT_ID,
    after,
    limit,
    (cursor) =>
      sql`SELECT * FROM ${PERSON_FACT} WHERE id > ${cursor} AND withdrawn_at IS NULL ORDER BY id LIMIT ${BATCH}`,
    (row) => factView(state, ctx, row),
  );
}
