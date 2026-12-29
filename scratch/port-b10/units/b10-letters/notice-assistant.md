What goes wrong: once a passage is taken out of a letter that the team sent (`removePassage` of `intake/withholding`), the assistant goes on holding what its runs read in the letter's old file, the passage among it. Its consumer `assistant-forgetting` goes by `documentsGone`, which tells of documents expunged whole and leaves out a letter that stays while its file gave way (`src/gone.ts` there: `passage = 0`). And each reading asks only whether the letter is still held, which it is. So:

- what a run read in the letter, and an answer that quotes it, are still shown, and still sent to the AI by a run under way, until they go a day after the run ended, or later under a litigation hold;
- how a find was judged (`FIND_WORDS.how`), which may quote the letter, stays for good, is shown to whoever sees the letter, and travels in a team's copy;
- what such runs had of the web (`forgetWebOf` of `slice/run-web`) isn't looked at either.

It shows as soon as `app/plane` calls `registerSentLetters` (branch claude/sm-b10-letters); until then no passage goes. The package came onto main after the list of packages in `n3127b7gv` was made, so it isn't on that list.

What would mend it: treat a letter whose file gave way as a document expunged is treated here, for what was read before that instant and nothing read since: from that moment answered to nobody and given to no AI, then removed, on the ground and by the member of the act that `originalsOf` of `kernel/record` tells, asking the holds as now. That it happened is heard of by the record's feed of cascades (`cascadesSetOff`), as `whenExpunged` of `kernel/passages` hears of it with `files: true`. The table of what is held of a run's words, at the head of the contract, then says it.

Its like, not looked into to the end: `slice/docket-inbox` goes by the same feed, of what was suggested of a document that came in; it matters only where that document is a letter the team sent.

How sure: read in the code on 29 December 2026; nothing was run.
