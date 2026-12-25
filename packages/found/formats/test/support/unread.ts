// What a reader says of one thing it did not read, but for what a test states of it.
import type * as C from "../../contract.ts";

const ALL: readonly C.ListKind[] = ["tables", "named", "images", "links", "envelope", "active"];
const PARTS: ReadonlySet<C.UnreadCode> = new Set(["part-unreadable", "part-undecodable", "part-not-opened"]);
const LINKS: ReadonlySet<C.UnreadCode> = new Set(["links-unread", "tag-over-limit", "markup-unterminated"]);

function missesOf(code: C.UnreadCode, textLost: boolean): readonly C.ListKind[] {
  if (code === "slide-order-unread") return ["envelope"];
  if (code === "part-not-opened" && !textLost) return ["named"];
  if (LINKS.has(code)) return textLost ? ALL : ["links"];
  return PARTS.has(code) || code === "part-malformed" ? ALL : [];
}
/** One thing not read, of which nothing is said that isn't given: its text is lost, and whether it stands apart from all
 * that was read and what may be missing beside the text are as its reader says them of most things by that code. */
export function statedOf(code: C.UnreadCode, more: Partial<C.Unread> = {}): C.Unread {
  const textLost = more.textLost ?? true;
  const said = { apart: textLost && PARTS.has(code), misses: missesOf(code, textLost) };
  return { code, textLost, ...said, part: null, at: null, detail: null, count: null, ...more };
}
