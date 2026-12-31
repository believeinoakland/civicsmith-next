// What was done to a norm, whole or at one portion, as it bears on what is asked of it: the one place where the paths of
// two portions of a norm are held against each other.
import { type PortionPath, portionRelation } from "@civicsmith/found-passages";
import type { Row } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { textOrNull } from "./shapes.ts";

/** What is asked of a version: the portion, or the whole for `null`; of the whole, whether something is judged by it; and
 *  what counts for nothing (`InForceAsk`). */
export type Asked = Pick<C.InForceAsk, "path" | "asRule" | "without" | "uncounted">;
/** Whether something counts for nothing for whoever asks. */
export const isLeftOut = ({ uncounted }: Pick<Asked, "uncounted">, id: string): boolean => uncounted?.has(id) === true;
/** The whole, asked only whether it was in force: what was done to a portion of it says nothing of that. */
export const WHOLE: Asked = { path: null };
/** What counts for nothing there too, wherever something else is asked for the same answer. */
export const alike = ({ uncounted }: Pick<Asked, "uncounted">): Pick<Asked, "uncounted"> =>
  uncounted === undefined ? {} : { uncounted };

/** The kinds of norm whose sections are numbered apart, so that "5.1" isn't in "5". */
const LAWS: readonly unknown[] = ["statute", "regulation", "ordinance"] satisfies readonly C.NormKind[];

/** How far what was done to a norm at a path (`null` for the whole) reaches what is asked: `all`, it was done to that
 *  very thing, or to the whole; `within`, to a portion that holds it; `part`, to a part of it, or that can't be told; or
 *  `null`, it doesn't. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function reachOf(
  norm: Row,
  at: string | null,
  { path, asRule = false }: Asked,
): "all" | "within" | "part" | null {
  if (at === null) return "all";
  if (path === null) return asRule ? "part" : null;
  const relation = portionRelation(at as PortionPath, path, LAWS.includes(norm.kind));
  if (relation === "apart") return null;
  return relation === "same" ? "all" : relation === "within" ? "within" : "part";
}

/** The rows that act on a norm, whole or at a portion, those alone that reach what is asked, each with how far. */
export const reaching = (
  norm: Row,
  rows: readonly Row[],
  column: "to_path" | "target_path",
  asked: Asked,
): readonly { readonly row: Row; readonly reach: NonNullable<ReturnType<typeof reachOf>> }[] =>
  rows.flatMap((row) => {
    const reach = reachOf(norm, textOrNull(row[column]), asked);
    return reach === null ? [] : [{ row, reach }];
  });
