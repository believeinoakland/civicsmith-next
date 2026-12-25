// What the published record's exported rows name, for whoever sends an export and whoever receives one. Pure: each
// reader takes a row and answers from it alone, `null` for one it cannot read.
import { parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type NamedBytes,
  type OwnerReadings,
  type Row,
  type RowNames,
  SAYS_NOTHING,
  type TableReading,
} from "@civicsmith/kernel-store";
import {
  ARCHIVED,
  ARCHIVES,
  COPIES_DESTROYED,
  DESTROYED,
  EDITIONS,
  ENDS,
  ENTRIES,
  FILES,
  FINDINGS,
  HOLDS,
  KEYS,
  LET_IN,
  LINKS,
  MOVES,
  PACKAGE_NAME,
  REACH,
  REMOVED_UNDER_HOLD,
  SIGNATURES,
  STAMPS,
  TEXTS,
  UNLAWFUL,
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

/** The bytes one column names, `null` for a row that does not read. A text held in several pieces is under no digest a
 *  row of texts states whole, so only one held in a single piece is named. */
type Names = (row: Row) => readonly NamedBytes[] | null;
const heldText =
  (digest: string, bytes: string | null): Names =>
  (row) => {
    const sha256 = digestOf(row[digest]);
    const size = bytes === null ? null : sizeOf(row[bytes]);
    if (sha256 === null || (bytes !== null && size === null)) return null;
    return size !== null && size > PIECE_BYTES ? [] : [{ held: "text", sha256, size }];
  };
const file =
  (digest: string, bytes: string): Names =>
  (row) => {
    const sha256 = digestOf(row[digest]);
    const size = sizeOf(row[bytes]);
    return sha256 === null || size === null ? null : [{ held: "file", files: "published", sha256, size }];
  };

const namesOf = (...all: readonly Names[]): TableReading =>
  Object.freeze({
    says: Object.freeze(["names"] as const),
    read: (row: Row) => {
      const named = all.map((one) => one(row));
      return named.every((one) => one !== null) ? naming(named.flat()) : null;
    },
  });

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLICATION_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [TEXTS.name]: Object.freeze({
      says: Object.freeze(["texts"] as const),
      read: ({ piece_sha256, text }: Row) => {
        const sha256 = digestOf(piece_sha256);
        return sha256 === null || typeof text !== "string" ? null : naming([], [{ sha256, text }]);
      },
    }),
    [EDITIONS.name]: namesOf(heldText("signature", null), heldText("manifest", "manifest_bytes")),
    [SIGNATURES.name]: namesOf(heldText("signature", null)),
    [FINDINGS.name]: SAYS_NOTHING,
    [FILES.name]: namesOf((row) =>
      row["held"] === "file"
        ? file("sha256", "bytes")(row)
        : row["held"] === "text"
          ? heldText("sha256", "bytes")(row)
          : null,
    ),
    [ENTRIES.name]: namesOf(heldText("text_sha256", "text_bytes"), heldText("signature", null), (row) =>
      row["captured_bytes"] === null ? [] : file("captured_sha256", "captured_bytes")(row),
    ),
    [STAMPS.name]: SAYS_NOTHING,
    [HOLDS.name]: SAYS_NOTHING,
    [ENDS.name]: SAYS_NOTHING,
    [REACH.name]: SAYS_NOTHING,
    [UNLAWFUL.name]: SAYS_NOTHING,
    [LET_IN.name]: SAYS_NOTHING,
    [LINKS.name]: SAYS_NOTHING,
    [KEYS.name]: SAYS_NOTHING,
    [MOVES.name]: SAYS_NOTHING,
    [ARCHIVES.name]: namesOf(file("sha256", "bytes")),
    [ARCHIVED.name]: SAYS_NOTHING,
    [DESTROYED.name]: SAYS_NOTHING,
    [COPIES_DESTROYED.name]: SAYS_NOTHING,
    [REMOVED_UNDER_HOLD.name]: SAYS_NOTHING,
  }),
  // A text goes only with an edition deleted for cause, and every row of it goes by its digest.
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  accounts: ({ table, key }) => {
    const text = table === TEXTS.name ? digestOf(key["sha256"]) : null;
    return { items: [], texts: text === null ? [] : [text] };
  },
});
