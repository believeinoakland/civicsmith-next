// What network does over its own tables once a team's copy is put back: nothing here. Its feeds are read again from
// their start by its consumer, which passes over what an earlier copy sealed and opened.
import type { OwnerRebuild } from "@civicsmith/kernel-store";
import { EDITIONS, GATHERED, PACKAGE_NAME, POSITIONS, PURGED, ROWS_GATHERED } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NETWORK_REBUILD: OwnerRebuild = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze([POSITIONS, GATHERED, PURGED, ROWS_GATHERED, EDITIONS].map(({ name }) => name)),
  rebuild: () => null,
});
