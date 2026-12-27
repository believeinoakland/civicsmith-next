// What provenance's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes a
// row and answers from it alone, `null` for one it cannot read.
import { parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type Row, type RowNames, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import {
  DETERMINATIONS,
  DIRECTIONS,
  PACKAGE_NAME,
  PARTS,
  RAISED,
  RECEIPT_COUNT,
  RECEIPTS,
  REGISTER,
  REMOVAL_COUNT,
  REMOVALS_TOLD,
  SOURCE_DIGEST,
} from "./tables.ts";

const names = (said: Partial<RowNames>): RowNames => ({
  names: [],
  texts: [],
  wholes: [],
  history: [],
  standsAt: [],
  ...said,
});

const digestOf = (value: unknown): Sha256Hex | null => {
  const read = parseSha256(value);
  return read.ok ? read.value : null;
};

const REGISTER_READING: TableReading = Object.freeze({
  says: Object.freeze(["names"] as const),
  read: ({ capture }: Row) => {
    const sha256 = digestOf(capture);
    return sha256 === null ? null : names({ names: [{ held: "file", files: "captured", sha256, size: null }] });
  },
});

// The digests of a stored list of parts, in the parts' order, or `null` for what is no such list.
function partsNamed(stored: unknown): readonly Sha256Hex[] | null {
  let listed: unknown;
  try {
    listed = JSON.parse(String(stored));
  } catch {
    return null;
  }
  if (!Array.isArray(listed)) return null;
  const parts = (listed as readonly unknown[]).map((part) =>
    typeof part === "object" && part !== null ? digestOf((part as { readonly sha256?: unknown }).sha256) : null,
  );
  return parts.every((part) => part !== null) ? parts : null;
}

const PARTS_READING: TableReading = Object.freeze({
  says: Object.freeze(["wholes"] as const),
  read: ({ capture, listing, parts: stored }: Row) => {
    const sha256 = digestOf(capture);
    const parts = partsNamed(stored);
    if (sha256 === null || parts === null || typeof listing !== "number") return null;
    return names({ wholes: [{ sha256, listing, parts }] });
  },
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const PROVENANCE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [REGISTER.name]: REGISTER_READING,
    [PARTS.name]: PARTS_READING,
    [RECEIPTS.name]: SAYS_NOTHING,
    [DIRECTIONS.name]: SAYS_NOTHING,
    [SOURCE_DIGEST.name]: SAYS_NOTHING,
    [DETERMINATIONS.name]: SAYS_NOTHING,
    [RAISED.name]: SAYS_NOTHING,
    [RECEIPT_COUNT.name]: SAYS_NOTHING,
    [REMOVAL_COUNT.name]: SAYS_NOTHING,
    [REMOVALS_TOLD.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
