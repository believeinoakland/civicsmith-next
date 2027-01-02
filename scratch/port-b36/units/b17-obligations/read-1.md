# Reading of claude/sm-b17-obligations (at 0c42e6fa6), reader 1, 30 December 2026

SOUND, with four small faults mended here. Origin/main taken in (ui-action, #1304; clean). Not run here: the suites, and `ahead` with its two new assertions.

## Found and mended

1. **A false cause.** A duty recorded as met whose payment figure is then withdrawn (or whose event is moved into a month still running) came to "undetermined" with the cause `matched`, though nobody matched anything: the mark `isUnsure` alone made the match look new. Now `source_changed` (`causeOf`, rests.ts). Asserted in `ahead`, the payment case.
2. **`standsOn` named the wrong calculation.** It chose the first of all calculations, those still to come included. Of a duty undetermined by an unjudged figure, beside one that meets it on a later day, it named the later one alone, so a table shown to others could tell the state to who may not see the figure. Now: undetermined by a figure, each that may count is named; met, the one of the day it was met. Asserted in `ahead`, the calculation case.
3. **An untrue sentence on the page.** A calculation of days not over, which says that the rule is met, was shown as "A calculation, which doesn't say whether it is enough". Now "A calculation, which hasn't met it so far" (new phrase `screen.due-date.worked-out-so-far`).
4. **"Matched to" beside a met duty that the match met.** Where a calculation had the same day as the matched event, the page credited the calculation. Now the event's own day is asked, where it was read. A payment, or an event not read, keeps the old rule: the page can't tell. No test for it.

## Looked at, and sound

- Rows of "nothing is owed": a reading joins a row only where it has it by all the row's documents; the smallest come first; every other state still makes one row. The second row comes at the next pass, a second later, and the first's readers no longer lack one, so it ends.
- `lateStands`: as of the row's instant; a match to come counts as none, an unsure one leaves a state only where a calculation carries it.
- `isByMatch`: it asks "now", not the instant that the occurrence was read as of. Where these differ it names more, never less, or both have one day.
- `restsSeen` with `source_said`: a missing row gives the reader their own reading, "ended" is still said by `rests.force.ended`. Rows from before have the answer in their derivation and are read and expunged as before; no data is moved.
- What an expunging leaves: the answer goes with every document it cites, the last day of a source with every document it turned on (its change goes whole). Without its change no row stays: `takeRecorded` and `datedBy` take both. (By a money fact's document, `byFact`, no recorded change is taken at all, as before, so both stay). The note that something went reaches only who saw the document.
- Payments: every fact stands, actual, paid or collected; else undetermined once due, never "met", never "overdue". A match to come is in no recorded change, so nobody learns of it by one.
- Force over days, `lastBefore`, `bindingReader`: a "no" needs every day; a refusal or an open end keeps the duty, with the doubt.

## Known, left as it is

- Told to two projects by a paper of each, a "nothing is owed" row names no limits that `changeLimits` can say (who is in both is told by the other row), so it answers "seen by nobody". Safe, and its contract says so; a plan step that rests on such a change is told to fewer.
- Who is in both projects has it in the first paper's row. Once that paper is expunged they are told "nothing is owed" again, by the other paper: the change they had is gone, so it stands once.
- A fact withdrawn after a "met late" was recorded takes that change from who is in more than four of its projects (`lateStands` reads the fact as it is now). `6t0dsw` allows a change to be missing there; nothing false is told.
- `startObligations`' comment ("each recorded change with a day read there") is right of the change; that a source's word goes alone stands in CLAUDE.md and tables.ts. Not changed: every package that starts obligations would run again.

## To run, once the parts of 1261 and nsb2171rz are in

`pnpm once packages/substrate/obligations/test/ahead.test.ts` first, then `pnpm check packages/substrate/obligations packages/substrate/obligation-forms packages/ui/subjects packages/edge/words`.
Run here: types of obligations, ui/subjects and edge/words with what they rest on (green); `matched-to` once (green).
