// What analysis' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type Row, type RowNames, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  CALC_EVIDENCE,
  CALC_INPUT,
  CALCULATION,
  DATA_TABLE,
  DRAW,
  FROZEN_SET,
  INGEST,
  INGEST_OUTCOME,
  MONEY_BINDING,
  PATTERN_GATE,
  PATTERN_RESULT,
  PATTERN_SWITCH,
  PATTERNS_RUN,
  PROPOSAL,
  RECOMPUTE,
  ROSTER_MATCH,
  STALED,
  STALENESS_CURSOR,
  TABLE_ROW,
  VISIT,
  WORKBOOK,
  WORKBOOK_BINDING,
  WORKBOOK_NOTE,
} from "./tables.ts";

/** What a row says that names a captured file by this digest, or nothing for `null`; `null` for what is no digest. */
function naming(digest: unknown): RowNames | null {
  const said: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
  if (digest === null) return said;
  const read = parseSha256(digest);
  return read.ok ? { ...said, names: [{ held: "file", files: "captured", sha256: read.value, size: null }] } : null;
}

/** The reading of a table whose rows each name at most one captured file, by the digest given. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
const capturing = (digest: (row: Row) => unknown): TableReading =>
  Object.freeze({ says: Object.freeze(["names"] as const), read: (row: Row) => naming(digest(row)) });

// A proposal of a table's structure names the capture the table is to be read from.
const PROPOSAL_READING: TableReading = Object.freeze({
  says: Object.freeze(["names"] as const),
  read: ({ proposal }: Row) => {
    try {
      const held = JSON.parse(String(proposal)) as { readonly structure?: { readonly capture?: unknown } } | null;
      return held === null || typeof held !== "object" ? null : naming(held.structure?.capture ?? null);
    } catch {
      return null;
    }
  },
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ANALYSIS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [DATA_TABLE.name]: capturing(({ capture, document }) => (document === null ? null : capture)),
    [TABLE_ROW.name]: SAYS_NOTHING,
    [ROSTER_MATCH.name]: SAYS_NOTHING,
    [MONEY_BINDING.name]: SAYS_NOTHING,
    [INGEST.name]: SAYS_NOTHING,
    [INGEST_OUTCOME.name]: SAYS_NOTHING,
    [CALCULATION.name]: capturing(({ workbook }) => workbook),
    [CALC_INPUT.name]: SAYS_NOTHING,
    [CALC_EVIDENCE.name]: SAYS_NOTHING,
    [STALED.name]: SAYS_NOTHING,
    [STALENESS_CURSOR.name]: SAYS_NOTHING,
    [FROZEN_SET.name]: SAYS_NOTHING,
    [DRAW.name]: SAYS_NOTHING,
    [VISIT.name]: SAYS_NOTHING,
    [PATTERN_GATE.name]: SAYS_NOTHING,
    [PATTERN_SWITCH.name]: SAYS_NOTHING,
    [PATTERN_RESULT.name]: SAYS_NOTHING,
    [PATTERNS_RUN.name]: SAYS_NOTHING,
    [WORKBOOK.name]: capturing(({ capture }) => capture),
    [WORKBOOK_BINDING.name]: SAYS_NOTHING,
    [RECOMPUTE.name]: SAYS_NOTHING,
    [WORKBOOK_NOTE.name]: SAYS_NOTHING,
    [PROPOSAL.name]: PROPOSAL_READING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
