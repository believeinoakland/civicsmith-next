// What other packages read through the handle. The published lane is section E's.
import type { Row, TableDeclaration } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { State } from "./state.ts";
import { MOVED, UNDER_HOLD } from "./tables.ts";
import { limitOf } from "./values.ts";

export { restingReader } from "./readings.ts";

/** A page of a table that is a feed: a position is a row's own place in the order they were written. */
function fed(handle: C.Docket, table: TableDeclaration, after: C.DocketPosition | null, limit: number) {
  const rows: readonly Row[] = State.of(handle).rows(
    sql`SELECT * FROM ${table} WHERE write_order > ${after ?? 0} ORDER BY write_order LIMIT ${limitOf(limit, DOCKET_PAGE_MAX)}`,
  );
  const last = rows.at(-1)?.write_order;
  return { rows, next: last === undefined ? after : (Number(last) as C.DocketPosition) };
}

export const docketMovedAfter: typeof C.docketMovedAfter = (handle, after, limit) => {
  const { rows, next } = fed(handle, MOVED, after, limit);
  const moved = rows.map((row) => {
    const value = JSON.parse(String(row.value));
    return {
      position: Number(row.write_order),
      at: row.at,
      case: row.case_id,
      edition: Number(row.edition),
      project: row.project,
      filing: row.filing,
      happened: row.happened,
      ...(row.happened === "contests" ? { stands: value } : { kind: value }),
    } as unknown as C.DocketMoved;
  });
  return { moved, next };
};

export const docketExpungedUnderHold: typeof C.docketExpungedUnderHold = (handle, after, limit) => {
  const { rows, next } = fed(handle, UNDER_HOLD, after, limit);
  const expunged = rows.map((row) => ({
    position: Number(row.write_order),
    what: JSON.parse(String(row.what)),
    ground: row.ground,
    by: row.by_actor,
    at: row.at,
    hold: row.hold,
  }));
  return { expunged, next } as unknown as ReturnType<typeof C.docketExpungedUnderHold>;
};

export const publishedLane: typeof C.publishedLane = (_handle) => {
  throw new Error("not built");
};
