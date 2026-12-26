# claude/w11-reevaluation: written whole; what is left is for the run wave11-pieces-5b-undisclosed

Every item of contract.ts is bound. The branch is pushed, with origin/main merged in (up to 827). No pull request: it waits for claude/w10-docket-family.
First comes the blind check. Until it is done, change no more than what it finds wrong: others build on this branch.

## To put in once claude/w10-docket-family is on main
1. contract.ts: `signing: DocketSigning` in `ReevaluationStart` (with the import and the doc comment: "slice/docket-signing's for what an edition doesn't disclose"); package.json, tsconfig.json and `dependsOn` of src/declare.ts: slice-docket-signing. app/plane's src/compose.ts: `signing` in `startReevaluation`, which then has to come after the start of that package.
2. src/causes.ts: `conflict_found` and `_unseen` say "undisclosed_unread_yet"; give them a `read` of their own. Their feeds (contradictions, editions) are read already, and reach the finding itself: `idsOfSide` of src/feeds.ts gives the claim's question and the cases it is published in.
3. src/reading.ts: a function beside `weakened`, over `editionsNow(published)`, that pages `undisclosedOf(signing, edition, finding, after)`. thing = the candidate, move = `since` (each time it begins), about = the version the edition pins (as `weakened` and `contested` have it). Told with both sides as `conflict_found { edition, candidate }`; else `conflict_found_unseen { edition, project }`, as `foundWrong` does it for `_unseen` by `tensionsOn` (a session of a member who takes part in the project named; never the assistant). The scheduler is told of every one as `conflict_found`, so for `_unseen` with no date `metSince(…, "conflict_found", candidate)` serves the 30 days: src/items.ts `isOld` names found_wrong_unseen alone, add it there. `whole: false` -> unread { of: "edition", edition, about }.
4. `toldNow` of src/closed.ts knows both codes already; `sees(state, ctx, candidate)` for conflict_found asks the record whether the call sees the candidate: check that a candidate is a thing the record answers for, else ask as `wordsOfWrong` does. `idsIn` there: add the candidate for both codes.
5. Items: `narrowed(… itself: edition's case)` keeps them; words are written (edge/words slice-reevaluation.ts). CLAUDE.md's bullet on the two, the owed page's "Owed by others" and its head go.
6. A case: a published finding, a conflict found after; told to the owners (published_moved), gone once an entry discloses it. world.ts starts the docket; the docket's starter changes with its family.

## Tests
test/workers: moving, others, closing, telling, keeping, walking (.cases.ts), all run by test/reevaluation.test.ts, one to two and a half minutes, one task. `support.ts` has asked, rest, concluded, told, looksAgain, items, fed, holding. To run one file: copy one.test.ts beside this file into test/, `CASES=walking ./t.sh one`, and remove it.
A merge of main: pnpm-lock.yaml and packages/edge/words/package.json conflict (slice-reevaluation is a dependency there now, no devDependency).
Not shown by a test: calculation_stale, underived, source_moved, annotated, date_moved, participant_corrected.

## Notices, questions, Must act
None taken, none open. Questions: one technical (the page). None for Bob. `canon merged --dry-run`: FindingMovedCode's comment alone changed, no user: none must act.
