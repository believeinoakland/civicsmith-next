// Where a tag ends, by the one rule for a page and for an office part.

/** Where in a tag a scan stands, as a browser has it: in its name; before an attribute, in one's name or past that;
 * after its `=`; in a value with no quotes, or in one of these quotes; or in a declaration, which any `>` ends. */
export type Within = "tag" | "space" | "name" | "named" | "equals" | "value" | '"' | "'" | "declaration";

/** Goes on in a tag from `from`: `to` is the first place after its `>`, or -1 where it does not end here. A quote begins
 * a quoted value only as the first of a value; anywhere else it is a character of a name, or of a value with none. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function tagTo(
  marks: string,
  from: number,
  within: Within,
  until = marks.length,
): { readonly to: number; readonly within: Within } {
  let at = within;
  for (let i = from; i < until; i++) {
    if (at === '"' || at === "'") {
      i = marks.indexOf(at, i);
      if (i < 0) break;
      at = "space";
      continue;
    }
    const c = marks.charCodeAt(i);
    if (c === 0x3e /* > */) return { to: i + 1, within: at };
    if (at === "declaration") continue;
    if (c === 0x20 || (c >= 0x09 && c <= 0x0d && c !== 0x0b)) {
      if (at === "name") at = "named";
      else if (at !== "named" && at !== "equals") at = "space";
    } else if (at === "equals") at = c === 0x22 ? '"' : c === 0x27 ? "'" : "value";
    else if (at === "value") continue;
    else if (c === 0x2f /* / */) at = "space";
    else if (at === "tag") continue;
    else if (c === 0x3d /* = */ && at !== "space") at = "equals";
    else at = "name";
  }
  return { to: -1, within: at };
}
