// What analysis' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type Row, type RowNames, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  BEHIND,
  CALC_EVIDENCE,
  CALC_INPUT,
  CALCULATION,
  COMPUTED_ROW,
  EXPUNGED,
  HELD_JSON,
  PROPOSAL,
  RECOMPUTE,
  STALED,
  STALENESS_CURSOR,
  WORKBOOK,
  WORKBOOK_BINDING,
  WORKBOOK_NOTE,
} from "./tables.ts";

/** What a row says that names a captured file by this digest, or nothing for `null` or a digest gone with its document; `null` for what is no digest. */
function naming(digest: unknown): RowNames | null {
  const said: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
  if (digest === null || digest === "") return said;
  const read = parseSha256(digest);
  return read.ok ? { ...said, names: [{ held: "file", files: "captured", sha256: read.value, size: null }] } : null;
}

/** The reading of a table whose rows each name at most one captured file, by the digest given. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
const capturing = (digest: (row: Row) => unknown): TableReading =>
  Object.freeze({ says: Object.freeze(["names"] as const), read: (row: Row) => naming(digest(row)) });

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ANALYSIS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [CALCULATION.name]: capturing(({ workbook }) => workbook),
    [COMPUTED_ROW.name]: SAYS_NOTHING,
    [CALC_INPUT.name]: SAYS_NOTHING,
    [BEHIND.name]: SAYS_NOTHING,
    [CALC_EVIDENCE.name]: SAYS_NOTHING,
    [STALED.name]: SAYS_NOTHING,
    [STALENESS_CURSOR.name]: SAYS_NOTHING,
    [WORKBOOK.name]: capturing(({ capture }) => capture),
    [WORKBOOK_BINDING.name]: SAYS_NOTHING,
    [RECOMPUTE.name]: SAYS_NOTHING,
    [WORKBOOK_NOTE.name]: SAYS_NOTHING,
    [PROPOSAL.name]: capturing(({ capture }) => capture),
    [HELD_JSON.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
