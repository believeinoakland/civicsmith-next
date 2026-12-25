// What happened in the published record, in the order it was committed.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Move } from "../contract.ts";
import { add, type Kernel } from "./kernel.ts";
import { MOVES } from "./tables.ts";

/** Each of a union's members without some fields. */
type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** Writes one move, after everything it tells of. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export function tell(kernel: Kernel, tx: Transaction, move: Move): void {
  const { case: of, project, at, ...happened }: Without<Move, never> = move;
  const last = kernel.one(sql`SELECT coalesce(max(seq), 0) AS seq FROM ${MOVES}`);
  add(tx, MOVES, {
    seq: Number(last?.["seq"] ?? 0) + 1,
    case_id: of,
    project,
    at,
    happened: canonicalJson(happened),
  });
}
