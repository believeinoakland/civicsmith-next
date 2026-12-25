// What the exported rows name, and what is done over the tables once a copy is put back.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, SAYS_NOTHING, type TableReading } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { readAnew } from "./reading.ts";
import { State } from "./state.ts";
import { ENTRY, KEPT, PART, PLAN, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

/** A row that may name a captured file. An entry states the size its archive gives, which nothing here vouches for. */
const names = (sizeIn: string | null): TableReading => ({
  says: ["names"],
  read: ({ capture, ...row }) => {
    const size = sizeIn === null ? null : (row[sizeIn] ?? null);
    const named =
      capture === null || capture === undefined
        ? []
        : [
            {
              held: "file" as const,
              files: "captured" as const,
              sha256: String(capture) as Sha256Hex,
              size: size === null ? null : Number(size),
            },
          ];
    return { names: named, texts: [], wholes: [], history: [], standsAt: [] };
  },
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const GATHERING_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    ...Object.fromEntries(
      TABLES.filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0).map(
        ({ name }) => [name, SAYS_NOTHING],
      ),
    ),
    [PART.name]: names("bytes"),
    [ENTRY.name]: names(null),
  }),
  accounts: () => ({ items: [], texts: [] }),
});

export const gatheringRebuild: typeof C.gatheringRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [PLAN.name],
    inPart: [KEPT.name],
    rebuild: () => {
      state.transact(null, (tx) => {
        readAnew(tx);
        return accept(true);
      });
      return null;
    },
  };
};
