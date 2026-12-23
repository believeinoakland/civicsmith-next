// The readings that ended, for the packages that act on what a document says.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { Acquiring, AcquisitionFeedPosition, ReadingId } from "../contract.ts";
import { AcquisitionState } from "./state.ts";
import { CHANGE } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** The most one page of the feed holds. */
const CHANGES_MOST = 1000;

export function readingsAfter(acquiring: Acquiring, after: AcquisitionFeedPosition | null, limit: number) {
  const state = AcquisitionState.of(acquiring);
  const most = Number.isInteger(limit) && limit >= 1 ? Math.min(limit, CHANGES_MOST) : 1;
  const readings = state
    .rows(sql`SELECT * FROM ${CHANGE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`)
    .map((row) => ({
      position: Number(row.position) as AcquisitionFeedPosition,
      document: String(row.document) as Id<string>,
      reading: textOrNull<ReadingId>(row.reading),
      before: textOrNull<ReadingId>(row.before),
      at: String(row.at) as Instant,
    }));
  return { readings, next: readings.at(-1)?.position ?? after };
}
