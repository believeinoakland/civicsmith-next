# br-limits (item 1290): what is left
Branch claude/br-limits, on origin/claude/br-joint-39 at 7605520ce1. **No test has run.** Typecheck, biome and package-keys clean. Nobody but the writer has read it.

## Runs, once, after the readers and the joint's last merge; lowest first
New files by `pnpm -w once` in the package's folder, then the one `pnpm check`.

| Package | New file first | Then |
|---|---|---|
| substrate/obligations | test/rule-stands.test.ts | check |
| substrate/analysis | test/limits.test.ts | check |
| edge/words | one new word, no code | check |
| ui/subjects | one line of the calculation's page | check |

The rest that stand on obligations' contract are left to `ci`.

## Read most closely
1. analysis/test/workers/limits.cases.ts, first case: `freed` rests on the hidden paper by `on` alone.
2. obligations/test/workers/rule-stands.cases.ts: the amending by-law acts on a policy in that test world, whose law layer states no limit on the ends of `amends`.

## Contracts near 100,000 bytes
obligations 99,727, analysis 99,656. If another unit of the joint adds to either, shorten comments first.

## Notices
At the merge: nzffn05w9 and nj7eampt8 close. **nzffn05w9 holds at its end a second flaw that was appended by mistake** (the tool adds to an open notice on the same subject); that flaw stands by itself as nveefq1r3 and stays open.
Not touched: nrmexe8ck with nvcx3pchz and n5rb96yaq (`substrate/law`): this unit changes no code there and analysis doesn't ask `readProvision` or `addressesOf`.
