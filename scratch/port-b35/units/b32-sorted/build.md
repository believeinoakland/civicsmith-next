# Building (e) to (g) of item 1415, on claude/sm-b31-after in /home/user/sm-b31-after
Read first /tmp/claude-0/s/988891995808/scratchpad/p18/runs/worker.md, then /tmp/claude-0/s/988891995808/scratchpad/p19/b18-1261/brief.md (stage 2), then in /tmp/claude-0/s/988891995808/scratchpad/p19/b31-second/: arch-answers.md, which governs over paper-read.md, which governs over paper.md. And /tmp/claude-0/s/988891995808/scratchpad/p19/b31-after/left.md and pr.md for what stands. Nothing is drawn again. Where the code shows a page wrong, do what the code asks and say so.

**What is built:** paper-read.md section 4 (the words, to the letter, point 6, the second line of what doesn't answer, the field "replaced_or_same", VERSION "3"), and section 6 (what the program does with the mark). No fold, no new line back to the AI, no day of today. The heading over the marked ones: "Set apart by the AI, as replaced or repeated by another sentence here:"

**To hold in mind, each walked through the code by hand:**
1. The former question's words stay as the code has them now (from-record.ts, askedBefore).
2. The mark is a list of places in the result, `apart`, beside `differ`. It goes as `differ` goes: where a sentence of the answer isn't shown, in resultWithout, in expunging.ts. Look where else `differ` or `notes` are carried: grep each use, and say in pr.md where each one went.
3. ui/ai: marked ones stand last, and every number that one sentence says of another ("sentence 4", from (a) and (c)) counts in the order shown. saidWithNext, quotes-along and the copy and read-aloud ways in ui/ai go by the same order, or say why not.
4. An answer kept by an older release has no `apart`: read as none, wherever a kept result is read.
5. A flaw in the mark alone unsettles nothing. An unknown number in it is dropped, never sent back. The exchange's own checks of a list (isName, known) must not send it back either: walk a reply with the field missing, null, one text, a number that there isn't, "P1" alone.
6. The second look (input.before): the rules of section 6.
7. A sentence that is another's "next" under (a) is never marked; nor one that is in any set of `differ`.
8. The page docs/engineering/slices/port/owed/ai-answering-faults.md section 3 gets the same words in the same commit, and the pins (from-record.test.ts, follow-up.test.ts) are set anew.

**Tests:** new cases in small files of their own (about 115 lines in all). Before the first run search the old cases of every package touched for what becomes untrue: replies with four fields, results written out by hand that the type now makes longer, whole-object comparisons. Each new case is walked by hand, value by value, before it runs; made-up answers in the true shape, never cast past the type. Needless runs in 1415 so far: two test files and three type checks; all came of wrong made-up data. You run the types of the packages touched (found/ai-jobs, slice/answer-check, slice/assistant, edge/words, ui/ai, and app/plane if its code sees the type) and your own new files by `pnpm once`, nothing else. Suites go into left.md, "To run", for later.

**Limits:** no AI is asked anything. Nothing of a trial's papers, questions or keys is opened or used. Packages of the main chain aren't touched. Commit by commit, pushed to claude/sm-b31-after (git push origin claude/sm-b31-after). No pull request. The commits end with
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018BhcedwpaGKxcgNhqsnih8

**At the end:** in /tmp/claude-0/s/988891995808/scratchpad/p19/b32-sorted/: pr.md (rulings numbered on from those of b31-after/pr.md, tradeoffs, old cases changed, "For the folds": per canon entry what the code doesn't do of it and who still owes something, or "none"), left.md. Last message at most 12 lines: BUILT, the head, sizes, needless runs, what the reader should weigh.
