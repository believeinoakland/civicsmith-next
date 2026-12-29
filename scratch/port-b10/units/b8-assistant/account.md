WAITS TO LAND: slice/assistant is written whole and joined; branch claude/six-assistant at 4c4fd6c45, pushed, with origin/main (3d75da316) and origin/claude/six-plan-replies (f84bc35e4) merged in. No pull request is open. It waits for claude/six-plan-replies on main, and for one type error in slice/filings (below). No blind check has read part 5 or the joining.

**Done.** All five parts of the contract are bound, with the walk of a run's table in its tests. Part 5: the five consumers, standing readings, exploring and finds, translator, transcriber, a connection's test, the slots for others. Joined here:
- app/plane: startAssistant, last of the slices; src/tools.ts (143 tools, 127 at most in one part), src/named.ts (what an answer names), src/assisting.ts (28 kinds of work, 21 draft fields, 34 acts to offer, what a request concerns, 13 slots); replyRuns and runInstructions to slice/plan-replies; assistantExpungedUnderHold; AssistantDesk; fleet/agent's ADAPTERS to slice/ai-catalog where the worker is bound; readings. No rebuild, no resting reader.
- edge/words: 11 acts, 3 kinds of item, the refusals, 4 vocabularies, 3 facts. slice/restore: the list in its test. e2e/journeys' entry exports AssistantDesk.

**Checked.**
- Passed: the tests of slice/assistant (41), app/plane (its program cases again after the last change), edge/words and slice/restore, and the type-checks of every package changed.
- Not green: `pnpm check` ends with one failure on today's main, in a package this unit may not change: packages/slice/filings/test/workers/cited.ts:38 lacks `againstOffice`, which slice/citing's concludeQuestion asks since pull request 966. A few tasks that depend on it were not reached; I ran the type-checks and app/plane's names test among them by hand.
- Not shown by any test: a whole run through the main program with the real tools. It needs an AI from a signed list, which no case of the program has.

**Contract changes** (nobody must act; `canon merged --dry-run` says no notice)
- slice/assistant: AssistantStart gains `concerns`, `explorers`, `mayHandOver`; RunConditions.question is keyed; draftMade's `words` may be null; three rows in the table of runs; comments of startRun and expungeFromAssistant.
- slice/run-kinds, outside the packages named, because the form couldn't be filled: `made` also gets what was sent (flagForRedaction answers no id), and `open.args` the run (a plan's options are listed by run). Only slice/assistant and app/plane use it.
- app/plane: Installed gains AGENT and KEYHOLDER_ADDRESS; MainProgram gains AssistantDesk.

**Notices.** The lander closes: nny38n1pz, nzmj9vjs0, ntgwkbxrk, nkvnce66w, n6pdrxsvh, nc8yv90eh, ndqvncn7g, n62nveayj, nxt23dkpr, ntjhppxat, n6ymnv4nf, nrrhvfa0r, n2e3yhpgx (new: mayHandOver, asked in the route), n7wwzdh0k (new, app/plane: no page could send a form to the keyholder). Raised, for others:
- nd0ak99zc, found/ai-gate: a page's picture that is a JPEG can't be transcribed.
- nn08ft8cd, slice/ai-accounts: nothing tells which accounts explore, so nothing is explored.
- n58czv8kk, substrate/analysis: openAnalysisProposals answers the assistant nothing, so proposeToAnalysis is no tool and its three kinds of work aren't taken.

**Decisions of this part** (all, with the earlier parts', in docs/engineering/slices/port/owed/six-assistant.md)
- One function reads what an answer's words are of from the ids in it, where the page asked for one per op. Tradeoff: an op that told of something without its id would go unnoticed.
- 112 of some 400 looking ops are tools, so that no part has more than 128. I took 128 as the most every provider takes from general knowledge of their limits, not from a source read here. Tradeoff: histories, counts and form helpers are out.
- A proposal is found again as the machine's newest of the same content and request, on every page of its owner's list. Tradeoff: another run's identical open proposal would be taken for it.
- A page counts as 3,000 characters, at most one per place, in place of one per paragraph. Tradeoff: many short pages count as one.
- A document's words are named by the place as a person reads it ("page 14").
- Only the two searches for a registry entry are looks for the log. Tradeoff: after a search in words alone the assistant can't say something is missing (item 397).
- A document removed over an hour ago is no source of an answer that names it; one removed within the hour is, since an op may have been answering meanwhile.
- recordHoldNotice takes no words, so it is no draft field though the page names one; assemblePacket and proposeTheory come with slice/counsel-packets.

**Possible questions for Bob:** none.

**Next:** left.md in this folder has the lander's steps in order.
