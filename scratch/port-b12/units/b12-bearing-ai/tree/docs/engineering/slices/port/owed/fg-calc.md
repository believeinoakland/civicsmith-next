# fg-calc: which state of a figure counts, and figures combined over a period

## Met

- `found/calc`: "the types of standing, resolution and way of combining live here" ([`rulings-figures.md`](rulings-figures.md), "figures (714)"): `FigureStanding`, `FigureResolution`, `Combining` and `StateChosen`, each with its list; and `statesCounted`, by which [`money.md`](../../splits/money.md) has every sum judge which state of a figure counts.
- `found/calc`: "`Step` groups by a cell's exact value and measures by `count` and `sum` alone" (the same page): `group` takes a period (`over`) and five more measures in the method version `bio-calc/2`; `bio-calc/1` is kept and evaluated as it was.
- `found/calc`: "`sumRule` looks for a field *named* `period`" (the same page): in `bio-calc/2` it goes by the column's `role`, and an average is refused without its rounding. There, figures joined from the right table keep their own period, kind and basis, and figures grouped without the column of one are added only where their rows agree on it.
- `substrate/analysis`: "`fieldsOf` passes a column's name and not its role to `found/calc`" (the same page): it says which column is the period, and a total it composes over a table whose column of periods isn't named `period` is of `bio-calc/2`, which finds it. The settings kept with a calculation hold the day a week begins on and each body's fiscal year, where a step grouped over one. A recipe given in `bio-calc/1` that adds figures whose periods that version would miss is worked out and kept in `bio-calc/2`; one held is worked out again in its own. A table answered is held by its digest too, so that accepting it tells a fiscal year changed since. The rest of that line is `claude/fg-analysis`'s.
- `ui/subjects`: a total or a share that a member asks for in the form, over a table whose column of periods isn't named `period`, is of `bio-calc/2` too, so that rows of different periods aren't added there either.
- `edge/words`: the standings, the ways of combining and the new codes of `found/calc`, of the same page's line on it. The rest is others'.

## Owed by others

- `substrate/analysis` (`claude/fg-analysis`), as "Must act" says.
- `slice/case-facts`, `slice/case-document`, `tool/case-checker` (`claude/fg-calc-case`): until they take `bio-calc/2`, a case that carries a calculation of it is told as naming a version not held. A total composed over a table whose column of periods isn't named `period` is such a one.

## For the canon

- `0fw818`, body: "The grammar is closed. Its steps are: select, count, sum, difference, ratio, share, group, span, compare, round, join, sort. A group counts its rows, or takes the sum, the last, the first, the average, the highest or the lowest of a field, by the values of cells, over a period asked for, or both. Anything else is refused, naming the step." No step has a new name, so the landing doesn't wait for this.
- `xkehs3`: a step that takes more than it did is a new version too, as here. Body: "A new kind of step, or more that a step may say, is a change of method version. A grammar change without a version is not allowed."
- `nj9e72`: "groups rows only by the exact value of a cell, and counts and adds up only" is untrue of `found/calc` now. No calculation a member makes from the screens combines over a period before `claude/fg-analysis`.

## Must act

- `found/calc` `MethodVersion`, `TableField`, `Step` -> `slice/case-facts`: hold each version of `methodVersions`, not `methodVersion` alone; carry a field's `role`, which is dropped today, and the rows a step left out (`leftOut` of `TraceStep`); and give the evaluation the week's first day and the fiscal year it read.
- `found/calc` `Step`, `TraceStep` -> `substrate/analysis`: a result names the rows left out of a period (`leftOut`), which `apart` doesn't count, since they aren't undetermined; the recipes it composes over a period name `bio-calc/2`, and so do all its totals once the case packages hold it, so that two amounts of one approximate month aren't added; and the assistant's page of the grammar (`src/model-uses.ts`) tells of `over` and the measures.
- `substrate/analysis` `EvaluationSettings` -> `slice/case-facts`: `CalculationSettings` has no place yet for the day a week begins on and the bodies' fiscal years, now answered as `week` and `fiscalYears`.
- `found/calc` `methodVersion`, `TableField` -> `slice/case-document`: name the versions held by `methodVersions`, and word the rows left out and why (`LeftOutCode`).
- `found/calc` `MethodVersion`, `EvaluationRefusalCode` -> `tool/case-checker`: list the versions of `methodVersions` in `CHECKER_VERSIONS`, and tell of the later one in the specification. The words of the two new refusals are there already.
- `found/calc` * -> none: a recipe of `bio-calc/1` is checked, evaluated, traced and keyed as it was, and `methodVersion` is still `bio-calc/1`; `sumRule` has its form.
- `substrate/analysis` `createCalculation` -> none: it takes what it took; a recipe given may be kept in the later version, which its answer names.
