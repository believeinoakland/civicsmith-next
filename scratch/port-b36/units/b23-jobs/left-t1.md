# For the builder of T2: the types of T1 (branch claude/sm-b23-jobs-t)
```ts
// src/sum-lines.ts
sumLinesOf(table: Table): { lines: ReadonlySet<string> /* row ids */; totals: readonly Total[] } // Total of table.ts; totals also of rows that count: for `beneath` and `twice`
// src/columns.ts
columnsOf(table, sums: ReadonlySet<string>): readonly ColumnFacts[]
ColumnFacts = { letter; kind; filled: Cell[] /* rows that count, table order */; different: Cell[] /* c3's order */; isAllShown; line /* for `cite` too */ }
columnsSaid(columns, sums.size): string   // head, one line each, the line on sums
// src/conditions.ts
Condition = { column: string /* letter */; test: Test /* F1's words */; value: string | readonly string[] | null }
Read<V> = { value: V | null; repairs; findings }   // fits OwnRead
c = new Conditions(columns)
c.always(given): Read<readonly Condition[]>        // shape { is: "own", read: c.always }
c.any(given): Read<readonly (readonly Condition[])[]>
c.keeper(always, any, names?): (row: Row) => { keeps: boolean | null; passed: { column: letter; why: "empty" | "unread" } | null }
NameKept = (column, looksFor, name: cell text) => boolean | null   // default: null for all
c.absent(conditions): { column: letter; words }[]  // hand it [...always, ...any.flat()]
c.placed(condition): Placed                        // the contract's RowCondition, column by place, AiWords where no cell has the word
limitOf(given): Read<Limit | "none">; isWithin(limit, amount: Decimal): boolean; placedLimit(limit)
mostOf(given): Read<number | "none">; LONGEST_WORDS = 300 (for "can't")
```
- Out of `Values`, a typed value without a cast: `c.always(values.get("always") ?? null).value`. What was read once comes back the same.
- Give `columnsOf` and `keeper` rows without `lines`. With no row that counts, every column is "nothing".
- An absent word is the only `figure_not_read`; its recipe is carried out all the same (`madeBy` passes over that code). It isn't `isOnce`: the paper leaves it to the exchange's own rules. Every other finding of these readers stops the recipe.
- A `value` may stand beside a firm `not_offered`.
- `keeps: null` with names not read yet marks the open rows for T3; the same `null` comes of an unread cell.
- Of an `unclear`, `ways` holds the AI's words (JSON): `null` in the result.
- NOT here, yours: `leftOut`, "can't" read, the four proofs, `alike`, "names" with its own column, `most` beside first or last, `units_mixed`, `twice`.
- When `table.ts` stops changing bars and quotation marks, nothing here changes: values are read by `tableOf` itself.
- The exchange's "If your answer is right as it stands ..." follows firm faults too (pr-t1.md, "Asked of Arch").
- CLAUDE.md of `found/ai-jobs` has no line on the three files yet (T3, by the paper).
To run, once, by the last reader: `found/ai-jobs` whole. origin/main was not taken in after 1431; it touches none of these files.
