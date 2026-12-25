# Account: port six-assistant-contracts

Committed on claude/six-assistant-contracts (worktree /home/user/six-assistant-contracts), not pushed; it rests on main at 3081cb456 (slice/plans' papers merged as 665, and followed as merged). Documents alone; nothing under packages/. No package test was run, since none has changed.

**Done:** docs/engineering/slices/splits/contracts/slice-answer-check.ts, slice-run-web.ts, slice-assistant.ts; docs/engineering/slices/splits/assistant.md (the drawing, 9 KB, full assignment); docs/engineering/slices/port/owed/six-assistant-contracts.md (the page).

**Sizes, bytes, formatted / bound:** source (b0e4787e4) 95,479 / 97,770; answer-check 15,351 / 15,698; run-web 27,349 / 28,345; assistant 87,367 / 89,607 (two checkers, halves part at "a run"). Uncut it would be some 125,000 bound. "Bound" is computed, not built; the same calculation gives slice/plans' bound sizes to within 40 bytes. The assistant stands 393 bytes under 90,000: nothing is added without a cut.

**Checked:** type-checked in scratch with all papers on main. The three have no error, and every slot filled takes what is offered. 54 errors stand in other papers and packages of that mixed tree (older papers beside today's main), none in these three; I didn't trace them one by one. No import cycle, by script. Every citation's title is the canon's. No contract imports slice/assistant.

**Contract changes:** all 118 items stand: 34 word for word, 12 but for a repeated citation, 16 but for a name, 56 changed; 38 new. No users, so "Must act" is none. Fifteen renamed because another contract has the name (answerWait -> answerRunWait; Rest, Sentence, Withheld, Shown, RunAsked, RunState, Verdict, Signal, NotRead, MarkUnknown, RequestAbsent, CitedReader, CitedRegistered, registerCited). Each change stands at its design point on the page. New in the assistant: ProposedAs, assistantExpungedUnderHold. New beneath: in answer-check checkAnswer, answerForm, checkProposed, resultWithout, wordsWithout, addressesIn and their types; in run-web its binding, beginRunWeb, endRunWeb, forgetRunWeb, forgetWebOf, showMembers, showDocument, sentByRun, addressStands, tryAddress, addressesTried, searchesOf, searchBy, ownSearches, carryOwedLooks and their types.

**Notices met in the words, closed by the code:** nkvnce66w, nc8yv90eh, ndqvncn7g, n62nveayj, n6ymnv4nf, nzmj9vjs0, nny38n1pz, n6pdrxsvh, ntgwkbxrk. No other is open on slice/assistant. None raised.

**Technical decisions, with tradeoffs:**
- Two pieces beneath, no slot upward: run-web holds what a run was shown, told from above. It is only as true as what it is told; some fifteen functions exist for one user.
- Item 597, when a sentence rests on the project's documents: it stays only if all it rests on may still be read, it passes the check against that alone, and each of its words stands in what it rests on, in what the member asked, or in a list of joining words. Joining sentences mostly go. "Left out" is said once, with no count. The same rule serves a member still in the project who lost sight of a document (code no_longer_seen).
- Silence: ten minutes, not counted while a call is under way (25 minutes at most from its leave). fleet/agent's code ends a call at ten minutes, and the statement before it has ten of its own; its contract doesn't say so (owed). A worker lost in a call is noticed 15 minutes later.
- A stretch changes between steps where the bearer has under half its hour left. A step longer than half an hour can still be cut.
- What was cited is asked of passages and questions too, not of proposals alone.
- A reading waits out keep_away_unreadable. An unlisted kind of demand is refused at expunging (9vk4q9), which the contract lacked.
- A key cited already in its section isn't cited again in the assistant, for size.

**Owed beneath, one job:** fleet/agent CALL_MINUTES; kernel/credentials' bounds of a term (1 to 365) in words; intake/review suggestHeldCapture and intake/withholding flagForRedaction answering the same when a run repeats them after a stop.

**For Bob,** for whoever lands this to raise, each decided as recommended; texts with context, options and costs on the page, "For Bob"; no open question asks them:
1. The cut in three, on fzfabr. Chosen: as drawn.
2. On gzmswj: in a language the check has no word lists for, only quotes are shown. Chosen so.
3. On r5nsz0: a run that waits ends seven days after it was started (the design's C14). Chosen: seven days.

**For the coordinator:** the lines for splits/ORDER.md and splits/README.md, and the canon's fold (two new package entries), stand on the page. The runs of code need a unit for slice/run-web between six-pieces-9 and -10. No second reader has read the papers.
