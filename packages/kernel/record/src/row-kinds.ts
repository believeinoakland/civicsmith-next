// Facts other packages hold as rows of their own tables, named by an id kind their owner registered with the record:
// which kind an id is of, and whether its owner answers it held and seen.
import { parseId } from "@civicsmith/kernel-grammar";
import type { Sight } from "@civicsmith/kernel-ops";
import type { Kernel, RowKind } from "./kernel.ts";

/** The registered row kind the id is of, or `null` for an id of no registered row kind. */
export function rowKindOf(kernel: Kernel, id: string): RowKind | null {
  for (const kind of kernel.rowKinds.values()) if (parseId(kind.kind, id).ok) return kind;
  return null;
}

/** Whether the id names a row its owner answers held and seen by the sight given (`null` for the record's own read).
 *  An owner's resolver that throws is a defect of its owner and is not caught. */
// canon:aj9ta0 — Every edge's target resolves
// canon:ta5ckm — A check is fed identical input wherever it runs
export function rowSeen(kernel: Kernel, id: string, sight: Sight | null): RowKind | null {
  const kind = rowKindOf(kernel, id);
  if (kind === null) return null;
  return kind.resolve(id as Parameters<RowKind["resolve"]>[0], sight) === true ? kind : null;
}
