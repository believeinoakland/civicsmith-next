// What find does over its own tables once a team's copy is put back: the index is made from what was put back.
import type { OwnerRebuild } from "@civicsmith/kernel-store";
import type { Finding } from "../contract.ts";
import { bringUp, isOwed } from "./consuming.ts";
import { PACKAGE_NAME } from "./names.ts";
import { FindState } from "./state.ts";
import { SECRET, TABLES } from "./tables.ts";

// canon:4nrjbb — Every piece of data is marked authoritative or derived
export function findRebuild(finding: Finding): OwnerRebuild {
  const state = FindState.of(finding);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze(TABLES.filter(({ derivedFrom }) => derivedFrom.length > 0).map(({ name }) => name)),
    inPart: Object.freeze([SECRET.name]),
    rebuild: (): string | null => {
      state.drawSecret();
      bringUp(state);
      return isOwed(state) ? "on" : null;
    },
  });
}
