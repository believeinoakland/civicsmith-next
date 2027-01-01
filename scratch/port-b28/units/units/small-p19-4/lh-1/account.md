lh-1: nqykt2xjb mended. Branch claude/lh-1, one commit on origin/main at 79f24db47 (789 is in), worktree /home/user/lh-1. Not pushed, no pull request opened: the task says neither.

DONE
- intake/interpretation: `statesOfDocuments(interpreting, ctx, documents)`, at most 200 (`ACQUISITION_PAGE_MAX`). In src/states.ts `statesAmong` works out both it and `statesOfData({document})`; `statesOf` serves all three forms. Each document is seen, dated and has its words read once for the call; each thing's holders are looked up once; each pair of dates is judged once and turned about for the other direction. What is done per pair runs no SQL.
- intake/review: `LaterHeldReader` takes the documents; `broughtInSeen` asks it once, with those the call sees, and asks `factsOf` once, only for the later states of documents whose answer depends on when those entered.
- app/plane: fills the slot by `statesOfDocuments`, with the same rules for one document.
- slice/find: `HOLDERS_LOOKED` and the counting are gone; `#readData` asks `statesOfDocuments` and `reasonsBroughtIn` once each for at most 200. `DataTold.brought` is `BroughtIn`.
- ui/find: `besideLater` and its case without `null`. `screen.find.later-unlooked` stays in edge/words, as told, and is under "Owed by others" in owed/lh-1.md.
- Page docs/engineering/slices/port/owed/lh-1.md; the line on `LaterHeldReader` is out of rs-shown.md.

NOTICES
- nqykt2xjb: closed by this.
- n8s80dmv4 (app/plane, words alone): also taken, since app/plane is changed here: the comment on `listed` in src/compose.ts and the name of one case in program.cases.ts. This is beyond the task's list. If the landing of claude/w9-registers mends the same lines, expect a small conflict in both.
- n8069cb71 and ny06faz37 (ui/find: files of different periods of a register side by side; confirm or correct the period) are NOT taken: they are the registers screens' own work, outside this task. They stand open on a package this unit changes, so `canon notices --below` names them, with open notices of packages beneath (55 in all, nqykt2xjb and n8s80dmv4 among them). Whether to merge over them is the lander's and coordinator's to settle (item 440).

CONTRACT CHANGES (`canon merged --dry-run`: no contract notice would be raised)
- intake/interpretation: `statesOfDocuments` new; `statesOfData` one sentence in its comment, which names it. 94,217 bytes.
- intake/review: `LaterHeldReader` as above, filled by app/plane alone. 80,575 bytes.
- slice/find: `DataTold`; and in `OrderTold` "so far as that is looked for (`DataTold`)" became "so far as each is told of the others (`StatesOfData`, at most 100 for one thing measured)", since the old words pointed at the bound that went. Just under 95,700 bytes.

TECHNICAL DECISIONS
- src/states.ts of slice/find keeps its code, and only its comment changed. The rule that what one of two documents tells holds of both looked like a remnant of the bound of 400, but it is still needed: `StatesOfData` tells at most 100 others, so with more holders one may list another that doesn't list it.
- What an asked document holds is read whole, though another asker needs only part of it: one read instead of two, at the cost of a few more words compared.
- A document asked about that is out of use is dropped as a holder at once. Before, it was looked at and found to say nothing; the answers are the same.
- slice/find asks `statesOfDocuments` of every document of the page, those with no data included, which costs each a small read more, for one plain call.
- A document of which `reasonsBroughtIn` answers `null` (the call may not see it) now has no data told at all, in place of `brought: null`.

TESTS
- One new case in test/workers/data.cases.ts: six, then twelve documents of one count (final, limited to a project, out of use among them), each answered together as alone, for a member outside the project and one inside; twelve take less than 2.5 times the SQL statements of six. The alone and together forms share their code, so the case also states which later states one document is told of. I did not run it against the old code.
- `said.cases.ts` of intake/review and support.ts of slice/find take the new form of the reader.
- `pnpm check` on the five packages: 172 tasks passed, 73 of them run, 0 failed.
- AFTER that run two things changed, and the tests were not run again: Biome's line breaks in intake/review src/brought.ts, and the `OrderTold` comment above. `ci` runs both packages. Biome is clean on all five.

QUESTIONS FOR BOB: none.
