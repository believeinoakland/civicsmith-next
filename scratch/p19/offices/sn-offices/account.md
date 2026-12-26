# sn-offices: account

Branch claude/sn-offices in /home/user/sn-offices, one commit on today's origin/main, not pushed. All of (a) to (h) is done.

## Done
- ui/settings, src/offices.ts (new; places.ts keeps the places): the offices held, 25 a page by name, or those searched for, drawn as the same rows. `officesAsHeld` is asked once a page. Each row: the place whose rules filled it in, or "Named by a member"; confirmed by whom and when; or the office it really is, led to. "Confirm this office" on each not confirmed, a corrected one included; "It is really another office" folds on each not corrected. Other members see all of it and no act.
- ui/entry, src/offices.ts (new; the part taken out of setup.ts): the list, who holds each on a press, "Confirm the list", adding.
- Adding on either screen is `confirmOffices`, whose `first` sends `createEntity`. Refused after registering, the screen says so and the same press only confirms.
- edge/words: new sentences. `screen.setup.offices-check` reworded, and leads to Places and offices; the way to People left setup and `WORK`, since each office's name opens its own page, where its holder is entered. No word is left unused.
- ui-drawings.md (Places and offices; a new `ui/entry` part), both CLAUDE.md, docs/engineering/slices/port/owed/sn-offices.md.
- Mended: Enter in the search for an office, and in the field that adds one in settings, pressed nothing, since their buttons had not the tone `primary`.

## Checked
- `pnpm check` on ui/settings, ui/entry and edge/words: 0 failed. After one last change (a comma before a date) ui/settings and ui/entry ran again and passed. Biome clean; the three key lists are current.
- Both screens were set beside their drawings and used in Chromium at 1200 and 390 pixels, light theme, over made-up answers: holder, search, correcting, adding refused and pressed again, Confirm the list. Not tried in the browser: a second page of the list, and dark.
- Tests: settings 2 new, entry 2 new, one row added to "what could not be read is never said to be none"; the test of setup's ways now expects /app/places.

## Contracts
None changed, so no "Must act".

## Notices
Taken: `nmw0aqxv6` (8a58kc) and `ndf1hha2g` (f02fb3), raised today by a fold that added "Correct an office" and "Confirm the offices" to the two entries. Close them by this pull request's number.
Open on ui/settings and not taken: `nrmq5g5hj` (claude/tc-screens' by the task), and two raised today by the fold for #700, `nq34r5eez` (y830vm) and `nss48t7hf` (2qtvrv). All three are of the complete copy on Your team. No code of a package merges while one of its notices is open, so the coordinator has to say whether this unit waits for them.

## Technical decisions, with tradeoffs
1. "Confirm the list" sends the offices shown that nobody has spoken for: neither corrected ones nor those confirmed already, and the count is of these. While how they stand is unread it isn't offered. Against: with a corrected office on the page, the number is less than the rows.
2. The part of setup is "done" by the page shown: every office on it confirmed, or corrected to another. Against: with more pages it can say done while a later page waits; the line that more offices follow stands there.
3. The two screens each have their own code for a row, since no screen package imports another and the kit isn't this unit's. Against: some 60 lines stand twice.
4. After a failed confirming the button is still called "Add this office", as claiming keeps its name; the sentence above says what the press now does.
5. An office registered whose confirming was refused is in the list only once the screen reads again; the sentence says meanwhile that it is in the record.
6. Finding the right office shows the first 25 found, and says when there are more. Each search has a choice of its own, with nothing chosen.

## For whoever lands it
- claude/sn-subjects had not committed its words when this was written. Four keys were taken from its worktree with the same English: `screen.places.office-confirmed`, `-corrected`, `-filled`, `-really`. Whoever lands second keeps each once, and compares the English again. Its worktree still had `office-added` as "Added:", which is "Added and confirmed:" here.
- For the canon (nothing folded): the two gaps the task named are folded already. `y830vm` (an administrator's powers, "and nothing else") lists neither confirming nor correcting an office; the words are in the unit's page.

## Questions for Bob
None new. `qkxjbs7xa` (what correcting an office means) is open, and is built as decided meanwhile.
