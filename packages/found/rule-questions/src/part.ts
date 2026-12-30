// Whether what one outcome of a rule speaks of is what another speaks of. A part is told by its key alone.
import type { ListPart } from "../contract.ts";

export const samePart = (one: ListPart | null, other: ListPart | null): boolean =>
  (one?.key ?? null) === (other?.key ?? null);
export const coversPart = (later: ListPart | null, broken: ListPart | null): boolean =>
  later === null || samePart(later, broken);
