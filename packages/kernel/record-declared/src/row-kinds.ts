// Facts other packages hold as rows of their own tables, named by an id kind their owner registers: registering one, and
// which kind an id is of.
import { type IdKind, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { KindNotDeclared, RecordHold, RowKindTaken, RowResolver } from "../contract.ts";
import { heldBy, type Kernel, type RowKind, sameKind } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

// canon:aj9ta0 — Every edge's target resolves
// canon:e7h6gf — The cascade
export function registerRowKind(
  given: RecordHold,
  kind: IdKind<string>,
  resolver: RowResolver,
): Outcome<true, KindNotDeclared | RowKindTaken> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (typeof resolver !== "function") throw new TypeError("record: a row resolver is a function");
  if (!pkg.idKinds.some((declared) => sameKind(declared, kind))) return refuse("kind_not_declared");
  if (kernel.rowKinds.has(kind.prefix)) return refuse("row_kind_taken");
  for (const { type } of kernel.types.values()) if (type.kind.prefix === kind.prefix) return refuse("row_kind_taken");
  kernel.rowKinds.set(kind.prefix, Object.freeze({ kind, owner: pkg.name, resolver }));
  return accept(true);
}

export const rowKinds = (hold: RecordHold): readonly IdKind<string>[] =>
  Object.freeze([...heldBy(hold).kernel.rowKinds.values()].map(({ kind }) => kind));

/** The registered row kind the id is of, or `null` for an id of no registered row kind. */
export function rowKindOf(kernel: Kernel, id: string): RowKind | null {
  for (const kind of kernel.rowKinds.values()) if (parseId(kind.kind, id).ok) return kind;
  return null;
}
