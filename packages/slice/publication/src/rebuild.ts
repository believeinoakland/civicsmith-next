// What publication does over its own tables once a team's copy is put back: what each signed text gives again, for looking
// up, is read again from the texts, an edition a call. How far the archives had come is left out: without a row that work
// begins again; and so does the destruction of what was deleted and isn't destroyed yet, since the files of the copy are
// put back too.
import { type OwnerRebuild, sql } from "@civicsmith/kernel-store";
import type { Publication } from "../contract.ts";
import { forgetText } from "./deletion.ts";
import { change, editionRef, Kernel, whole } from "./kernel.ts";
import { accept, must } from "./outcome.ts";
import { keepNamings } from "./publish.ts";
import { documentAt } from "./standing.ts";
import { ARCHIVING, DELETIONS, EDITIONS, NAMINGS, PACKAGE_NAME, RESTS, SYSTEM, WORDS } from "./tables.ts";

/** Reads the next edition again, and answers its order, or `null` where none is left. One deleted since gives nothing. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
function nextEdition(kernel: Kernel, after: number): string | null {
  const row = kernel.one(
    sql`SELECT case_id, edition, write_order FROM ${EDITIONS} WHERE write_order > ${after} ORDER BY write_order LIMIT 1`,
  );
  if (row === null) return null;
  const at = editionRef(row);
  const document = documentAt(kernel, at);
  must(
    kernel.write(SYSTEM, (tx) => {
      forgetText(tx, at);
      if (document !== null) keepNamings(tx, document);
      return accept(true);
    }),
    "what an edition's text gives",
  );
  return String(whole(row, "write_order"));
}

const destroyAgain = (kernel: Kernel): void => {
  must(
    kernel.write(SYSTEM, (tx) => {
      change(
        tx,
        sql`UPDATE ${DELETIONS} SET state = 'owed', due = at, failures = 0, after = '' WHERE state <> 'destroyed'`,
      );
      return accept(true);
    }),
    "what is still to be destroyed",
  );
};

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function publicationRebuild(publication: Publication): OwnerRebuild {
  const kernel = Kernel.of(publication);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([NAMINGS, RESTS, WORDS, ARCHIVING].map(({ name }) => name)),
    rebuild: (after: string | null): string | null => {
      if (after === null) destroyAgain(kernel);
      return nextEdition(kernel, after === null ? 0 : Number(after));
    },
  });
}
