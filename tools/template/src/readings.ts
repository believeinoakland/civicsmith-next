// What the exported rows name; what is done over the tables once a copy is put back; and what here rests on documents.
import { documentOutside, type RestingReader, restingOutside } from "@civicsmith/kernel-passages";
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { NOTE, OPEN_ON, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const NOTES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Every table that states what it is derived from is named and made again. One call may do a part, and return the
 *  position to go on from. */
export const notesRebuild: typeof C.notesRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [OPEN_ON.name],
    rebuild: () => {
      state.transact(null, (tx) => {
        runIn(tx, sql`DELETE FROM ${OPEN_ON}`);
        runIn(
          tx,
          sql`INSERT INTO ${OPEN_ON} (document, open) SELECT document, count(*) FROM ${NOTE} WHERE state = 'open' GROUP BY document`,
        );
        return accept(true);
      });
      return null;
    },
  };
};

/** A note is seen by whoever sees its document, so it goes with it, and only what cites the note is left to name. A
 *  thing seen by more than the document lists each of these in `on`, as each stands. */
export const restingReader =
  (handle: C.Notes): RestingReader =>
  (documents, within, projects) => {
    const state = State.of(handle);
    const { record } = state.given;
    const asked = { documents, within, projects };
    const stands = documentOutside(record, asked);
    const kept = documents.flatMap((document) =>
      state
        .rows(sql`SELECT note FROM ${NOTE} WHERE document = ${document}`)
        .map(({ note }) => ({ id: String(note) as C.NoteId, on: [stands(document)] })),
    );
    return restingOutside(record, asked, kept);
  };
