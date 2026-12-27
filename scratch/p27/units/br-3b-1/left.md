# br-3b-1 after its fourth builder (pushed on claude/br-3b; no pull request: a blind check comes first)
Merged in: origin/main with 1046 (its two Port Ellery lists govern; readList takes both). The three files of found/rule-questions are claude/br-4b's, read by me and found right. t.sh <suite> runs one suite of the package: answers, sums, reading, removing.

## 1. For the coordinator to decide
- **Item 1023 and `normStatement`.** The fold of `m8t6ry` says that an outcome which reads the same without what can't be published is stated. `normStatement` is stricter, by its contract and decision 24: each question must read the same (amounts, days, reasons), nothing be unread, and every document by which the rule was in force or bound must go, one that another makes needless too. So a paper given in confidence that shows £48,500 beside £48,000 silences an outcome that it doesn't change. Loosening is small: in statement.ts compare `worked.states` alone, and drop the RULE test of `isHeldBack`, since the narrowed working already leaves out what may not go. I left it: it changes what is passed over in silence, and `not_publishable` on unread and on what was left out on a member's word would stay.

## 2. Built since the third builder
- `sayOfSums`, `SumShown`, `QuestionShown.sums`, `readBeforeLaying`'s `sums`, table `answers_sum`, words, expunging of what was said (sums.ts).
- br-4b's five places, all mended here (the checker is wrong in none): sums over units (`through` "part", unless a passage laid holds the sum whole, which is then in `sums.each`), terms over units (also where they stand whole elsewhere), days over units in a list, `dated` of a machine's or an ungraded copy's words `null`, the act's days from graded copies alone, an act of a month alone `not_publishable` outside, a calendar's year by the whole unit (was so).

## 3. Faults found and mended (look for their like)
1. Of two events merged, the outcome noted for the other was dropped: no history, and `wasBroken` could turn false.
2. A listed paper of a record with no readable day was dropped in silence, and a part-read one passed over where another covered its days: a false silence, so a false "not followed". Now unread.
3. Minutes held for a day that they don't name passed as that day's.
4. A dated fact gone stale was left out, so the act had only the other papers' day.
5. A hold ended only by a paper that came after the removal was *noted*, which may be long after it went.
6. "Joined" places were told by count: one cell laid whole could hide another.
7. A piece given with a passage (day, count) that can't be read was as if not given.
8. A look whose papers all count no more still stood as an empty look, and changed why.
9. The papers of a line `part_of` were in no part: nothing was withheld for them, nor was the reader outside asked of them.
10. What was left out as saying nothing, and by a new reading does, goes out no more.
11. `removedSince` counted by UTC days.

## 4. Checked, and untested
`pnpm check` of slice/norm-answers passes on the last commit (check2.txt). Found/rule-questions, edge/words, app/plane, slice/determinations and substrate/calendar passed in the run before (check.txt), and only slice/norm-answers changed on this branch since, beside a merge of main. In that run one case here met a storage time limit on a machine with a load over 20; it passes since the package does its work once a call.
Not tested:
- Text read by a machine and then checked (the tests' world has no scans): `unchecked`, `dated` of machine words, a day only a machine read.
- A consumer stopped between two writes; a purge of a project; the bounds 200, 1000, 30; the year of a calendar; `other_body` and the lines; a corrected calendar; two offices read as one; an expunged paper of another law of the list; faults 5, 6, 7 and 9 to 11 above have no test of their own.
- The list's other outcomes `followed` and `no_measure` are worked out by found/rule-questions, whose tests show them; here `asked_nothing`, `undetermined` and `not_followed` are reached.

## 5. For others
- br-4a, br-4b: `stillPartOf` on `Shows` and `NormStatement`; `SumBeside.said` is `null` in a statement within the team where its words were removed or are kept from the call.
- `once.ts` rests on `onceInCall` now, for what counts and how a text reads; the consumer's rounds, under the scheduler's context, still work all out each time.
- Notices to close with the pull request: nggt5vc7n on found/rule-questions asks nothing of its code. On substrate/calendar nccpd5xe5, n6qxamga5 and n1qj2rnn7 stand from before, and `canon notices --below` names eleven more beneath.
- `LaidShown.brought` is `null` always. Decision 2's tradeoff stands (`removedSince`).
- 3b-3: `NORM_ANSWERS_TEAM_TEXTS` is gone; the hold given to `removeAnswers` is asked of the project.

## 6. Read by nobody but its writer
Mine: every commit of claude/br-3b after 48b962ba7 but the merges, up to 1bfe3117d. The three builders' code before it I read whole; their contract too.
