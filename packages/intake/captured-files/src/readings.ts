// What the exported rows name, and what is done over the tables once a copy is put back.
import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type RowNames, SAYS_NOTHING, sql, type TableReading } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { fileOf, give, runIn, State } from "./state.ts";
import { FILE, GIVEN, LAST, NAMED } from "./tables.ts";
import { textOrNull } from "./values.ts";

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };
const named: TableReading = {
  says: ["names"],
  read: (row) => {
    const sha256 = parseSha256(row.capture);
    const size = Number(row.bytes);
    if (!sha256.ok || row.bytes === null || !Number.isSafeInteger(size) || size < 0) return null;
    return { ...NOTHING, names: [{ held: "file", files: "captured", sha256: sha256.value, size }] };
  },
};
export const CAPTURED_FILES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [NAMED.name]: named, [LAST.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
});

/** How many names one call of the rebuild takes. */
const BATCH = 500;

export const capturedFilesRebuild: typeof C.capturedFilesRebuild = (keeping) => {
  const state = State.of(keeping);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [FILE.name, GIVEN.name],
    rebuild: (after) => {
      const [at, capture, document, as, copy] = after === null ? ["", "", "", "", ""] : (JSON.parse(after) as string[]);
      const rows = state.rows(
        sql`SELECT * FROM ${NAMED} WHERE (at, capture, document, named_as, copy) > (${at ?? ""}, ${capture ?? ""}, ${document ?? ""}, ${as ?? ""}, ${copy ?? ""}) ORDER BY at, capture, document, named_as, copy LIMIT ${BATCH}`,
      );
      state.write((tx) => {
        for (const row of rows) {
          const file = String(row.capture);
          runIn(
            tx,
            sql`INSERT INTO ${FILE} (capture, bytes, kind, format, state, since) VALUES (${file}, ${Number(row.bytes)}, ${String(row.kind)}, ${textOrNull(row.format)}, ${String(row.checked)}, ${state.instant()}) ON CONFLICT DO NOTHING`,
          );
          // One not read back is given once it is.
          if (row.named_as !== "entry" && fileOf(state, file)?.state !== "unread")
            give(state, tx, file, String(row.document), String(row.named_as));
        }
      });
      const last = rows.at(-1);
      if (last === undefined || rows.length < BATCH) return null;
      return JSON.stringify([last.at, last.capture, last.document, last.named_as, last.copy].map(String));
    },
  };
};
