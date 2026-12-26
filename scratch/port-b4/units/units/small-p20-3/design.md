# Telephone numbers and home addresses in a declared table (notice `ntrh36ef9`, for `vkn739`)

Designed by a worker of Port #20, 26 December 2026. Technical, the session's to decide (items 208, 243). The rule is Bob's already: `vkn739` says "not into rows", and items 756 and 769 (c) say what stays. No ruling, open question or queued run settles or stands on it.

## The design

1. **What a cell becomes.** What the registers write (644, 646, 696, 769): in place of the stretch, `[telephone number left out]` or `[street address left out]`; the words around it stay. No town, ZIP code or area is worked out from an address: they depend on area files that change, and the row's own columns keep them where the source gives them.
2. **When.** As the rows are built, before the canonical bytes and the fingerprint, under the active profiles as they stand then. The rows held, read, drawn from, exported, restored and carried in a case are the ones the key is made from, so whoever has the rows gets the same key; nobody needs the captured file or a profile for it. The marks are part of the bytes.
3. **Which cells,** in this order:

| | The cell | What becomes of it |
|---|---|---|
| a | in a column of which the member says that its numbers and addresses are none of a person's | kept as written |
| b | in a column whose heading names a street address (`headingReads`), whatever its type | the whole cell is the mark |
| c | in a column of text whose heading names a telephone number | the whole cell is the mark |
| d | in any other column of numbers, days or yes-and-no: one that reads as that type, unless the heading names a telephone number | kept (769 (c)) |
| e | in any other column of text: one that a workbook stores as a number, a day or a yes-or-no | kept (769 (c)) |
| f | every other cell, those that don't read as their column's type among them | searched, and each stretch found is the mark |

   So a budget's column "Telephone" keeps its sums, and loses only what reads as a number to call. An empty cell stays empty. A cell under (b) or (c) that a member gave another heading is still searched by (f).
4. **Where the rules stand, one holder each.** `found/jurisdictions` (which finds contacts already): the two marks, the cutter of a text, and the test whether something was left out of a text. `found/register-files`: what a heading names; it takes the marks and the cutter from beneath. `substrate/datasets`: the table above. `found/calc`, which a stranger's checker runs: a cell with a mark is no value.
5. **An office's, an organization's or a place's** number or address isn't personal (`vkn739`, 756), and permits, inspections and sites are counted by address. A source seldom says whose one is, so it is left out until the member who declares the table says it of the column: `Column.contacts: "not_personal"`, present only where it is said. It is part of what the table is and of its key, so it travels with it. The precedent is a draft's words (644 (3)). A model can't propose it. *Tradeoff:* a member may be wrong about whose they are.
6. **What the member is told.** Before: a sentence on the form, and the choice at each column. After: the table tells how many cells of each column lost something, and whether streets could be looked for at all (they can't where no profile names a language). These cells are not among its undetermined ones. A parcel number such as `024-0481-012`, or ten digits run together in a column of text, reads as a telephone number: the count shows it, and declaring again with the word in 5 mends it. The later reading of one place in a capture supersedes the earlier, as it does today.
7. **Computing over a left-out cell.** It is never an empty cell, never a value, and never equal to another. A condition, a sum, a sort, a grouping, a span, an axis of a sum, a join and either end of a crosswalk set its row aside as `cell_mistyped` ("does not read as its field's type"), and the mark in the cell shows why. A count of rows counts the row. No new code, no change of the case's format, no new method version: no result is held anywhere. `substrate/money` gets no field from such a cell, so a row that needs it is refused as one that lacks it; a roster and a crosswalk resolve nothing by it.
8. **A workbook,** the like of this flaw in `substrate/analysis` (BUILDERS.md, rule 10): every constant and cached text of the file is kept in the team's data and told as `held` and `source`. Texts are searched as in (f), as the file is read and as the engine answers. A binding is refused `range_refused` where the workbook's range or the table's takes in a cell with a mark, so no comparison is ever told wrongly. Lint names cells and no contents; it goes by the file as read, so its findings don't change.
9. **A file captured again** is cut alike. If only a telephone number changed in it, it is the same table, declared from both captures. If the profiles learned more street words between, it is another table.
10. **A published case** carries the cells as held, so nothing is left to cover in them. A column under 5 is nobody's home by a member's word, which the table's own schema keeps.
11. **The captured document is untouched** (`skqqds`, `vkn739`), and is covered in a published copy as before.
12. **Nothing is migrated:** no Civicsmith is installed, so no such rows are held.

## What stays, and the contract says so

A street that only a person would know for one ("100 Broadway") under a heading that doesn't say address; seven digits run together; a telephone number typed into a column of amounts (769 (c)); a ZIP code's last four digits; a column's heading itself, which a member writes one by one.

## Considered and dropped

- **Refusing the file, or making the member leave the column out.** Every payroll would be refused, or its columns shifted (`cf3tg4`).
- **An empty cell in its place.** A case would tell a stranger that the source's cell is empty, which is false.
- **Keeping town, ZIP code and neighborhood in the cell** as the registers do. The key would change with each new area file; `vkn739` allows them and doesn't ask for them.
- **Cutting as rows are read or exported.** The numbers would be held, and there would be two tables under one key.
- **A code of its own in the calculation engine.** It changes the case's format, its words and two more packages to say what the cell shows.
- **Never searching a column of identifiers.** A payee's column can hold a name with its address; the count and the member's word do it.
- **Counting left-out cells as undetermined.** The first 200 listed would be these, and hide what really didn't parse.

## For the canon (the discussion session folds it, once the second unit is on main)

`w57fr8`, after its last sentence: "A telephone number or street address that may be a person's is left out of a cell before the fingerprint is made, and the cell says so; nothing is counted, matched or added by what is left of it. A member who declares a table may say of a column that its numbers and addresses are none of a person's, and they are then kept."

`vkn739` needs no word. Nothing here is Bob's: no two of his principles are in conflict, and the rule is his.
