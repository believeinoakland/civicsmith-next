// What rests here on a document, for whoever is about to limit it to some projects. No edge of the record says it, since
// what was laid is kept by the document's id.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { idOf, State } from "./state.ts";
import { LAID, LAID_DOCUMENT, LEFT_OUT, LEFT_OUT_PIECE } from "./tables.ts";

/** An outcome turns on what was laid; what was left out, and what shows why, is told beside it. Each is named by its act,
 *  which nobody is shown by its id alone, so that a hidden project tells nothing by it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const normAnswersResting: typeof C.normAnswersResting = (handle) => {
  const state = State.of(handle);
  return (documents, within) => [
    ...new Set(
      documents.flatMap((document) =>
        state
          .rows(
            sql`SELECT l.act, l.project FROM ${LAID_DOCUMENT} d JOIN ${LAID} l ON l.laid = d.laid WHERE d.document = ${document} UNION SELECT act, project FROM ${LEFT_OUT} WHERE document = ${document} UNION SELECT act, project FROM ${LEFT_OUT_PIECE} WHERE document = ${document}`,
          )
          .filter(({ project }) => !within.includes(idOf(project)))
          .map(({ act }) => idOf(act)),
      ),
    ),
  ];
};
