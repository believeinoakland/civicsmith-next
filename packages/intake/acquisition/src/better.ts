// Why a document's text could be read better than it was: what the frontier at the content level lists. Being on it has
// nothing read.
import { formatRows } from "@civicsmith/found-formats";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { TextRepair } from "../contract.ts";
import { currentReading, type ReadingRow, workRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";
import { CALIBRATION, PICTURE, RESTS } from "./tables.ts";

/** The reasons, none for a document nothing is read of yet. Whoever asks has asked whether it is in use. */
// canon:wcnrqy — The frontier is the list of the next repairs
export function better(state: AcquisitionState, _ctx: CallContext, document: Id<string>): readonly TextRepair[] {
  const reading = currentReading(state, document);
  if (reading === null || reading.state === "landing" || workRow(state, document, "first") !== null) return [];
  const why: TextRepair[] = [];
  const { left } = reading;
  const { ocr, pdf, build } = state.given;
  if (
    left !== null &&
    ((ocr !== null && left.owed > left.owedPdf) || (pdf !== null && left.owedPdf > 0) || left.owedWhole > 0)
  )
    why.push("pages_now_readable");
  if (ocr !== null && hasAskable(state, reading.reading)) why.push("pictures_now_readable");
  // canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
  if (reading.state === "refused" ? isReadNow(state, reading) : build !== null && reading.row.build !== build)
    why.push("readers_newer");
  if (restsOnWorse(state, document)) why.push("calibration_worse");
  return why;
}

/** Whether a picture beside the text is unread that asking may read. One an engine found nothing in keeps no document
 *  on the list. */
export const hasAskable = (state: AcquisitionState, reading: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${PICTURE} WHERE reading = ${reading} AND unit IS NULL AND not_readable = 0 AND (tried IS NULL OR json_extract(tried, '$.owed') = 1) LIMIT 1`,
  ) !== null;

/** The kinds this program's readers open now that an earlier build refused, by the name it refused them under. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
const NOW_READ: ReadonlySet<string> = new Set([
  "legacy-word",
  "legacy-excel",
  ...formatRows.flatMap(({ format, readBy }) => (readBy === null ? [] : [format])),
]);

/** Whether a document refused for want of a reader by an earlier build may be read by this one. */
const isReadNow = (state: AcquisitionState, { why, row }: ReadingRow): boolean =>
  why?.why === "no-reader" && NOW_READ.has(why.format) && row.build !== state.given.build;

/** Whether a document's current text rests on a calibration that a worse one took the place of: by the same probe, its
 *  letter lost or a weaker one. */
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export const restsOnWorse = (state: AcquisitionState, document: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${RESTS} r JOIN ${CALIBRATION} c ON c.calibration = r.calibration JOIN ${CALIBRATION} l ON l.engine = c.engine AND l.superseded_by IS NULL WHERE r.document = ${document} AND l.calibration <> c.calibration AND l.probe = c.probe AND c.letter IS NOT NULL AND (l.letter IS NULL OR l.letter > c.letter) LIMIT 1`,
  ) !== null;
