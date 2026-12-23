// What publication does over its own tables once a team's copy is put back: what each signed text gives again, for
// looking up, is read again from the texts, an edition a call and then the docket's entries. How far the archives and a
// deleted edition's destruction had come is left out: without a row that work begins again.
import type { Id } from "@civicsmith/kernel-grammar";
import { type OwnerRebuild, type Row, sql } from "@civicsmith/kernel-store";
import type { DocketEntry, EditionRef, Publication } from "../contract.ts";
import { deletedBy, forgetText } from "./deletion.ts";
import { change, Kernel, text, whole } from "./kernel.ts";
import { documentAt } from "./orders.ts";
import { accept, must } from "./outcome.ts";
import { keepNamings, keepWords } from "./publish.ts";
import {
  ARCHIVING,
  DESTROYING,
  DESTROYING_COPIES,
  EDITIONS,
  ENTRIES,
  NAMINGS,
  PACKAGE_NAME,
  RESTS,
  SYSTEM,
  WORDS,
} from "./tables.ts";
import { textOf } from "./texts.ts";
import { wordsOfEntry } from "./words.ts";

/** How many docket entries one call reads. */
const BATCH = 50;

const caseOf = (row: Row): Id<"CASE"> => text(row, "case_id") as Id<"CASE">;

/** Reads the next edition again, and answers its order, or `null` where none is left. One deleted since gives nothing. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
function nextEdition(kernel: Kernel, after: number): number | null {
  const row = kernel.one(
    sql`SELECT case_id, edition, write_order FROM ${EDITIONS} WHERE write_order > ${after} ORDER BY write_order LIMIT 1`,
  );
  if (row === null) return null;
  const ref: EditionRef = { case: caseOf(row), edition: whole(row, "edition") };
  const document = deletedBy(kernel, ref) === null ? documentAt(kernel, ref) : null;
  must(
    kernel.write(SYSTEM, (tx) => {
      forgetText(tx, ref);
      if (document !== null) keepNamings(tx, document);
      return accept(true);
    }),
    "what an edition's text gives",
  );
  return whole(row, "write_order");
}

/** Reads the next entries again, and answers the order of the last, or `null` where none is left. */
function nextEntries(kernel: Kernel, after: number): number | null {
  const rows = kernel.rows(
    sql`SELECT case_id, entry, text_sha256, write_order FROM ${ENTRIES} WHERE write_order > ${after} ORDER BY write_order LIMIT ${BATCH}`,
  );
  must(
    kernel.write(SYSTEM, (tx) => {
      for (const row of rows) {
        const ref = { case: caseOf(row), entry: whole(row, "entry") };
        change(tx, sql`DELETE FROM ${WORDS} WHERE case_id = ${ref.case} AND entry = ${ref.entry}`);
        const entry = JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry;
        keepWords(tx, wordsOfEntry(entry), ref);
      }
      return accept(true);
    }),
    "the words of the docket's entries",
  );
  const last = rows.at(-1);
  return last === undefined || rows.length < BATCH ? null : whole(last, "write_order");
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function publicationRebuild(publication: Publication): OwnerRebuild {
  const kernel = Kernel.of(publication);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([NAMINGS, RESTS, WORDS, ARCHIVING, DESTROYING, DESTROYING_COPIES].map(({ name }) => name)),
    rebuild: (after: string | null): string | null => {
      const [of = "editions", at = "0"] = after?.split(" ") ?? [];
      if (of === "editions") {
        const next = nextEdition(kernel, Number(at));
        return next === null ? "entries 0" : `editions ${next}`;
      }
      const next = nextEntries(kernel, Number(at));
      return next === null ? null : `entries ${next}`;
    },
  });
}
