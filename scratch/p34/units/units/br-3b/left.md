# br-3b: the paper step, pushed on claude/br-3b; no pull request
Ground: merged origin/claude/sm-b6-effects at 68e383ef4 (Port B #6, code not finished), which lands before this unit does. Not merged in: 1026 (claude/br-3a, open) and claude/br-1b.
Governs: docs/engineering/slices/contracts/determinations-answers.md; packages/slice/norm-answers/contract.ts, a contract with no code (`declare const`), its package.json and tsconfig.json.

## Must be done by others
- The blind reading is done (findings.md); the reader's own mends (the commits after 5f3b49963) are read by nobody else.
- Arch: an entry for the package `slice/norm-answers`, as `slice/breach-effects` got one; `v2vz12`: its first way (a new determination in the old one's place shows the norm complied with now) can only show that there was no breach, since both read the same act by the same answers.
- Whoever writes jobs 1 and 2 of the repeats: the interface asked for is in the paper, end of §4 (`onceInCall`), above all `null` and the scheduler's context keep nothing. Neither job stands on any branch of origin.
- Port B #6: slice/determinations/contract.ts changed here in four comments (benchmarks, after 1026); a merge conflict there is settled by these.
- Unit 3c (substrate/norm-binding: an office's former id): flaw notice raised on `binds`.
- 6b: `TELLS` of slice/success-records/src/moved.ts, and 8: slice/escalation/src/outward.ts:280, must hear `restated`.
- br-4: `LeftOut.checked`, `place`, `actShownBy`, `datedBy` are in `NormStatement`; `RuleGiven.dated` is `datedBy` there. Its reader's note on "by the same ways" is settled: the same amounts, days and reasons, by whatever documents.
- br-1a: a look's term must be a piece of the act's document (`LaidAsked.terms`). If the list's own words may be a term (br-1b's left.md, 1), `piece` there becomes `| null`.

## Checked
The text of §3 put into the two contracts by a script, with slice/norm-answers beside it, compiled once in a throwaway folder (removed; its copies are w/determinations.ts, w/breach-effects.ts, made by w/build.py). `tsc -b` of slice/determinations and slice/breach-effects passes after the comments. No test and no `pnpm check` was run.

## After the blind reading
Both contracts of §3 were put together again with slice/norm-answers and compiled once; the throwaway folder is removed. For 8: an escalation says of a norm whose answers are withheld from the call only that something is.
