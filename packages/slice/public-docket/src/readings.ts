// What the docket's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes a
// row and answers from it alone, `null` for one it cannot read.
import { parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type NamedBytes, type OwnerReadings, type Row, type RowNames, SAYS_NOTHING } from "@civicsmith/kernel-store";
import {
  BYTES,
  ENDS,
  ENTRIES,
  HOLDS,
  KEYS,
  LET_IN,
  NUMBERS,
  PACKAGE_NAME,
  PUT_BACK,
  REACH,
  STAMPS,
  TEXTS,
} from "./tables.ts";
import { PIECE_BYTES } from "./texts.ts";

const digestOf = (value: unknown): Sha256Hex | null => {
  const read = parseSha256(value);
  return read.ok ? read.value : null;
};
const sizeOf = (value: unknown): number | null =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;

const naming = (names: readonly NamedBytes[], texts: RowNames["texts"] = []): RowNames => ({
  names,
  texts,
  wholes: [],
  history: [],
  standsAt: [],
});

/** An entry's text and signature, held here, and the copy it carries, among the published files. A text held in several
 *  pieces is under no digest a row of texts states whole, so only one held in a single piece is named. */
function namedByEntry(row: Row): RowNames | null {
  const [text, signature] = [digestOf(row["text_sha256"]), digestOf(row["signature"])];
  const bytes = sizeOf(row["text_bytes"]);
  if (text === null || signature === null || bytes === null) return null;
  const names: NamedBytes[] = [
    ...(bytes > PIECE_BYTES ? [] : [{ held: "text", sha256: text, size: bytes } as const]),
    { held: "text", sha256: signature, size: null },
  ];
  if (row["captured_bytes"] === null) return naming(names);
  const [file, size] = [digestOf(row["captured_sha256"]), sizeOf(row["captured_bytes"])];
  return file === null || size === null
    ? null
    : naming([...names, { held: "file", files: "published", sha256: file, size }]);
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLIC_DOCKET_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [TEXTS.name]: Object.freeze({
      says: Object.freeze(["texts"] as const),
      read: ({ piece_sha256, text }: Row) => {
        const sha256 = digestOf(piece_sha256);
        return sha256 === null || typeof text !== "string" ? null : naming([], [{ sha256, text }]);
      },
    }),
    [ENTRIES.name]: Object.freeze({ says: Object.freeze(["names"] as const), read: namedByEntry }),
    ...Object.fromEntries(
      [STAMPS, HOLDS, ENDS, REACH, LET_IN, BYTES, KEYS, PUT_BACK, NUMBERS].map(({ name }) => [name, SAYS_NOTHING]),
    ),
  }),
  // No row of it is ever removed.
  accounts: () => ({ items: [], texts: [] }),
});
