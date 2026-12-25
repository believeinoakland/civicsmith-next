// Facts other packages hold as rows of their own tables: whether a row's owner answers it held and seen.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PackageName } from "@civicsmith/kernel-store";
import type { Kernel } from "./kernel.ts";

/** The owner of the row the id names, where that owner answers it held and seen under the call's context; `null`
 *  otherwise. An owner's resolver that throws is a defect of its owner and is not caught; so is one that asks again,
 *  through `heldAndVisible`, about a row whose answer it is judging, which throws here rather than recursing without
 *  end. */
// canon:aj9ta0 — Every edge's target resolves
export function rowSeen(kernel: Kernel, id: string, ctx: CallContext): PackageName | null {
  const kind = kernel.declared.rowKind(id);
  if (kind === null) return null;
  if (kernel.judging.has(id)) throw new Error(`record: a row resolver asked again about the row ${id} it is judging`);
  kernel.judging.add(id);
  try {
    return kind.resolver(id as Id<string>, ctx) === true ? kind.owner : null;
  } finally {
    kernel.judging.delete(id);
  }
}
