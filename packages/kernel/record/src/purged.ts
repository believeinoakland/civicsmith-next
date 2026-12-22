// Whether a purge cleared a bundle, and whether the whole team could see it then.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { PurgedBundle, RecordHold } from "../contract.ts";
import { Hold } from "./kernel.ts";
import { query } from "./rows.ts";
import { PURGED, VERSIONS } from "./tables.ts";
import { readReaches } from "./write.ts";

// canon:arfayn — Purging one record item leaves its observations, and a reference to a purged capture reads as purged
export function purgedBundle(given: RecordHold, bundle: Id<string>): PurgedBundle | null {
  const hold = Hold.of(given);
  hold.kernel.serve();
  if (typeof bundle !== "string") return null;
  for (const reach of readReaches(hold)) {
    // A bundle whose versions are still held lost its row to an expunging, not to a purge.
    const [row] = query(
      reach,
      sql`SELECT p.open AS open FROM ${PURGED} AS p WHERE p.bundle = ${bundle} AND p.project IS ${reach.project} AND NOT EXISTS (SELECT 1 FROM ${VERSIONS} AS v WHERE v.bundle = p.bundle) ORDER BY p.position DESC LIMIT 1`,
    );
    if (row !== undefined) return Object.freeze({ openToTeam: Number(row.open) === 1 });
  }
  return null;
}
