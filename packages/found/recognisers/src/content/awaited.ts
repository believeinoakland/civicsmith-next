// The value of a label that stands alone on its line, as an agenda and minutes both print one: on the line after it, or
// past the head and the foot of a page, where the page ends between the two.

import { type LineTable, spend } from "./windows.ts";

type Label = "subject" | "from";
type Known = (line: string) => boolean;

/** `value` is what the label has by the line in hand, and `awaited` whether a later line may still give it. */
export type Awaited = { readonly value: string | null; readonly awaited: boolean };

/** Reads the lines after a label. `page` knows a line that is a page's alone, `local` one that is a page's or names an
 *  office of the place, `label` a label and `ends` a line that begins what stands after every value. The reader is given
 *  what the label is, what it has so far, the line, and the last one before it that was not empty. */
export function awaitedValue(
  lines: LineTable,
  {
    page,
    local,
    label,
    ends,
  }: { readonly page: Known; readonly local: Known; readonly label: Known; readonly ends: Known },
): (of: Label, held: string | null, line: string, above: string) => Awaited {
  // The lines that stand in the text more than once, looked for where a page first ends before a value.
  let repeated: Set<string> | null = null;
  const recurs = (line: string): boolean => {
    if (repeated === null) {
      repeated = new Set();
      const seen = new Set<string>();
      for (let i = 0; i < lines.length; i++) {
        const l = lines.get(i);
        spend(l.length);
        if (seen.has(l)) repeated.add(l);
        else seen.add(l);
      }
    }
    return repeated.has(line);
  };
  return (of, held, line, above) => {
    if (page(line)) return { value: held, awaited: true };
    const follows = label(above);
    // An office may be the sender, or the page's: it is held as the sender until something else could be.
    if (local(line)) return { value: of === "from" && follows ? line : held, awaited: true };
    if (ends(line)) return { value: held, awaited: false };
    // Past a page's end, a line that stands elsewhere too may be of a head no profile knows, and is nobody's.
    // canon:8ghvb1 — Undetermined is a first-class answer
    return { value: held !== null || (!follows && recurs(line)) ? null : line, awaited: false };
  };
}

/** A line's words, less the marks a notice may set before a body's name. */
export const unmarked = (line: string): string => line.replace(/^[*\s]+/, "").trim();
