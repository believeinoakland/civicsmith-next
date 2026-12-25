// What the docket does over its own tables once a team's copy is put back: it writes that one was, and reads the words
// of each entry again from its text.
import { type OwnerRebuild, sql } from "@civicsmith/kernel-store";
import type { DocketEntry, PublicDocket } from "../contract.ts";
import { change, Kernel, text, whole } from "./kernel.ts";
import { markPutBack } from "./numbers.ts";
import { accept, must } from "./outcome.ts";
import { keepWords } from "./placing.ts";
import { ENTRIES, PACKAGE_NAME, SYSTEM, WORDS } from "./tables.ts";
import { textOf } from "./texts.ts";

/** How many entries one call reads. */
const BATCH = 50;

/** Reads the next entries again, and answers the order of the last, or `null` where none is left. */
function nextEntries(kernel: Kernel, after: number): string | null {
  const rows = kernel.rows(
    sql`SELECT text_sha256, write_order FROM ${ENTRIES} WHERE write_order > ${after} ORDER BY write_order LIMIT ${BATCH}`,
  );
  must(
    kernel.write(SYSTEM, (tx) => {
      for (const row of rows) {
        const entry = JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry;
        change(tx, sql`DELETE FROM ${WORDS} WHERE case_id = ${entry.case} AND entry = ${entry.entry}`);
        keepWords(tx, entry);
      }
      return accept(true);
    }),
    "the words of the docket's entries",
  );
  const last = rows.at(-1);
  return last === undefined || rows.length < BATCH ? null : String(whole(last, "write_order"));
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function publicDocketRebuild(docket: PublicDocket): OwnerRebuild {
  const kernel = Kernel.of(docket);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([WORDS.name]),
    rebuild: (after: string | null): string | null => {
      if (after === null) {
        markPutBack(kernel);
        return "0";
      }
      return nextEntries(kernel, Number(after));
    },
  });
}
