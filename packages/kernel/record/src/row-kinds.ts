// Facts other packages hold as rows of their own tables, named by an id kind their owner registered with the record:
// which kind an id is of, and whether its owner answers it held and seen.
import { parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Kernel, RowKind } from "./kernel.ts";

/** The registered row kind the id is of, or `null` for an id of no registered row kind. */
export function rowKindOf(kernel: Kernel, id: string): RowKind | null {
  for (const kind of kernel.rowKinds.values()) if (parseId(kind.kind, id).ok) return kind;
  return null;
}

/** The rows a resolver is judging now: resolvers answer synchronously, so the set holds only the ids of the one chain
 *  of resolvers running. */
const judging = new Set<string>();

/** Whether the id names a row its owner answers held and seen under the call's context. An owner's resolver that throws
 *  is a defect of its owner and is not caught; so is one that asks again, through `heldAndVisible`, about a row whose
 *  answer it is judging, which throws here rather than recursing without end. */
// canon:aj9ta0 — Every edge's target resolves
export function rowSeen(kernel: Kernel, id: string, ctx: CallContext): RowKind | null {
  const kind = rowKindOf(kernel, id);
  if (kind === null) return null;
  if (judging.has(id)) throw new Error(`record: a row resolver asked again about the row ${id} it is judging`);
  judging.add(id);
  try {
    return kind.resolve(id as Parameters<RowKind["resolve"]>[0], ctx) === true ? kind : null;
  } finally {
    judging.delete(id);
  }
}
