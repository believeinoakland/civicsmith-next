// Whether what the storage holds of a file is still its bytes, as the last to read it whole found.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { FileRow } from "./files.ts";
import { changing } from "./judge.ts";
import { runIn, type SafetyState } from "./state.ts";
import { FILE } from "./tables.ts";

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function markAltered(state: SafetyState, ctx: CallContext, row: FileRow, isAltered: boolean): void {
  if ((row.alteredAt !== null) === isAltered) return;
  state.write(null, (tx) =>
    changing(state, tx, ctx, row, () =>
      runIn(
        tx,
        sql`UPDATE ${FILE} SET altered_at = ${isAltered ? state.instant() : null} WHERE document = ${row.document} AND file = ${row.file}`,
      ),
    ),
  );
}
