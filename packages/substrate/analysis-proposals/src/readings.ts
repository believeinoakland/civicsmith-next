// What this package's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type Row, type RowNames, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./name.ts";
import { BEHIND, EXPUNGED, HELD_JSON, PROPOSAL } from "./tables.ts";

/** What a proposal names: the captured file of a table's structure, or nothing for any other, or once the digest went with
 *  its document; `null` for what is no digest. */
function naming({ capture }: Row): RowNames | null {
  const said: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
  if (capture === null || capture === "") return said;
  const read = parseSha256(capture);
  return read.ok ? { ...said, names: [{ held: "file", files: "captured", sha256: read.value, size: null }] } : null;
}

// canon:hv0erp — An export carries its own manifest and is checked on both sides
const CAPTURING: TableReading = Object.freeze({ says: Object.freeze(["names"] as const), read: naming });

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ANALYSIS_PROPOSALS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [PROPOSAL.name]: CAPTURING,
    [BEHIND.name]: SAYS_NOTHING,
    [HELD_JSON.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
