// The standing lines in the order of their ids, for the rendering of an export: read only from the table whose rows
// travel, so no declared tie is among them, whoever calls.
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import type { Line, Organisations } from "../contract.ts";
import { LINE_ID } from "./declare.ts";
import { lineView } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { text } from "./shapes.ts";
import { OrgState } from "./state.ts";
import { LINE, LINE_WITHDRAWAL } from "./tables.ts";

/** The most records one page holds. */
const LISTED_MAX = 1000;
/** How many rows are read from storage at a time. */
const BATCH = 200;

/** A page of the standing lines after an id that the call may see, in the order of the ids; the next page's place is the
 *  last line answered, so it tells of none passed over. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:ttfbje — A member's ties are seen by that member and by administrators
export function linesListed(
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<Line>, "arguments_malformed" | "position_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!Number.isInteger(limit) || limit < 1 || limit > LISTED_MAX) return refuse("arguments_malformed");
  if (after !== null && !parseId(LINE_ID, after).ok) return refuse("position_malformed");
  const seen: Line[] = [];
  let cursor = after ?? "";
  const stands = state.standing();
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${LINE} WHERE id > ${cursor} AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL}) ORDER BY id LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      const one = lineView(state, ctx, row, "no ties", stands);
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
