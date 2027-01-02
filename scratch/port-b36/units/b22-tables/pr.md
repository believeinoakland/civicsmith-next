# found/ai-jobs: a table's recipe asks for no column's kind, can give each name once, and needn't show what came out

Piece A of the unit "tables", the form for up to 60 rows. No AI was asked anything, `JOBS_OFFERED` stays empty, and no team is offered this job.

## What is built
- **An AI is no longer asked what each column holds** (the design, §23 and §24). `ColumnHolds` and `TableRecipe.columns` are gone, with six words of `edge/words`.
- **A recipe can give each name once** (`take: "names"`): every different cell of a column, as the first row kept writes it, with how many rows kept have it (`CameOut` `names`, `DoneApart` `names_once`).
- **Whether an AI is shown what came out is a setting of its model** (`Handed.showsWhatCameOut`), on where it isn't given. Nobody hands it in yet.

## Rulings (technical, under items 208 and 243; readings, for Bob to overturn)
1. **No kind of a column is asked for.** All that a recipe uses of it is whether numbers can be added, and by asking for their sum the AI has said that. *Tradeoff:* a sum over account numbers is caught by the member's eye alone, as before.
2. **"Names" go with no other column's groups or order.** Such a recipe goes back as two answers that don't go together, `take` with `group` or with `sort`, and isn't carried out if it stays. A group by the column of the names itself changes nothing and is let through. *Tradeoff:* the names of each group ("which firms did each department pay?") can't be given. F1 doesn't tell an AI so beforehand: it learns it only when the recipe goes back.
3. **An empty cell is no name,** and nothing is said of it; the list is whole without it. A day written in two ways is one name, and so is a name whose accent is written in two ways. "Acme" and "ACME" stand as two, and nothing says that they may be one until the next piece (`alike`); the contract and the page of this unit say so.
4. **With the setting off there is no question after the end,** `stands` is `null`, and the job's version is `2-unshown`, so that a state begun under the other setting is begun anew. *Tradeoff:* a change of the setting in mid-run loses that run's answers.
5. **Asked again, an AI always sees the whole table.** The narrower message showed single columns only where their kinds were in question.
6. **`VERSION` is "2",** and the pin is new.

## Words to an AI that changed
| Where | Now | Tried? |
|---|---|---|
| The question, second sentence | "…of the parts that F1 tells of." The rest of it, "It has three kinds of things." and the sentence "For each column…" are gone, and so is the form's line of kinds | yes, §24, with Opus alone |
| F1, `take`, and the form's line of it | `"names": each different name or word in one column, once, without the empty cells.`; `"list" or "names"` | §26, with larger tables in the form "conditions"; not in this form |
| F1, `of` | `for names, the column of the names;` | the same |
| What came out, a column | `D (as '1,200')`, was `D (count, as '1,200')` | no |
| What came out, a row | `A: P-1`, was `A, identifier: P-1` | no |
| What came out, names | `each different name in B (as 'Acme'), once`, a name to a line | no |

All else is to the letter as it was.

## Canon texts (to be folded by Arch)
The whole text for `b7szx9` and `fahg3b` is to be folded with piece B2. Until then this piece makes three places untrue or incomplete:
- `b7szx9`, "Working from a table": "Columns are named to it by what they hold and by some of their cells, since a heading may not fit." → "Columns are named to it by some of their cells, since a heading may not fit."
- `b7szx9`, the same: "and shows the AI once what came out, beside the question, so that it can keep its proposal or change it." → add "unless a test has shown that its model gains nothing by it".
- `fahg3b`: after "putting words in order," add "giving each name once,".

## Old cases changed
- `test/table-recipe.test.ts`: the case of both messages to the letter moved to `test/table-names.test.ts`, on a table with names, with the new pin. The labels of columns are gone from all replies and results. Gone with what they tested: the faults of a label, and a column of days put right as "date". That amounts and days in unread forms are no fault is now asked of `take` and `of`.
- `test/table-figures.test.ts`, `test/told.test.ts`: the labels are gone from the replies; that no reply came is read from a row.

New: `test/table-names.test.ts`, five cases.

`pnpm check packages/found/ai-jobs packages/edge/words` passed once, with origin/main taken in. The merge would raise no contract notice.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
