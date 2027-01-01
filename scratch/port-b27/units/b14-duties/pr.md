# A member says which event met a duty, and withdraws one (1242)

Unit 5d of like cases, step 1, by `docs/engineering/slices/port/owed/like-cases-duties.md`. It stands on claude/sm-b14-acts, which lands first. Only `ui/subjects` and `edge/words` change. Closes `n6fm377m1`.

**What a member gets.** On How this date was worked out, one time that a duty falls due now says which event met it, who said so, when and why. A member says which event it was: whose timeline it is on, the event, and a reason. A later choice takes the place of an earlier one, which is kept. Civicsmith works out from the event's day whether that was in time. A duty is withdrawn there with a reason, from its own page or from a time's. The page says beforehand that this can't be undone and what it does. It then says who withdrew it and why, asks nothing more, and isn't "Noticed" any longer.

## 1242, as rulings (technical, a session's under Bob's delegation; none of it Bob's words)

1. **A member chooses the event, and its day decides.** Nobody is asked whether a duty was met, was late, was broken or was followed. *Cost:* a report that the team holds only as a paper is first recorded as an event.
2. **Events only; no payment and no exception.** *Why:* no duty that a page can enter has either. *Cost:* one is still matched by a call. The page tells of one that was, and of a calculation that a duty was measured by.
3. **Events up to today, from the day that set the duty off, or from a year before it was due; further back when asked.** Where the due day comes before the event that sets it off, as for a notice of a meeting, the year is counted, or the notice itself would be missing. *Cost:* one more press for an early act.
4. **An event with no day isn't listed, and the form says so,** beside an empty list too. It also says whose timeline is listed. One that was canceled or put off is listed, and marked so. *Why:* it can be in no span of days, and matched it would only leave the duty undetermined. *Cost:* its day is given on the timeline first.
5. **An act on a duty that was changed since the page was read isn't sent.** The page then shows the change, and what was typed stays; where the duty was withdrawn, the forms go. This goes for another member's match and for a revision or a withdrawal of the duty. *Why:* the latest match governs, so one member's word could be replaced unseen. *Cost:* two or three reads before each act, and a revision that has nothing to do with it stops it once too. A change in the instant between those reads and the act isn't caught.
6. **Withdrawing keeps the times that had come.** They stand on the page with the withdrawal above them. One that hadn't come is gone. *Cost:* an old "Overdue" stays readable there. Before a page enters a duty that an event sets off (part 3), a time that was pending at the withdrawal has to be kept from reading overdue later; the drawing says so.
7. **A match can be replaced but not taken back, and the form says so before the act.** *Why:* the act beneath takes no empty match; that is step 2, with a notice of its own. *Cost:* until then, whoever chose wrongly where nothing met the duty can only withdraw the duty.

**Hidden things.** The events are those that the program answers this member, and an empty list says "No event that you can see". A match to an event that they can't see isn't answered beneath, so the page doesn't tell of it.

**Not there:** a rule's own number of days and taking back a match (step 2), entering a duty (step 3), the reason, the table and the measures (step 4).

**Seen and run.** `pnpm check` of `ui/subjects` and `edge/words` passes, with two new cases (added by the first reader). The pages were looked at in Chromium at 1280 and 390 pixels, over made-up answers and not over the running program: choosing the event, another member's match coming in between, sending again, an empty list, and withdrawing, with the keyboard for all but opening and closing the form and looking further back. No page threw or was wider than the screen. The sentences that the first reader added were not in those pictures.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
