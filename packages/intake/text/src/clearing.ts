// What goes of a text: some of its units, all of it, and what is told of that. Nothing here goes without the index
// being told; what another text of the document has too, under the same numbers, stays there.
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accountOf, BATCH, producersOf } from "./held.ts";
import { completeOf } from "./missing.ts";
import type { Body, State, Writing } from "./state.ts";
import { BODY, ENDED, OF_BODY, PAGE, PAGE_PAST, READING, UNIT } from "./tables.ts";
import { packed } from "./values.ts";

/** A text as its row stands now. */
export function textAt(state: State, body: Body): Body {
  const now = state.bodiesOf(body.document).find((one) => one.body === body.body);
  if (now === undefined) throw new Error("text: a text is gone that is still written");
  return now;
}

function dropFromIndex(w: Writing, rows: readonly Row[]): void {
  const units = rows.map(({ n }) => n as unknown as C.UnitNumber);
  for (let i = 0; i < units.length; i += BATCH) w.index.drop(w.theirs, w.document, units.slice(i, i + BATCH));
}
/** Takes a page's own words from a text. */
export function dropUnits(w: Writing, body: Body, page: number): void {
  const other = w.state.bodiesOf(w.document).find((one) => one.told && one.body !== body.body) ?? body;
  dropFromIndex(
    w,
    w.run(
      sql`SELECT n FROM ${UNIT[body.side]} WHERE body = ${body.body} AND seq = ${page} AND at_seq = 0 AND page = ${page} AND (${other.body} = ${body.body} OR n NOT IN (SELECT n FROM ${UNIT[other.side]} WHERE body = ${other.body}))`,
    ),
  );
  w.run(
    sql`DELETE FROM ${UNIT[body.side]} WHERE body = ${body.body} AND seq = ${page} AND at_seq = 0 AND page = ${page}`,
  );
}
/** Takes a text away whole, and the account of a reading that never ended with it. `stays` is the text that some of its
 *  units may stand in too. */
export function dropText(w: Writing, body: Body, stays: Body | null = null): void {
  const units = w.run(
    stays === null
      ? sql`SELECT n FROM ${UNIT[body.side]} WHERE body = ${body.body}`
      : sql`SELECT n FROM ${UNIT[body.side]} WHERE body = ${body.body} AND n NOT IN (SELECT n FROM ${UNIT[stays.side]} WHERE body = ${stays.body})`,
  );
  dropFromIndex(w, units);
  for (const table of OF_BODY) w.run(sql`DELETE FROM ${table[body.side]} WHERE body = ${body.body}`);
  w.run(sql`DELETE FROM ${BODY[body.side]} WHERE body = ${body.body}`);
  w.run(sql`DELETE FROM ${READING.waiting} WHERE reading = ${body.reading}`);
}
/** Takes away what is nobody's of a document: a text neither told nor the landing's, and one read of bytes that may
 *  have been others. */
export function clearLeftOver(w: Writing, landing: Body): void {
  for (const one of w.state.bodiesOf(w.document)) {
    if (one.body === landing.body) continue;
    const unsound = w.state.isUnsound(w.document, one.begun);
    if (one.side === "held" && unsound) clearHeld(w, one);
    else if (one.side === "waiting" && (unsound || !one.told)) dropText(w, one, w.state.told(w.document));
  }
}
/** Clears the text a document holds, and tells what was cited from it. */
export function clearHeld(w: Writing, body: Body): void {
  const { why, chain } = accountOf(w.state, body);
  if (why === null) {
    leavePast(w, body, body.reading, null);
    const before = { reading: body.reading, chain };
    w.listener(w.theirs, { document: w.document, capture: body.capture, before, now: null, pages: null, pictures: [] });
    tellEnded(w, null, body.reading);
  }
  dropText(w, body);
}

/** Writes into a reading's account what only its text told, as that text goes: how whole it was, who read it, and each
 *  page as it was where the text that stays differs. */
// canon:7kjcr1 — Reading provenance
export function leavePast(
  w: Writing,
  body: Body,
  reading: C.ReadingId,
  stays: Body | null,
  complete: C.ReadingPast["complete"] = completeOf(w.state, body),
): void {
  w.run(
    sql`UPDATE ${READING.held} SET complete = ${complete}, producers = ${packed(producersOf(w.state, body))} WHERE reading = ${reading}`,
  );
  const last = stays ?? { side: body.side, body: -1 };
  w.run(
    sql`INSERT OR REPLACE INTO ${PAGE_PAST} (reading, page, document, producers, chars, digest)
      SELECT ${reading}, a.page, a.document, a.record ->> '$.producers', a.record ->> '$.chars', a.record ->> '$.textSha256'
      FROM ${PAGE[body.side]} a LEFT JOIN ${PAGE[last.side]} b ON b.body = ${last.body} AND b.page = a.page
      WHERE a.body = ${body.body} AND (b.page IS NULL OR a.record ->> '$.textSha256' IS NOT b.record ->> '$.textSha256' OR a.record ->> '$.producers' <> b.record ->> '$.producers')`,
  );
}

/** Writes that a reading ended, or that a text was cleared. */
export function tellEnded(w: Writing, reading: C.ReadingId | null, before: C.ReadingId | null): void {
  w.run(
    sql`INSERT INTO ${ENDED} (position, document, reading, before, at) VALUES (${w.next("ended")}, ${w.document}, ${reading}, ${before}, ${w.at})`,
  );
}
