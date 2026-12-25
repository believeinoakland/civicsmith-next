// What is taken up again once a team's copy is put back. How far each feed was read never leaves a copy, so both are read
// from their start there: that alone has every document of which nothing is read wait for its first reading, once it is
// in use, and what a reading that was lost rested on go. Only the landings of pages that the copy left open are written
// here.
import { openLandings } from "@civicsmith/intake-text";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { done, State } from "./state.ts";
import { WORK } from "./tables.ts";
import { waitLeft } from "./work.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const acquisitionRebuild: typeof C.acquisitionRebuild = (acquiring) => {
  const state = State.of(acquiring);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [WORK.name],
    rebuild() {
      const open = [...openLandings(state.given.landing)];
      state.transact(null, (tx) => {
        for (const { document, reading } of open) waitLeft(state, tx, document, reading);
        return done;
      });
      return null;
    },
  };
};
