# Joint 40, cases read against the source: part A

Read by hand against today's source. No test was run. `tsc -b` over every test project of the workspace: no error. biome: clean.
Read of each: the new and changed cases, the test world and its helpers, and the older cases for behavior the joint changes.

| Package | Read | Wrong |
|---|---|---|
| substrate/calendar | doubtful-lines (7 cases, dates counted by hand), due, governing-lines, support | nothing |
| substrate/obligations | doubted-lines, lines-town, lines, slots, support; older cases with `source_changed` / `due_passed` | nothing |
| slice/guides | free-words, expunge, start, support, rebuilt, declared | free-words, last case: a dry run names every refusal, so `hold_in_place` stands beside `proposal_unknown`. Mended |
| slice/standing-acts | beneath, support, expunging | nothing |
| slice/publication | unworded, judge, support | nothing |
| slice/question-keeping | free-words, kept, support, world; older cases of surfaced questions | free-words, last case: after the words went, `holdsRunWords` stays true by the reason of the removal, until that goes too. Mended |
| slice/inquiry | free-words, kept, support, world; older asking, ageing, drawings, aside | world: `wordsForgetters(work)[0]` was norm-binding's, so kept would have failed. Found by owner now. Mended |
| slice/sweeps | free-words, support, declared; older expunging, proposing | nothing |
| slice/following | free-words (4 cases), kernel, world; older expunging, proposals | nothing |
| slice/question-reading | the changed world and support; older reads (history, marked questions, resting), surfaced questions | nothing |
| slice/understanding | free-words (4 cases), kept, noticed, runs, world; older proposals, removal | nothing |
| slice/project-stances | kept, world, support; older uses of `thinkingOf`, `openToAll` | nothing |

## For the coordinator, no fault that a test shows
slice/question-keeping, contract.ts, about lines 350 to 358 (`holdsRunWords`), against src/raised.ts, `holdsRunWords` and `madeIn`:
the contract speaks of "a line of the history that holds words of the run's or why they were set aside". The code also counts
the reason of an expunging of such words. The rest of the source agrees with the code (`emptyActs` keeps such a line by a
bundle's answer; slice/citing asks the whole team for it), so it is the contract's words that say too little.
