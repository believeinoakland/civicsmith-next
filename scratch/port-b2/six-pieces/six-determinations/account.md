# six-determinations: account, after part 5 of 5 (the last)

Branch claude/six-determinations, worktree /home/user/six-determinations. Every item of the contract is bound (89,425 bytes of 90,000). Merged in: origin/main at 839, and claude/w12-project-stances and claude/w11-reevaluation whole. **The landing waits for those two to be on main;** neither has a pull request yet. No case waits for missing code. The unit's page is docs/engineering/slices/port/owed/six-determinations.md; how the package is built, its tables of states and who answers each fact: packages/slice/determinations/CLAUDE.md.

**Checked, last on the merge with 839:** `pnpm check` of slice/determinations (103 s), app/plane and edge/words: passed. Before that two runs failed, on timeouts of the storage alone, while other units held the machine (load 26). slice/filings, counsel-packets, escalation, plans, action and success-records type-check. slice/restore's test wasn't changed or run: it lists the packages that rebuild a table, and this one rebuilds none.

**Done, by part**
1. Spine: tables, bundles, sight, words, spelling, the form of an act, positions, the feed written.
2. Standing: findings pinned, the act's day, the fall of a norm, what stirred, the stamp, reading.
3. Judging: determine, supersede, reevaluate, the comparisons.
4. Harm and cures, `breachEnded`.
5. src/listing (the list), consumer and copies, items, expunging, rebuild (with the readings), the feeds read (feed.ts), `consequenceOf`, `cureOf`, `determinationsOnFindings`, `outcomeStands` (for-above.ts). Tests: told, lists, removing. app/plane: start, package, readings, rebuild, team texts, work, items. edge/words: acts, one item, refusals, codes, facts.

**Changed by part 5 in earlier parts:** a comparison's words stand in a table of their own (`comparison_words`), so that who sent it stays when they are expunged; `cure_told` keeps how a cure stood when last told and took the place of `watchCuresBy`; a look's mark keeps when it was, and no place in the feeds (one in the cascades' feed reads in no other copy); a held finding whose case is published is kept as published; the field a refusal names is told as a code, with words. kernel/passages is a dependency.

**Contract changes (all parts; none must act):** `FindingAsked` accepted: `edition: number` (slice/filings passes it on); `openComparisons` answers `ComparisonShown`, new; comments alone of `determinationsExpungedUnderHold` and `consequencesOf`. Part 5 changed none. `canon merged --dry-run`: no contract notice.

**Left for others (on the page):** app/plane has a stand-in for `HeldCases` ("no case was ever prepared") until slice/case-preparation has code; a source of `registerRemovedUnderHold` once slice/litigation-holds has code; `determinationsForCases` and `registerOwnActs` are slice/success-records'.

**For the merge:** `moved` and the fact `act` had words in edge/words twice, once from main and once from w12; one of each is kept (w12's). Whoever lands w12 meets the same.

**Notices, to close by the pull request's number:** `np71q4whx`, `njqy49t7d` (this package's share), `nep6pe2ba`, `ndts44z8h`, `na7x9y2ym`, `nm3wfs70r`, `nypm2pjmx`, `nq9f05t57`, `nh8xqa8bv`, `n307xd1gf`. Not here: `nvw7c5mk3`, `nxkdzv5js` (slice/success-records), `nmv8bna9w` (slice/escalation).

**Technical decisions of part 5, each with its tradeoff (more on the page):**
- The consumer goes round all determinations when something moved by which any could fall, and once a day. A change that reaches one looks at all; a wake a day for a team that determined anything, none for others.
- That a document was captured anew is told by no feed given here, so the daily round asks it of each piece: a day at most until a page tells of it. A piece that can't be compared yet is asked again each day.
- "Not yet known to be published" lasts until the next round; the prepared case is never asked in turn.
- A To-do isn't shown to a member from whom every cause is withheld, nor to one whom a published case alone lets in: its codes are the causes. They read it on the page.
- By `finding` the list takes one of ours by its question and another team's by its edition here, since their own ids are never compared with ours.
- Why something was expunged can't itself be named to expunge (the contract: it can't be cut later).
- In a copy put back, what moved since a look is counted by when it did: what moved in the very millisecond of a look counts as before it.
- To link or end a cure alone is no change of the record's feed, so the weekly list of what members worked on (slice/network) doesn't show it. Every other act here does.
**Of the earlier parts:** on the page. Among them: words stand in the bundle's document too, so that a search finds them; a cure is no edge; a norm that the member can't see to be out of force is refused by the code alone; a person is harmed by the piece that names them alone; harm is said to have happened, so no period ends ahead.
**Gap:** nothing judges that a row's `requires` lies in the norm's own text, as the contract has no code for it (`rq3rct`; technical; recommended: it stays so, and a screen offers the norm's passages).
**Not proved through a real import:** the wiring of an accepted finding; its table is walked in test/findings.test.ts. The same of a prepared case: tests stand in for it.

**Questions for Bob:** none. **Faults found beneath:** none.
