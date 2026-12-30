// What the exported rows of datasets name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type Row, type RowNames, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  DATA_TABLE,
  DRAW,
  EDITION_MARK,
  EXPUNGED,
  FROZEN_SET,
  HELD_LIST,
  INGEST,
  INGEST_OUTCOME,
  MARK_KEY,
  MONEY_BINDING,
  ROSTER_MATCH,
  TABLE_ROW,
  TABLE_SAID,
  VISIT,
} from "./tables.ts";

/** What a row says that names a captured file by this digest, or nothing for `null`; `null` for what is no digest. */
function naming(digest: unknown): RowNames | null {
  const said: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
  if (digest === null) return said;
  const read = parseSha256(digest);
  return read.ok ? { ...said, names: [{ held: "file", files: "captured", sha256: read.value, size: null }] } : null;
}

/** A declaration names the captured file its table was read from; a frozen table of acts names none, nor does one whose
 *  document is expunged. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
const DECLARED: TableReading = Object.freeze({
  says: Object.freeze(["names"] as const),
  read: ({ capture, document }: Row) => naming(document === null || capture === "" ? null : capture),
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const DATASETS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [DATA_TABLE.name]: DECLARED,
    [EDITION_MARK.name]: SAYS_NOTHING,
    [MARK_KEY.name]: SAYS_NOTHING,
    [TABLE_ROW.name]: SAYS_NOTHING,
    [ROSTER_MATCH.name]: SAYS_NOTHING,
    [TABLE_SAID.name]: SAYS_NOTHING,
    [MONEY_BINDING.name]: SAYS_NOTHING,
    [INGEST.name]: SAYS_NOTHING,
    [INGEST_OUTCOME.name]: SAYS_NOTHING,
    [FROZEN_SET.name]: SAYS_NOTHING,
    [DRAW.name]: SAYS_NOTHING,
    [VISIT.name]: SAYS_NOTHING,
    [HELD_LIST.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
