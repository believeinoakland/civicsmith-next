// A portion of an instrument: its path, and the check that it and what it requires are quoted from the held text.
import type { Passage, Portion, PortionNotInText, PortionPath, PortionPathInvalid } from "../contract.ts";
import { passageWithin } from "./relation.ts";

export const portionPathMax = 200 as const;

/** The path's length is counted in code points of the trimmed text, so a character outside the basic plane counts
 *  once and white space a caller left around it counts not at all. */
export function parsePortionPath(
  value: unknown,
): { readonly ok: true; readonly path: PortionPath } | { readonly ok: false; readonly code: PortionPathInvalid } {
  if (typeof value !== "string") return { ok: false, code: "portion_path_invalid" };
  const trimmed = value.trim();
  if (trimmed === "" || [...trimmed].length > portionPathMax) return { ok: false, code: "portion_path_invalid" };
  return { ok: true, path: trimmed as PortionPath };
}

// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export function checkPortion<D extends string>(
  portion: Portion<D>,
  heldText: readonly Passage<D>[],
): { readonly ok: true; readonly portion: Portion<D> } | PortionNotInText {
  if (!passageWithin(portion.passage, heldText)) return { ok: false, code: "portion_not_in_text", which: "passage" };
  const index = portion.requires.findIndex((one) => !passageWithin(one.quoted, heldText));
  return index === -1 ? { ok: true, portion } : { ok: false, code: "portion_not_in_text", which: index };
}
