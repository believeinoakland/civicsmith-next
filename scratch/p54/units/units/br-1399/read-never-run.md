# Three files traced before they run (1 January, 22:52 to 22:58 UTC). By reading alone; nothing run, nothing changed.
All four are clean. Read at d96d41fe13. F = packages/slice/filings/src.

## ui/case joined-out.test.ts: clean
- `eventsBack` (ui/case/src/case-timeline.ts): leaves out what equals `event` or one of `also` (EVT-1, EVT-2), gives the others by key; `stands: "named"` isn't "in", so nothing is added: c and d. An unseen event is an object and equals no id.
- The file imports case-timeline.ts first of all, which no other test does: no import circle beneath it (graph followed).

## slice/case-checks people-untold: clean (and passed at 22:52:59)
- sheet(served): declareTable as in people-list, which passed. freezeSet (datasets sets.ts:116): needs each id seen by ann; a question is held, an entity isn't in this world (its first failure).
- createCalculation: an input that no step reads is bound by `rowsCounted` (analysis inputs.ts:259) and refused by nothing.
- [] first: one document, captured from its public address. Then `people_list`: `#named` (analysis documents.ts) knows no such id, so `untold`, `whole: false`, so `isOfPeopleList` is true; `acts_table` doesn't come first, since a set without an event isn't one of acts (`pickedIn`). Ann's sight all along.

## slice/filings quoted-short: clean
World: no forgetters needed (as quoted-sent); ann owns TIPS.
| Step | Held against | Why it passes |
|---|---|---|
| prepare with marks | sentencesNamed, blanksRefused, wordsOf | both sentences stand in the words; in case 2 the mark's sentence is named with the blank filled; `account` is a blank that a member fills (filing-facts blanks.ts:440) |
| what is set apart | quoted.ts withQuotations | "No lease" has 7 letters: short; the other 24: not. In case 2 the quotation lies within `account`, so that blank holds it, `isShort`, and there is no quoted_ blank |
| approve | approving.ts judge | `approve` gives a reason for each sentence asked about; nothing accuses; no small count (`countsSaid` finds none) |
| send | recordTextSentRun | version 1, approved by ann, first sending; day as in quoted-sent |
| expungeDocument, settle | slotsGoing (expunge.ts:699) | case 1: quoted_b and the file go, quoted_a stays; case 2: of the one sent nothing goes, its file too; of the draft the blank and the words of the file |
| letter's document, case 1 | as-sent.ts, cutting.ts `located` | "No lease" within the longer one is no second place of it (no likeness beside it); the short one `stays`; the full stop goes with the long one, the quotation marks stay; the head has the sentence asked for |
| passageElsewhere | `quotingStill`, and `isQuoting` in takeOut | names the letter's document; ann sees it. asApproved true in case 2: print and words are whole |
| takeBackEntry, pass(1000) | slice/action letters.ts:338 | `armActions` arms; the action's consumer is behind its feed, so the alarm is set at now and `pass` does fire; `filings-sent` runs at every firing and calls forgetUnsent, takeUnsent, which takes quoted_a and what is left of the file |
| slotOf null, words | held.ts said, wordsGiven | the slot row stays, its words are gone: null, not undefined; both blanks stand open |
Files: an exhibit and a line hold no passage's words, so the draft's file has no "No lease" left.

## slice/filings small-told: clean
World: DRAFTS_FORGETTERS, so renditions are started; the evidence source registered before the first call; START is 2026-12-22T09:30Z, the instant of the window.
| Step | Held against | Why it passes |
|---|---|---|
| declareObligation, occurrencesOf | same arguments as sentences.cases.ts:139, which has run | matter null: open to bo |
| findingOf with the occurrence | as sentences.cases.ts:153 | open, so not `limited` |
| bring to DUES, declareTable, createCalculation, accept | as people-counts and small-kept; `evidenceOf` by analysis evidence.ts:36 | ann sees the list; the occurrence is derived at START |
| bo prepares, approves, revises | actOnAction, judgeHeld, citeSeen | bo is joined to TIPS, sees question and paper |
| bo isn't refused | `measuredBy` (filing-facts worked-out.ts) by bo's sight | the duty is seen, the calculation isn't and isn't named as removed: [] and not null, so neither `few` nor `kept`: no text_withheld |
| ann: approved_small_count alone | owners-told.ts toldOf, saysSmallCount | owner of TIPS; "4" counted; `tellsOfFew` says "may" (Race, a list a member brought); nothing moved, no rule spoken of |
| bo: approved_unsent alone | items.ts | approver, no owner |
| after FEWER: [] | countsSaid | "ten" is 10 (counts-said.test.ts:19) |
No instant is compared to the second in either file.
Both of the earlier kinds of fault looked for: every view is asked as the member whose it is (`w.items(who)`, `w.done(who)`); every id put into an act is a document, a question, a duty, a calculation or an entry that this world holds. entity ids go only into `declareObligation` and `openAction`.

Not followed to the end: the grades that an approved file's exhibits are shown with, and `gate` for an owner (owners-told.cases uses it so).
