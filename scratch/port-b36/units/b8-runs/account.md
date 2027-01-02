# For the blind reader

Branch claude/sm-b8-runs, on 1096 (5c70e19dc). Own commits: 82645997e (slice/action-dates alone), a864f3144 (slice/filings and the owed page).

Read hardest:
- slice/filings src/sentences.ts `marksJudged`: `covered` is what the member is told of, then what the version read was resolved for and they aren't told of; a project's reason is kept with `phrase: null`, so `keepMark` (src/write.ts) writes no words for it. The places of the reasons still run without a gap (`forgetSentences` goes by them).
- slice/filings `isToldOf` (src/sight.ts): asked in `pointedIn`, `opened`, the `after` of the list, and `removalsOf`. `proposalsHeld` unfiltered is used in `forgetSentences` alone, which answers nobody.
- slice/action-dates `isToldOf` (src/proposals.ts): asked in `heldNow` (take up, set aside), `openRun` with its `after`, and `located` (expunging). An `after` that the call isn't told of starts the list from its beginning, as an unknown one always did there; in filings nothing follows it, likewise as before.
- Told and left so: the history line of an expunging with no date (action-dates), the id of the proposal in `covered` (filings, exported), `machine` in `taken` (action-dates: a member's act).
- Not run: the two packages' tests after the last merge of 1096.
