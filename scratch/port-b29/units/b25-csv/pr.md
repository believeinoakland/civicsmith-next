# Cells of a CSV file, and whose a day is on a duty's page (claude/sm-b25-csv, 422231ec68)

- **Cells of a CSV file are told alone** in a published case and in Case, as "cell B2", without "of sheet csv" (`ui/published`, `ui/case`, two words in `edge/words`; meets nx139b0s0). Also in what a case leaves out, and in the file of a review copy.
- **A duty's page calls a day that wasn't found no law's.** For such a day, or one counted from an event whose day wasn't found, "A law or an order sets this deadline." and its like go, and the doubt alone stands (`ui/subjects` `due-working.ts`, `due-date.ts`).

## Rulings
1. **Ruling 71 holds for these two packages too:** the name "csv" stands in each. Tradeoff: a workbook's sheet that is itself named "csv" is told without its name.
2. **The page of a published case says "cell B2" where the signed text says "cell B2 of sheet csv".** The signed text isn't changed (`slice/case-document`, `label.place_cell`). Tradeoff: for such a cell the two don't match letter for letter, which rule 7 of `ui/published`'s CLAUDE.md asks of `place-*`.
3. **On a duty's page a day that wasn't found is nobody's, as on an action and a plan** (ruling 69, restored). "It has to come before something else. It is no deadline the law sets." stays. Where it can't be told whether the words give the day, whose it is stays, with that doubt beside it.
4. **Where both are so, that the duty's own words can't be told of and that the event's day wasn't found, the working says both.** Before, it said only the first.

## To run
`ui/published`, `ui/case`, `ui/subjects`, `edge/words`, each whole, once. New and passed, each once: `test/cells-alone.test.ts` of `ui/published` and of `ui/case`, `test/day-nobodys.test.ts` of `ui/subjects`. No old case names "csv", and none was found untrue or changed. Nobody must act on it: no contract changes.
