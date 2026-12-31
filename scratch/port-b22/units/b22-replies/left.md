# Left by the first builder (head 7ed936d4db, pushed)

Built: all of builder 1's part in paper-read.md. Types pass for every package that uses slice/action-dates or slice/escalation, edge/words and app/plane included (those above ui/home and slice/action were checked before the last merge of main, which changed run-kinds, assistant and app/plane alone).
The new test files each passed on their first run: slice/action-dates test/replied.test.ts, slice/action test/came-back.test.ts, slice/escalation test/reply-after.test.ts, ui/action test/replied.test.ts.

## For the second builder

- **ui/home has its part of n99eszxb2 already; don't build it again.** The item's codes: `reply_recorded` with `day` and `came`; `reply_recorded_undated` with `day`. Both are "ours" in `MOVES` (src/item.ts). In src/home-waiting.ts `pressing` asks for them by code before `move === "ours"`, with `screen.home.reply-recorded` in `PRESSING`.
- **`cannotWait` throws at more than four readings that aren't zero** (ui/shell src/kit/glance.ts, `STRIP_MOST`), and home now has five. So `urgent` puts the two of theirs together under `screen.home.theirs-passed` where both stand. Add no sixth.
- **Still wanted, one small file of ui/home:** what home counts for one silent, one replied, and both with all the other readings there (it must not throw).
- edge/words: my lines are in items.ts, action-screens.ts and screens.ts (`screen.home.no-reply`, `reply-recorded`, `theirs-passed`, `screen.glossary.awaiting`). `daysWritten` stands in ui/home and in ui/action, since pages don't import each other.
- docs/engineering/slices/port/owed/sm-b22-replies.md has "Must act" for my contracts: add yours for slice/understanding there, then `canon merged --dry-run`.
- Of nbpaxtmm3 only its 1 (G11, ui/shell given.ts) is left to you; its 3 stays open.
- pr.md: add your rulings and screens, and take out "First builder's part".

## For the reader to weigh

- The texts for "none" were changed against the paper ("no reply for it"): ruling 4 of pr.md says why.
- slice/escalation `unansweredBy`: a date that names no letter still counts as unanswered while any letter is open, as before. So after a reply of December 5 and a second letter of December 20, an old date without a letter lets "none" be found. The record doesn't say which letter the date is of; I left it.
- A reply of the same day that is recorded before a second letter, and names none, is taken by slice/action-keeping (`answeredBy`) to answer that second letter, so it counts for it.
- "What you asked for here" above "Approve it" (ui/action src/text-approve.ts) has no case: read it.

## To run

Whole suites, once, after the mends: slice/action-dates, slice/escalation, slice/action, ui/action, ui/home, edge/words (with the second builder's). ui/shell in ci.
