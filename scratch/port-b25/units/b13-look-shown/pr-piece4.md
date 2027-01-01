# ui/document: a holder sees what an AI's look through their limited document came to, and can keep AI from looking (item 1199, piece 4)

Under "This copy" on a document's page, whoever holds a document kept to certain projects now sees which AI read it, when and how much; the questions of other projects that it bears on, each with the passage and the reason, marked "Hint · machine work"; those it was judged not to bear on; and a switch that keeps AI from looking through anything they hold. `limitedLook` and `setLimitedLooks` of `slice/watches` answer and take it. Nobody else is shown any of it.

No AI is asked anything: `looksTested` of `app/plane` stays false.

## Decisions (technical, a session's)

1. **The look is asked for only where the member could share the document now** (`mayOpen`), and drawn only for its holder. So another reader's page neither asks for it nor tells of a failure to read it. An answer that still stands in the browser as the document is handed on isn't drawn either.
2. **Where nothing was read, or what was judged counts no more (the switch turned off since, say), one sentence says so whatever the cause:** "There is no look by an AI through this document that counts now. The names in it decide." A cause could tell of a hidden project or of somebody's limit (`yw3b6b`).
3. **The switch stays while no AI is tested, with the plain word beside it** that nothing is looked through now, whatever is chosen, and that the choice holds once one is. A holder may say no before anything is ever read. The sentence is a fixed one, as that of `ui/ai` is, and goes with the test (job 42; stated in `bearing.md`).
4. **A passage that a machine read, or that the file hides, is marked so** (`0xnnfv`), as marked passages are, and where a machine read one, a line says to check it against the page. `limitedLook` tells both (`machineRead`, `hidden`), read from the text with the words as they are shown and kept nowhere, so that they are true of the text as it stands.
5. **That a "no" can be wrong is said above the list,** and beside each question whose name is in the document, that this name could have brought a notice had no AI judged it. The list is folded, since it can hold hundreds.
6. **It isn't shown while a form for sharing or handing on is open,** where sharing lists the questions itself (`sywts2`: never during a heavy act).

The approved drawings show nothing of this; `ui-drawings.md` says what was added.

## Texts the canon needs

None beyond those that the earlier pieces ask for.

## Notices closed

None.

## Checks

`pnpm check packages/slice/watches packages/ui/document packages/edge/words` passed, and `app/plane` typechecks; its tests don't reach the marks, since no AI is tested there. One case is new: both lists, the switch, the untested sentence, and that a reader who isn't the holder is shown none of it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
