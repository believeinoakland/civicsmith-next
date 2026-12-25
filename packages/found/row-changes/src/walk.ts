// What every reader of a form is: a walk over the text's characters, given in slices, that gives out rows as they end.

import type { RowForm, RowOver, SourceRow } from "../contract.ts";
import { ROW_CHARS_MAX } from "./limits.ts";

/** One reading of a text from its start. `out` holds the rows that have ended since it was last emptied. */
export interface Walk {
  readonly out: (SourceRow | RowOver)[];
  push(slice: string): void;
  end(): void;
}

/** How a text is read, once it is known: its form, and a walk that begins anew each time. */
export type Plan = { readonly form: RowForm; readonly walk: () => Walk };

/** A row of this size, over the bound. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const rowOver = (size: number): RowOver => ({ ok: false, code: "over_limit", size, bound: ROW_CHARS_MAX });
