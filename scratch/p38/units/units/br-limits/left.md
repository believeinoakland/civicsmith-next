# br-limits (item 1290): what is left
Branch claude/br-limits, on origin/claude/br-joint-39 at 7605520ce1. **No test has run.** Typecheck, biome and package-keys clean. All up to b4fea99431 has been read. The second reader's commit, aa1dc1c7e7, was read by the third, whose one small commit on top (findings.md, third part) has been read by nobody else.

## Runs, once, after the readers and the joint's last merge; lowest first
New files by `pnpm -w once` in the package's folder, then the one `pnpm check`.

| Package | New file first | Then |
|---|---|---|
| substrate/obligation-forms | contract alone: one optional field | check |
| substrate/obligations | test/rule-stands.test.ts, test/doubted.test.ts | check |
| substrate/analysis | test/limits.test.ts | check |
| edge/words | one new word, no code | check |
| ui/subjects | one line of the calculation's page | check |

The rest that stand on obligations' contract are left to `ci`.

## Read already, of the second reader's commit
0. `entriesOf` in obligations/src/transitions.ts; `isLimitAlone` and `stalingsTold` in analysis/src/calculations.ts; `figuresMarked` in read-apart.ts; the cases doubted.cases.ts (obligations) and "one that measured a duty" in limits.cases.ts.

Read already, of the commit before:
1. obligations/src/rule-stands.ts: `daysBefore`, `ofOwn`, `isAlone`; force.ts: `ofOwn`.
2. analysis/src/otherwise.ts with `figuresMarked` (read-apart.ts) and `limitTurnsOn` in limits.ts: whom a mark concerns.
3. The new cases: two in analysis/test/workers/limits.cases.ts, one part in obligations/test/workers/rule-stands.cases.ts.

## Contracts near 100,000 bytes
obligations 99,955, analysis 99,919. If another unit of the joint adds to either, shorten comments first.

## Notices
At the merge: nzffn05w9, nj7eampt8 and nveefq1r3 close. **nzffn05w9 holds at its end a second flaw that was appended by mistake** (the tool adds to an open notice on the same subject); that flaw stood by itself as nveefq1r3 and is mended here too.
Not touched: nrmexe8ck with nvcx3pchz and n5rb96yaq (`substrate/law`): this unit changes no code there and analysis doesn't ask `readProvision` or `addressesOf`.
Raised by the reader, open: a flaw on `standsOn` of substrate/obligations (notice3.md).
