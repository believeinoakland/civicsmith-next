// What the exported rows name, and what is done over the tables once a copy is put back.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { State } from "./state.ts";
import { TABLES } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_CHECKS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Nothing here is made again: every act and every expunging came with the copy, so the feeds go on past them
 *  (`nextAct`); no secret came, so each project draws its own at the first use; and by the word that came with each
 *  acknowledgment it is known whether its thing stands (`keptUnder`). */
export const caseChecksRebuild: typeof C.caseChecksRebuild = (checking) => {
  State.of(checking);
  return { owner: PACKAGE_NAME, tables: [], rebuild: () => null };
};
