# Findings of the second reader, 10f (29 December 2026). Read: eca6c9659, 94b4da8a0. Mended in the commit "The keyboard stays where the member is, on every screen; ..."
ui/shell, `#focus` and patch.ts (every screen)
1. A row that went from above a field being written in moved that field in the page, and it lost the focus; then the focus went to the first control of the row's list. What leaves now goes first; a field truly moved gets the focus again, with its place in the words.
2. A row that was removed sent the focus to the FIRST control of the list. Now: what came in its place, else the next, else the one before.
3. The focus could stay nowhere: the first control might be hidden (a hidden field of the form handed over, one in a closed fold). Each is tried until one takes it.
4. A closed form gave the focus to the first button beside it, not to the one that had opened it ("Set this right" instead of "Say whether it was put right").
5. A list redrawn while the member had scrolled away with the mouse pulled the page back. It scrolls now only where what held the focus was in sight.
6. The assistant's panel, closed, sent the focus to the top of the work; now to its button. One other panel, the guide, has no button in the masthead and still goes to the work.
Tried in Chromium by keyboard: matter (forms opened, closed, left incomplete; escalate, cancel, Escape; a page left and come back to), the shell's own pages (an act refused by the program, a dialog, a filter, a table's rows, the panel). Not tried: a screen reader itself; landmarks were read off the focused element alone.
Tests: one new in shell.test.ts, three lines in the test of the assistant's panel.
ui/matter
7. `partsNotFollowed` agrees with `partsBroken` of slice/norm-answers and `isCleared` of slice/breach-effects. `isNamedLater` agrees with `normActedOn`; while it is read or refused the page says so. Nothing shown differs by what is withheld (read in the code and in the contracts; the withheld pages weren't drawn again).
8. Replaced twice: the link went to the determination just before, which may leave the rule out too. It goes to the nearest that names it (`namedBefore`).
9. Acts that surely came before this one are no longer offered as a cure; the list goes by day, undated last. A date that is uncertain or an instant is kept, and the program judges.
Words
10. "This breach", "the escalation of this breach", "what the breach did" in refusals: neutral now, since the rule may read otherwise by then or be withheld. "No other act of this office" became "No later act".
11. "a rule was broken" stays in refusals and acts of actions, clocks and cases (breach_needs_office, breach_ungrounded and others): they aren't of these commits and speak of what a text says.
Left: the list of later acts is one page of the newest; the page says so.
