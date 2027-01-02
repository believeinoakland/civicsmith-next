# Commits 1 to 3 of the driver, read first (Port B #31, 1 January 2027)
Read: fe62a5531, 75c867a06, 09f886409, fc1a30bf3. Branch claude/sm-b31-read-drive, one commit: **a6f5032dc1**. as/ = slice/assistant/src/.
**Verdict: SOUND with that commit.** Of today's runs none goes otherwise by what I read: `job` is null while JOBS_OFFERED is empty, and each new branch hangs on it.

## Findings mended
1. **A reply could be read against another message (weighs most).** `exchanged` compared versions alone. After a release that lays papers out otherwise under the same version (or changes a rule without one), "P1.1" named another line, and that line was shown as what the AI had named. Now `Exchange.sent` keeps the id of the message given out (`givesOut`), and only its reply is read. It stands with the papers, not in `work.asks`: the id is a digest of their words, and must go with them at an expunging. An order given out again after a release tells its new id and version, so that its reply isn't dropped and paid for again. Case: test/workers/given-out.cases.ts, first.
2. **A paper that went was told of after the answer was made anew without it.** `toldTo` (as/without.ts) counted the looks whose words had gone already, so a member who may not see that paper read "no longer seen" and `searched: { withheld }`, though nothing of it was in the answer. Now an answer with `searched` goes by the looks still held. Case: the same file, second.
3. **app/plane test/tools.test.ts would have failed:** it says that no tool stands outside every part and every work. `browse` is now named there as the one that the program alone has. (The writer's left.md lists app/plane, but pr.md names no old case of it.)
4. **A question of unseen letters alone** (U+3164 and the like) passed the check of words, and `answerFromRecord` throws for it: each `next` would have failed anew and the run would have hung. It isn't a job now (as/jobs.ts), and goes the old way. No case.
5. **A search refused midway** ended the run as `refused` with the door's code, also where the project was left or a paper went meanwhile. The run is judged anew first (`enters`), so the member reads today's line. No case.
6. **`differ` with a sentence left out** could keep one of two, which tells that there is another. It is empty then. By the code it isn't reached today, since `lostSome` judges alike just before. No case.
7. **"This is a row of a table" was said of an item of a list** with a tab behind its mark ("1.	The board ..."). The mark no longer counts as a cell. No case.

## Findings left, none against merging
8. **Three spaces are taken for a table's row** (ruling 8): in a text with filled lines, or "Signed:   J. Doe", that is untrue. Recommended: tab and bar alone. It is an open choice of the builder's, stated in pr.md, so I left it.
9. **A second loss and the bound of looks.** After a loss nearly every look is asked anew, since the list of documents names them all. With 100 usual looks and up to 91 for one search, a second search may be cut; it then goes out with what it has, says so (`unsearched`, `isCut`, `notRead`) and ends `bound`. If not one look is left, the run ends at once with the sentences still standing and `withheld`. No count of hidden looks is told: `endTold` hides the bound where something is hidden. Nothing untrue, no leak.
10. **Flags that no id stands behind.** `isMore` and `isAllSearchable` come from hits beyond the list and from the tally, whose papers are in no `rests`. If such a paper is limited later, the flag stays. It gives no number, name or word, and the looks of an AI have the same today. Left.
11. **An adapter that isn't there, or a provider that fails for good without trouble noted,** gives an empty answer, which the exchange counts as a try: up to six steps without a paid call, and the end is `finished` with no sentence, where the old way said `unreadable`. Before the offer; not for the trial.
12. **An expunging after an earlier loss may drop a clean exchange** (the rows of the lost look still name the paper): the next reply is then dropped, the program searches anew and one message is paid for again. It errs on the safe side. Left.
13. A paper limited while `search` answers makes that one search `subject_absent`: its word then stands in `unsearched`. Only in that instant; says nothing of a paper.

## Tried, and held
Limits between two messages, before the order, before the call (`leave` judges anew) and before the reply; expunging with and without a step at work (the exchange goes in the same transaction); two `next` at once; a renewed stretch (its step is new, so it never waits for the old search); a stop in the search; `browse` at the gate (only a run with a job, at `compose`, by the op's name); no web search at the exchange's call (only at `look`); message too large (room 64,000, most 120,000); `checkAnswer` has no bound that would throw; a paper without words: `answers` null; the end of the words with `answerTaken`. The merge fc1a30bf3 keeps both sides. run-states has the types word for word.

## To correct in pr.md
- Ruling 9: "The reply to another message than the one last given out isn't read, and it is asked anew. That message is known by its id, which stands with the papers and goes with them."
- Ruling 2, tradeoff: only while something of the lost paper is still held; an answer made anew without it says nothing of it.
- Ruling 5: where not one look is left, the run ends as ruling 12 has it, and no answer says what wasn't read.
- Ruling 7: and `differ` is empty then.
- Ruling 8: an item's mark isn't a cell; and see finding 8.
- Rulings: add that a question of unseen signs alone isn't a job, and that a refused search is judged anew before it ends the run.
- "Old cases changed": add app/plane tools.test.ts (`browse`), and exchange.cases.ts exports `asking` and `reply`.
- "For Arch": right as far as I could follow it in the code (not run). Add: a run over a question searches the whole record, as one over the record does, since only a project narrows it; and the door must put each call before `assistantGate`.

## To correct in left.md
- Passed by `pnpm once` too: slice/assistant test/given-out.test.ts, app/plane test/tools.test.ts. test/exchange.test.ts is due again, as the code under it changed.
- Commit 4: each new stage gives its message out by `givesOut`, and a changed `Exchange` keeps `sent`.

## Runs
Types of slice/assistant and app/plane, green; the two files above once each, passed. No whole suite. Needless runs: 0.
Another reading of commits 1 to 3: not needed, but the coordinator reads a6f5032dc1; commits 4 and 5 need their own.
