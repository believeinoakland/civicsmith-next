# `sm-28-b`: a search about an office finds what was recorded for each office read as the same one

The flaw notice `nx7zavxde` on `slice/find`, by `p8gvwb`; it follows [`br-3c.md`](br-3c.md). An office asked for in `about`, or in a field of a dimension's that holds an id (`obligations.obligor`), is widened once, in the query's tree (`src/offices.ts` of `slice/find`), before any lane is asked. No dimension keeps a rule of its own: each judges by `conditionStands` of `found/query`, whose `=` takes further ids that count as the value. What is found names the office it was recorded for, stands in its lane's own order, and is judged by the sight of the call as before.

## Must act

- `found/query` `FieldCondition`, `conditionFits`, `conditionStands` -> none: `or` is optional, only `slice/find` gives it, and every dimension judges its fields by the one judge.
- `substrate/organisations` `officesReadAlike` -> none: new, and `app/plane` gives it to `slice/find` here.
- `substrate/organisations` * -> none: some comments are shorter, and promise the same.
- `slice/find` `FindStart`, `startFind` -> none: `app/plane` and the tests' worlds give `readAlike` here.
- `slice/find` * -> none: asked as before, a corrected office is answered for too.
