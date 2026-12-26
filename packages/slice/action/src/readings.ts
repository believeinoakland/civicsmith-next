// What this package's rows say in a team's copy, which is nothing, since none leaves; and what is done once one is put back.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./name.ts";
import { State } from "./state.ts";
import { forget } from "./tying.ts";

export const ACTION_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
export const actionRebuild: typeof C.actionRebuild = (actions) => {
  const state = State.of(actions);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    rebuild: () => {
      forget(state);
      return null;
    },
  };
};
