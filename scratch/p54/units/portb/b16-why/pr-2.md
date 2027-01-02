# Why an AI flagged a place to be redacted is told by all that its run had read (item 1261, step 3, first piece)

Closes the flaw notice `ngw8a7xa5`. Until now the reason an AI gave for flagging a place was told to everyone who sees the document, also where its run worked for a hidden project or had read material limited to one.

- `intake/withholding`: `redactionsOf` tells each flag through the judge of `kernel/work` (`proposalsTold`). The flag, its place and its class stay for everyone who sees the document; the AI's reason comes only to whoever may see all that its run had read by then, and is empty for the rest. A member's reason is told as before.
- Once something the run had read is expunged, its reasons go for good, tombstones in their place, wherever the flag stands: open, taken or passed over. The flag stays. A litigation hold on the flagged document is asked, and what goes under one is told by `expungedUnderHold`.
- `ui/document` says "No explanation is shown." wherever a flag has no reason, and nothing else. `app/plane` gives the hold on work and `free` with the tool.

## Rulings (a session's, none Bob's words; Arch asked for this piece in the first joint pull request)

1. **A machine may flag a place without a reason; a member may not.** What the AI is told is unchanged: it is still asked for one. *Cost:* now and then a flag that nobody can explain.
2. **A member who covers such a place types the reason themselves,** since readers of the redacted copy are told it. Pressing "Cover it" without one says so, and adds nothing. *Cost:* one line to type.
3. **A reason that a member took into a copy stays:** it is theirs from then on, and the log of what was withheld.
4. **A removal under a hold goes to the feed that tells the hold's placer,** as that of a passage does. *Cost:* the feed doesn't say which of the two it was.
5. **In the tests' worlds, withholding has work of its own where a world gives none** (`tools/world-capture`), so no other package's world changes; there no machine's reason is told.

## Tests

New, in a file of its own: `intake/withholding/test/flags.test.ts` (2). The suites of `intake/withholding`, `slice/assistant`, `ui/document`, `edge/words` and `app/plane` passed once. No migration; the table is as it was.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2SyeiPDhzh9xSavtvd
