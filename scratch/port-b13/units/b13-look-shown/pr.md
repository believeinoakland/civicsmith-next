# ui/document: a holder sees what an AI's look through their limited document came to, and can keep AI from looking (item 1199, piece 4)

Under "This copy" on a document's page, whoever holds a document kept to certain projects now sees which AI read it, when and how much; the questions of other projects that it bears on, each with the passage and the reason, marked "Hint · machine work"; those it was judged not to bear on; and a switch that keeps AI from looking through anything they hold. `limitedLook` and `setLimitedLooks` of `slice/watches` answer and take it. Nobody else is shown any of it.

No AI is asked anything: `looksTested` of `app/plane` stays false.

## Decisions (technical, a session's)

1. **The look is asked for only where the member could share the document now** (`mayOpen`), and drawn only for its holder. So another reader's page neither asks for it nor tells of a failure to read it. An answer that still stands in the browser as the document is handed on isn't drawn either.
2. **Where nothing was read, one sentence says so whatever the cause:** "No AI has looked through this. The names in it decide." A cause could tell of a hidden project or of somebody's limit (`yw3b6b`).
3. **The switch stays while no AI is tested, with the plain word beside it** that nothing is looked through now, whatever is chosen, and that the choice holds once one is. A holder may say no before anything is ever read. The sentence is a fixed one, as that of `ui/ai` is, and goes with the test (job 42; stated in `bearing.md`).
4. **The words of a passage are shown with a line that a machine may have read them from a picture,** and to check them against the page. `limitedLook` doesn't tell which were, and the page never gives a machine's reading as the document's own words. *Tradeoff:* the line stands beside passages that need no such check. A field in `limitedLook` would tell them apart.
5. **That a "no" can be wrong is said above the list,** and beside each question whose name is in the document, that by the name alone the holder would have been told.
6. **It isn't shown while a form for sharing or handing on is open,** where sharing lists the questions itself (`sywts2`: never during a heavy act).

The approved drawings show nothing of this; `ui-drawings.md` says what was added.

## Texts the canon needs

None beyond those that the earlier pieces ask for.

## Notices closed

- `n2am0xwp6` (`k8jkfx`, item 1207, on `ui/document`): nothing to change. What changed is what is covered in a published document that lists persons. The one site that cites the entry (`photo` in `src/keeping.ts`, and its test) marks areas on a photo, whose rule is as it was, and no sentence of the page says what is covered in a list.

## Checks

`pnpm check packages/ui/document packages/edge/words` passed. One case is new: both lists, the switch, the untested sentence, and that a reader who isn't the holder is shown none of it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2V5FsWT1qzwwK4G9Qq
