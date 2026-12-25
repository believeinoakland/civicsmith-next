# w3-time-acts: account

Branch claude/w3-time-acts (worktree /home/user/w3-time-acts), one commit on claude/w3-time-reads; not pushed, no pull request. `pnpm check packages/substrate/time packages/edge/words` passes; Biome clean; ui/find, ui/subjects and intake/acquisition (users of the changed `DrawnFor` and `recordDatedFacts`) type-check. Both key lists are up to date. `canon merged --dry-run`: no contract notice.

## Done
- `askForDate` (src/dated-facts.ts): a date held for the member who asks, told as `{ member }` to them alone. `drawn_for` has a migration step 2 (column `member`), tested against the shape before in the existing case of team.cases.ts.
- `holdEventFound` (src/event-found.ts, new): the date, the event and what the date was drawn for in one transaction, the event's id allocated first. `holdEventNow` was cut into `judgeEvent` and `writeEvent` (src/event-acts.ts), which both acts use; its refusals keep their order.
- `holdFacts` now joins a transaction and serves all four acts. What only a reading does (taking away the stale mark, giving the letter) is `readAgain`, called by `recordDatedFacts` alone.
- The flaw n6kdt9e6v: a new append-only table `earned_grade` beside `dated_fact`; `recordDatedFacts` writes it once, when an undetermined fact is given a letter, with how it was read, and changes the grade of every attestation resting on the fact in the same transaction. All reads of a fact's grade or method read it (events.ts, searched.ts, dated-facts.ts).
- The flaw n800w5111 was already mended on claude/w3-time-reads, with its test; nothing more was needed.
- The types `DateGiven`, `DateReadGiven`, `DatedFactGiven`, `AttestationGiven`, `SourceRowGiven`, read against the parsers: they say what the acts take.
- Found and mended: `recordDatedFacts` wrote a date though its document or its request had gone while the passages were being read. It asks both again before it writes. No test: the moment can't be made through the contract without a hook.
- edge/words: `ask_for_date` and `hold_event_found` in acts.ts; the two new types that write codes in test/read.ts (`dimension`, `time`). app/plane needed nothing.
- Tests: test/workers/found.cases.ts (5 cases); both acts added to the lists of citing.cases.ts (out of use, outside, untold).
- CLAUDE.md of time; page docs/engineering/slices/port/owed/w3-time-acts.md.

## Contract changes
- New: the two acts and five types. Word for word from the paper: `DrawnFor` (third kind), the comments of `recordDatedFacts` and `AttestedBy`.
- `startTime`'s comment takes the paper's words for the consumer `when-rebuild`, and keeps `overdue-scan`; the file's head now names the proposals.
- Users: DrawnFor: ui/find, ui/subjects; the others' comments: many. Must act: none.
- The paper needed no change.

## Not brought, since it ends only as calendar's code leaves (compared item by item by script)
Calendar's sections and slots; `TimeStart.traverse`; `overdue-scan` in `startTime`; the progressions in `TIME_READINGS`; the settled stages in `timeRebuild`; `recurrence`, `progression` and their parts in `TimeRecordType` and `TimePart`; what is placed in `eventsResting`; `placed` in `eventKinds`; "a placement" in `registerHypothesisTest`; the head's lines on what is due.

## Notices on substrate/time, none closed (no pull request number yet)
- To close with this one's number: n6kdt9e6v; and nvat5tka8 (j69h1r, a team's copy of two kinds), read: time has no source's table, so it asks nothing of its code.
- With the pull request of w3-time-reads: n7tfaedzg, namzcrbh7, n800w5111, n5g4bfkda, n9dcd0grj, ngf28z2ky.
- Calendar's, still open: nj4eqstbz, nyxxf5yaz.

## Decisions, with tradeoffs
- `earned_grade` as a table of its own, not `dated_fact` made mutable: what was first read stays as written. Cost: one more join wherever a grade is read, and 15 tables where the contracts' page says 14.
- The first letter given stands; a later, different one changes nothing, as the paper only speaks of an undetermined grade.
- `member` as a second column beside `proposal`, not one column of kinds: the rows of an append-only table can't be rewritten by a migration. Cost: two flags where one word would do.
- In `holdEventFound`, a `directness` that is neither word is `arguments_malformed`, as in an attestation, and a date of another document is too, or `passage_unknown` where the call may not see that document.
- An event found and later merged keeps its own id in `drawnFor`, which still leads to the event that stands.

## Questions for Bob
None.
