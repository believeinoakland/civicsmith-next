ds-1: done and committed as 7747c4b1d on claude/ds-1 (worktree /home/user/ds-1), from origin/main e8b4505f9. Not pushed, no pull request.

DONE
- substrate/obligations: obligationRests, beside obligationOf (src/reads.ts, src/handle.ts). What an obligation is seen by is listed once, in seenBy of src/held.ts; the new read and Outside.#named of src/resting.ts both ask it. dutiesOutside and dutiesResting answer as before.
- substrate/analysis: #named of src/documents.ts answers an event, an obligation, a norm and a member's account, each worked out once, under the call's own context. Slot registerAccountTest.
- app/plane: src/compose.ts fills the slot with parseId(OBSERVATION_ID, id).ok.
- CLAUDE.md of both packages. docs/engineering/slices/port/owed/ds-1.md is new; the n4ekap81t row of sp-6.md is gone, and with it the section "Owed by others", which held nothing else.
- Tests: one new case in substrate/obligations (resting.cases.ts); in substrate/analysis (resting.cases.ts) the two "in part" assertions now show the documents whole, and one new case. The frozen table of uses is now made of an event that a document states: heldUses' events are attested by testimony, so they rightly stay "in part". test/workers/support.ts gained a type for accounts, account() and statedEvent(), which hiddenEvent now uses.

CONTRACT CHANGES
- substrate/obligations: obligationRests is new. 78,838 bytes (limit 79,000).
- substrate/analysis: registerAccountTest is new; the comments of InputDocuments and gradeFactsOf changed, no type did. 77,774 bytes (limit 78,500).
- "canon merged --dry-run": "The merge would raise no contract notice." Users it lists of the changed comments: slice/inquiry, edge/words, ui/subjects.

CHECKS
- pnpm check of the three packages: 151 tasks passed, 0 failed. biome check clean on the three folders.

NOTICES
- Closes n4ekap81t.
- Not taken: nttt31fzc (reasons that begin with a web address, on substrate/analysis) is mended by claude/rw-3, which also changes that package's CLAUDE.md and contract, so expect a merge there. The flaw n2wrjj1pq and the contract notice nbfjwbfsj (bio-calc/2) name claude/fg-analysis as their job; the requirement notices there are the rule on figures (item 714). None is touched here. substrate/obligations has none open.
- nxmts7eb0 (slice/question-reading) bears on more legs from here on; ds-1.md says so in prose. On main that package has its contract and declarations but no code, so I read "on main by then" as "its code"; if it lands first, make that a "Must act" line.

DECISIONS
1. DEPARTS FROM THE TASK: obligationRests answers all: false also where a version's source is practice that cites no passage. The task named a dependency alone. The form lets practice cite nothing, and it is then only a member's statement, so "all" would have been a false claim. Cost: such an obligation reads undetermined on capture. The new part has no test of its own.
2. An event for which the call is shown no attestation is not told whole, rather than whole with no documents.
3. A norm in a set tells the documents of its text as the call sees it now; the threshold still reads the text kept when it was measured. The two can differ for one norm if its text changed since. The task asks for this.
4. An account must also be seen by the call (readBundle) before it is told, so the form test alone tells nothing hidden.
5. A matter's proceeding is not in "on": it is an entity, and the contract's comment says entities are left out.

QUESTIONS FOR BOB: none.

BEFORE LANDING: waits for claude/rw-3 and 778, as the task says.
