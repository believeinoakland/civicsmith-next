// The limits an export keeps, and the kind of its id.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { must } from "./outcome.ts";

export const EXPORT_ID: IdKind<"EXPT"> = must(declareIdKind("EXPT", "opaque", null, false), "the export id kind");

export const REASON_MAX = 1000;
export const EXPORT_DAYS = 14;
export const MANIFEST_DAYS = 14;
export const CHOOSING_DAYS_LEAST = 1;
export const BEGINNING_DAYS_LEAST = 1;
export const CHOOSING_DAYS_MOST = 10;
export const PAGE_ROWS = 1000;
export const PAGE_BYTES = 262_144;
/** How often a table is begun again since rows of it moved while it was read, and how often since it was written in once
 *  it had been. */
export const TAKEN_AGAIN_MAX = 2;
export const FILES_LISTED = 1000;
/** The file stores whose files travel, the one list of them. */
export const EXPORTED_FILES = ["captured", "published", "imported"] as const;
export const FILE_RANGE_BYTES = 4_194_304;
export const EXPORT_FORM = 1;
export const PART_ENTRIES = 1000;
export const LOG_PAGE = 200;
// canon:ztvy8h — The export notice is bounded to the newest entries
export const NOTICES_MAX = 200;
export const FINDINGS_MAX = 1000;
export const RENDERING_RECORDS = 1000;
