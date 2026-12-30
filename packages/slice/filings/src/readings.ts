// What the exported rows name; what is done over the tables once a team's copy is put back; and what here rests on
// documents about to be limited.

import type { Id } from "@civicsmith/kernel-grammar";
import { documentOutside, type RestingReader, restingOutside } from "@civicsmith/kernel-passages";
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { derive, slotsDrawn } from "./derive.ts";
import { feedAnew } from "./expunge.ts";
import { runIn, State } from "./state.ts";
import { DRAWN, FEED, OUTGOING, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** No row names a file, a text the record holds or an entry of a history: a text is a bundle, whose history the
 *  record exports, and each of a project says which. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FILINGS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((one) => one.exportClass !== "never" && one.derivedFrom.length === 0).map((one) => [
        one.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

const AT_ONCE = 100;
/** First the feed goes on, then what each text was drawn from is found again, so many texts a call. */
export const filingsRebuild: typeof C.filingsRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [FEED.name, DRAWN.name],
    rebuild: (after) => {
      if (after === null) {
        state.transact(null, (tx) => {
          runIn(tx, sql`DELETE FROM ${DRAWN}`);
          feedAnew(state, tx);
          return accept(true);
        });
        return "0";
      }
      const next = state.rows(
        sql`SELECT outgoing, write_order FROM ${OUTGOING} WHERE write_order > ${Number(after)} ORDER BY write_order LIMIT ${AT_ONCE}`,
      );
      state.transact(null, (tx) => {
        for (const { outgoing } of next) derive(state, tx, String(outgoing));
        return accept(true);
      });
      return next.length < AT_ONCE ? null : String(next.at(-1)?.write_order);
    },
  };
};

/** A text is seen by whoever sees its action, whatever becomes of a document it names, so it rests on that from outside
 *  the projects wherever it is seen by somebody who sees none of them. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const textsResting: typeof C.textsResting = (handle): RestingReader => {
  const state = State.of(handle);
  const { record } = state.given;
  return (documents, within, projects) => {
    const asked = { documents, within, projects };
    const stands = documentOutside(record, asked);
    const kept = documents.flatMap((document) =>
      [...new Set(slotsDrawn(state, "thing", [document]).map(({ text }) => text as Id<string>))].map((id) => ({
        id,
        on: [stands(document), stands(id)],
      })),
    );
    return restingOutside(record, asked, kept);
  };
};
