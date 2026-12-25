// What goes from here as a document is expunged.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import { later } from "./later.ts";
import { isKeptOrSource } from "./files.ts";
import type { State } from "./state.ts";

/** Removes what is held of a document. Most documents are no register's, and nothing is held of them. */
export const forgetter =
  (state: State): DocumentForgetter =>
  (tx, document, ground, by, hold) => {
    if (isKeptOrSource(state, document)) later<DocumentForgetter>("the forgetter")(tx, document, ground, by, hold);
  };
