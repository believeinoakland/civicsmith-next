// What every reader of a form is: a walk over the text's characters, given in slices, that gives out rows as they end.

import type { RowForm, RowOver, SourceRow } from "../contract.ts";
import { ROW_CHARS_MAX } from "./limits.ts";

/** One reading of a text from its start. `out` holds the rows that have ended since it was last emptied. */
export interface Walk {
  readonly out: (SourceRow | RowOver)[];
  push(slice: string): void;
  end(): void;
}

/** Where the rows of a text that nests stand: the way to one of them from the outermost, an element of a list as
 *  `null` and what a name leads to as that name; whether it is one record, and no element of a list; and whether
 *  the text has the list or element that a way to a row leads through last, while its own rows are others. */
export type Way = readonly (string | null)[];
export type Stand = { readonly way: Way; readonly isAlone: boolean; readonly passesBy: (way: Way) => boolean };

/** What tells one table of a page from another: the names of its columns in any order; the words that stand right
 *  before it or as its caption, `""` where there are none; and all that its cells say. */
export type TableTold = { readonly headings: string; readonly title: string; readonly words: string };

/** Which table of a page the rows are of: all of its tables in their order, and that one of them. */
export type OfTables = { readonly tables: readonly TableTold[]; readonly read: TableTold };

/** How a text is read, once its form is known: a walk that begins anew each time; and where its rows stand, `null` for
 *  a text of one list alone and for one that has none. */
export type Reading = { readonly walk: () => Walk; readonly stand: Stand | OfTables | null };
export type Plan = Reading & { readonly form: RowForm };

/** A row of this size, over the bound. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const rowOver = (size: number): RowOver => ({ ok: false, code: "over_limit", size, bound: ROW_CHARS_MAX });
