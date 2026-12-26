# claude/w11-reevaluation: written whole; what is left is for the run wave11-pieces-5b-undisclosed

Every item of contract.ts is bound. The branch is pushed, with origin/main merged in (up to 827). No pull request: it waits for claude/w10-docket-family.
The blind check is done and its findings answered. `njjmwtr9r` of slice/contradiction must be mended too, or `undisclosedOf` answers the consumer nothing.

## To put in once claude/w10-docket-family is on main
1. contract.ts: `signing: DocketSigning` in `ReevaluationStart` (with the import and the doc comment: "slice/docket-signing's for what an edition doesn't disclose"); package.json, tsconfig.json and `dependsOn` of src/declare.ts: slice-docket-signing. app/plane's src/compose.ts: `signing` in `startReevaluation`, which then has to come after the start of that package.
2. src/causes.ts: `conflict_found` and `_unseen` say "nowhere"; give them a `read` of their own. Their feeds (contradictions, editions) are read already, and reach the finding itself: `idsOfSide` of src/feeds.ts gives the claim's question and the cases it is published in.
3. src/reading.ts: a function beside `weakened`, over `editionsNow(published)`, that pages `undisclosedOf(signing, edition, finding, after)`. thing = the candidate, move = `since` (each time it begins), about = the version the edition pins (as `weakened` and `contested` have it). Told with both sides as `conflict_found { edition, candidate }`; else `conflict_found_unseen { edition, project }`, as `foundWrong` does it for `_unseen` by `tensionsOn` (a session of a member who takes part in the project named; never the assistant). The scheduler is told of every one as `conflict_found`, so for `_unseen` with no date `metSince(…, "conflict_found", candidate)` serves the 30 days: src/items.ts `isOld` names found_wrong_unseen alone, add it there. And put the conflict in `Look.unseen` (as `foundWrong` does) while its `_unseen` was not closed since: else it leaves the lists once somebody who sees both sides closes theirs. `whole: false` -> unread { of: "edition", edition, about }.
4. `toldNow` of src/closed.ts knows both codes already; `sees(state, ctx, candidate)` for conflict_found asks the record whether the call sees the candidate: check that a candidate is a thing the record answers for, else ask as `wordsOfWrong` does. `idsIn` there: add the candidate for both codes.
5. Items: `narrowed(… itself: edition's case)` keeps them; words are written (edge/words slice-reevaluation.ts). CLAUDE.md's bullet on the two, the owed page's "Owed by others" and its head go.
6. A case: a published finding, a conflict found after; told to the owners (published_moved), gone once an entry discloses it. world.ts starts the docket; the docket's starter changes with its family.

## Tests
test/workers: moving, others, closing, telling, keeping, walking (.cases.ts), all run by test/reevaluation.test.ts (test/flag.test.ts is the pure reading of the flag), one to two and a half minutes, one task. `support.ts` has asked, rest, concluded, told, looksAgain, items, fed, holding. To run one file: copy one.test.ts beside this file into test/, `CASES=walking ./t.sh one`, and remove it.
A merge of main: pnpm-lock.yaml and packages/edge/words/package.json conflict (slice-reevaluation is a dependency there now, no devDependency).
Not shown by a test: calculation_stale, underived, source_moved, annotated, date_moved, participant_corrected.

## Notices, questions, Must act
None taken, none open. Questions: the technical one on zj8j2j is settled: the comment of `startReevaluation` says it now. None for Bob.
`canon merged --dry-run`: see the page's "Must act"; comments alone changed, none must act.

## Landing (the lander's look, 26 December, main at 831)
- No open pull request changes the files of this branch (407 and 410 are open on purpose). origin/main merges in without a conflict, but was not merged: do it once, when the docket family is on main.
- Key lists are current (`canon package-keys --check --since origin/main`).
- THREE things hold it back: claude/w10-docket-family; `njjmwtr9r` on slice/contradiction (undisclosedOf answers the consumer nothing); and `nwkk2zgnv` on slice/contradiction (tensionsOn): a finding on a whole norm or on a passage an amount was read from isn't told that a side was found wrong, and nothing says so. That lets a promise of this contract fail (1z5vwa, rmtb4v), so it is a fault by BUILDERS.md rule 7, and by step f nothing merges with it open. Once it is mended, drop the case `portion === null` in `sideOf` (src/reading.ts) and the empty answer for an amount in `idsOfSide` (src/feeds.ts), with a case for each.
- `canon notices --below packages/slice/reevaluation` names 17 more, all flaws or changed requirements of packages that this unit only uses: slice/content n344h1a9j; slice/docket nc2c5ew9c nw64wzkr0 nmkxs8sep nwmx1y059 nftkqxdkn; slice/inquiry nt8wx8g3m; slice/case-facts nk9v8h8fs nkbsefffz ns23mdbj0 nwygsmhfd; slice/question-keeping nhz76abt1; tool/case-checker nht6agymd; slice/case-judging n7aqs4ssz n8jb54py3 ng7bjf55w nhvjbqsyj. Not read one by one: ask again at the landing, and read what stands then.
- The pull request's title: "slice/reevaluation has its code: which findings are affected when what they rest on changes, and who is told".
- Read: `nhz76abt1` (slice/question-keeping, `QuestionChanged`) names this package's `record_flagged`: an act on a leg only some may see sets the record's flag on whatever rests on the question, so a member who sees neither is told that something moved. It is mended there, not here; by m3nb22 and s801ga it lets a promise fail as well, and `record_flagged` tells it. Have it mended before the landing too, or ask the coordinator.
