// A piece of the copy, or the end of it. It runs in the page, taken there as text, so it closes over nothing.
import type { LookMark } from "../../contract.ts";
import type { LookWorld } from "./look.ts";

export function pieceOfPage(mark: LookMark, index: number): string | null {
  const looks = (globalThis as unknown as LookWorld)[Symbol.for("civicsmith")];
  const look = looks?.get(mark);
  if (look === undefined) return null;
  if (index === -1) {
    looks?.delete(mark);
    look.copy = null;
    look.ending.abort();
    return null;
  }
  const size = 4_194_304;
  const { copy } = look;
  if (copy === null || !Number.isInteger(index) || index < 0 || index * size >= copy.length) return null;
  look.touch();
  const piece = copy.subarray(index * size, (index + 1) * size);
  // A call takes only so many arguments, so the text is made in parts.
  let text = "";
  for (let at = 0; at < piece.length; at += 32_768)
    text += String.fromCharCode.apply(null, piece.subarray(at, at + 32_768) as unknown as number[]);
  return btoa(text);
}
