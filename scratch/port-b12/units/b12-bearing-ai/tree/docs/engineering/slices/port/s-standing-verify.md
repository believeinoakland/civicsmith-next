# `slice/standing`: blind verification

23 December 2026, commit `f331b52d` on `claude/s-standing`. Judged against the canon, the contract and the standards. The package's tests were not run; each probe was new and ran in workerd over the package's own test world. Paths are from `packages/slice/standing`. The builder's report was opened with the contract, before the code, so the reading was not wholly blind: V9 and part of V10 are choices or omissions it states.

6 defects, 5 gaps, none on the standards. V1 to V3 matter most.

Found sound, by probe: documents, passages, team items, observations, content, subjects and a dimension's records all turn up and are judged by sight; a cadence no longer known is read as monthly; the last day 9999-12-31 breaks nothing; a last day changed while the reader is being asked reaches it; a look whose place is lost each time is given up and says so. By reading: another member, an administrator, the assistant and the operator are answered nothing; no table is exported; every write names the package and not the member; the clock and randomness are passed in; every promise is awaited. No old ids, open-work marks or foreign SQL. `canon stale` finds nothing.

## V1 (defect) `src/acts.ts:178`

Changing how often a question is asked loses the next-day retry of a look that failed. `changeStanding` counts the next turn from today unless one is already due, and a retry set for tomorrow is not due.

*Evidence:* a weekly question whose first look failed on 22 December showed `next: 2026-12-23`. Changed to monthly, it showed `2027-01-22`: a month with no look.

*Breaks:* `contract.ts:159`, "One that could not be made is tried again the next day, whatever the cadence".

## V2 (defect) `src/news.ts:40`, `src/reading.ts:117`

The same news can be told twice, about midnight of a question's last day. `handed` is written only once `reader.read` has answered. If the last day passes while it is being asked, the news reads as one nobody had begun to read, and is raised as a list. It then goes once `handed` is written, and comes back as read by the assistant.

*Evidence:* with the day ending inside `reader.read`, the queue held `standing-1:STN-…` (`standing_found`), then nothing, then `standing-2:STN-…` (`standing_read`), all of one piece of news.

*Breaks:* `STANDING_READ`, "in place of `STANDING_FOUND` and never beside it"; `3wjtq6`, `ctk11w`, `84jpq6` (told once).

## V3 (defect) `src/acts.ts:148`, `:190`, `:212`, `:221`, `:252`, `:308`; `src/reading.ts:37`, `:166`

A reader that throws, where it does not refuse, fails the member's act after the act was written, and the alarm is then not set (`state.arm()` comes after).

*Evidence:* with `allow` rejecting, `askStanding` threw. The question was kept, the alarm was `null`, and the member had no answer; asking again makes a second question. With `end` rejecting, `stopStanding` threw though the question had ended. `clearStanding` and `readStanding` take the same path, by reading. The alarm is set at the next request that heals the scheduler.

*Breaks:* `contract.ts:299`, "where it cannot, the question is kept all the same and says why"; `:461`, "The question ends whatever it answers, and a close that was refused or failed is asked again"; the comment at `src/reading.ts:158`, "never holds up the member's act"; `9pt351`, that an act that creates work leaves the alarm armed.

## V4 (defect) `src/reading.ts:34`, `src/looking.ts:205`

A question asked before the team had an assistant says `reader_absent` for good once it has one. The code is written into the row, and only the member's allowing it again clears it.

*Evidence:* a question asked with `read: true` and no reader; then one was registered. It still answered `{ reads: "unable", why: "reader_absent" }`, and the next news was settled `{ read: "no", why: "reader_absent" }`. That the member must allow it again is right (`fxg4qc`); the reason given is false.

*Breaks:* `contract.ts:493`, "Until it is, … one asked to be read for says `reader_absent`"; `ReaderAbsent`, "This copy has no assistant"; `8ghvb1`.

## V5 (defect) `src/looking.ts:172`, `src/forget.ts:27`

What the record held all along can be told as having turned up. Past 10,000 things a match is not known, and nothing notes that some were left out. Once an expunging makes room, the next look takes one of those as new.

*Evidence:* a question whose first look met one document and 10,005 records was full and told nothing. The document was expunged, and the next day it told of the 9,999th record, held since before the question was asked.

*Breaks:* `askStanding`, "what that first look finds is what the record held, and is not news"; `STANDING_LIMITS`, "past which a match is neither known nor told"; `84jpq6`, "when something new turns up".

## V6 (defect) `src/reading.ts:46`

A close still owed is forgotten when the reading is allowed again and refused. `allowReading` removes the row in `CLOSING` before it looks at whether `allow` was accepted.

*Evidence:* reading switched off while `end` was refused; switched on again and refused with `no_account`; then `end` was made to answer. In three hours it was not asked again. The run stays open until the question ends.

*Breaks:* `contract.ts:461`, "a close that was refused or failed is asked again by `standing-upkeep`".

## V7 (gap) `src/items.ts:200`

By reading: the position of a page of `standing_needs` is the key of its last item. If that trouble is over before the next page is asked for, the producer refuses its own position, and the queue shows the source as failed. It takes a member with more such items than one page holds.

*Breaks:* `kernel/notice`'s `ItemsRead`, an order "that stays the same"; `b0c12k`.

## V8 (gap) `src/question.ts:175`, `src/items.ts:136`

By reading: whether a question is full is counted from its rows at every read, up to 10,000 for each question. Opening the queue with 50 full questions reads some 500,000 rows, and a page of `standingQuestions` as many. In the same way `src/news.ts:152` counts nothing for news of which nothing is seen, so `JUDGED_MAX` does not bound a read of much news that is hidden.

*Breaks:* `56px7a`, that load on a copy never causes an error; the comment on `JUDGED_MAX`.

## V9 (gap) `src/looking.ts:117`

By reading, and a choice the builder states: one lane that cannot be read makes the whole look count as not made, and what the other lanes found is dropped. While a lane stays broken, a question over every lane tells nothing. `slice/find` says of such a lane that "the other lanes stand". The contract allows the choice (`NotLooked`), so nothing is broken by it; the member is told only `lane_not_searched`, and not which lane.

*Bears on:* `8ghvb1`, that what is undetermined is stated with its reason.

## V10 (gap) `test/`

Contract items and codes that no test shows:

- `read_part_of_it`, of `StandingReadCode`.
- News from the lanes `documents`, `content` and `subjects`, and of a member's observation. A probe found each works.
- An item grouped under a question (`case` of kind `question`). A probe found it works.
- `3sh80y`: a cadence no longer known, read as monthly. A probe found it works.
- The hold of a page to 100 items.
- A question's last day changed while the reader is being asked to allow. A probe found it works.
- A look given up after its place is lost three times. A probe found it works.
- `op_not_owned`, `op_name_taken`, `dry_run_mismatch` and `standing_check_mismatch`, and `registration_refused` from the scheduler or the catalog.
- More than ten pieces of news to hand over at once, and more than fifty rows of upkeep.
- A reader that throws (V3).

*Breaks:* `gjgwft`; `2nzkzj`, by which a promise of the contract is worth a test.

## V11 (gap) `src/forget.ts:27`

A member's observation can be expunged too (`slice/content`'s `expungeObservation`), and its id stays in what a question knows.

*Evidence:* an observation that turned up was expunged; its id was still in this package's rows afterwards. It is no longer shown, since `stillSeen` answers `false`. The contract promises removal of a document alone, and `slice/content` offers no registration by which this package could be told, so the mend may be owed by `slice/content`.

*Bears on:* `2tmbhk`, that expunging removes the expunged rows.
