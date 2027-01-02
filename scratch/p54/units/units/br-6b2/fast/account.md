# br-6b2, the speed of a case with rules: account (29 December 2026, Port #30)
Branch claude/br-6b2-fast, one commit on 15ce845b0: 082683d71.

**Times** (by hand, idle machine, the whole-case world; seconds, then SQL statements):
| Case | checkCase before | after | prepareCase before | after |
|---|---|---|---|---|
| no rule, 1 document | 0.4 | 0.4 (8,067) | 1.0 | 0.9 (17,596) |
| 1 rule, 4 documents | 5.6 | 1.7 to 2.2 (33,575) | 12.5 | 4.0 (75,592) |
| 1 rule and 1 left out (the whole-case test) | 10.9 | 2.4 (45,355) | 23.4 | 5.7 (107,107) |
| 5 rules, each of its own act | cut off by the runtime | 4.4 (89,149) | not reached | 10.7 (215,646) |
Before, the statements were not counted; after the first of the two steps a check with 1 rule still took 56,698.
A further rule costs some 0.6 s in a check, 1.7 s in a preparation: a straight line. By that line 30 s is reached at about 16 rules (reckoned, not tried).
A determination was read 28 times in a check with one rule, now 2: as it is so, and as the call sees it. A norm was worked out 13 times, now 4: all that counts for the record and for the call, and what may go, in the two sets asked.

**What is kept, all by `onceInCall` of kernel/ops** (one call, dropped at any write by anybody, frozen plain data, 8 MiB for all calls; nothing between calls):
- slice/success-records `src/once.ts`, `ruling.ts`: each determination, by `held` (whole record) and `seen` (this call's sight); how the findings' determinations stand; a piece of content; how a rule stood by all that counts; its statement. The state carries the call (`during`).
- What turns on which documents may go (`onceGoing`): kept with what was asked of `mayGo` and its answers. Given again only after `mayGo` was asked anew of each and answered the same; at the first other answer it is worked out anew under a key that says so. So the rounds learn by being asked as before.
- slice/determinations: the whole record's reading of one determination, shared by its page and its mark.
- slice/norm-answers `src/recorded.ts`, `then.ts`, `found.ts`: what the owners beneath answer the WHOLE record of a norm, an event, a line, a copy, a passage. What counts in the project or may go is judged of these each time, never kept with them.

**`within`, a new last and optional argument,** by which a reading for the whole record finds the call it is for: `normsRead`, `normStatement`; `determinationOf`, `statementOf`, `determinationsOnFindings`; the slot's `couldBring` (`RuleEvidenceReader`), `settles`, `movedAfter`. It narrows nothing and tells nothing; who leaves it out gets what he got.

**Why it can't be stale or cross a line:** the store's count of writes empties it; a call is one context, and the scheduler's keeps nothing. Looked at outside the store: texts are read from the store alone (`passageText` waits for nothing); no read kept here goes by the clock, as far as a search of the packages beneath shows, but `at` of a statement, which no case tells; lists and profiles are of the release; what `can` and `states` answer is never kept, only compared. After the write in `prepareCase` (the ids, the word on ties) all is worked out anew, so its second composing and what is shown at the end cost in full.
**Tradeoff:** the last look of `judgeCaseNow` finds the call's own answers where nothing was written since; that is by the same rule.
