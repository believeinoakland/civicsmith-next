# Newest (26 December, 08:00 UTC, the lander's first pass). What follows below is older.
WAITS TO LAND: claude/w12-project-stances is not on main and has no pull request open. No code changed; HEAD is still 5842abd9d, pushed.
- 5842abd9d was read against the contract: nothing found.
- Main (f47c44fc8) merges without a conflict, tried without writing.
- pr.md is up to date but for the lines marked "LANDER:". Resolve or remove each.
- Also in the way, by files: pull request 850 (claude/w10-docket-family) changes app/plane compose.ts, own.ts, package.json and tsconfig.json, nine files of edge/words, slice/question-keeping/contract.ts, slice/question-reading/CLAUDE.md. If it is still open then, wait for it; else merge it in with main.
- `canon package-keys --check` names packages/slice/question-reading (came with the branches beneath). Look again after the merge; write it if it is still named.
- n2j59wvms (bringStances brings questions set aside) belongs to slice/project-stances' unit.
- After main: `pnpm install`, `pnpm check packages/edge/words packages/app/plane`, key lists, `canon merged --dry-run`, `canon notices --below`.

# Newest (26 December, after the second blind check). For whoever lands it. What follows below is older.
- The second blind check's four findings (V1 to V4) are mended in the commit after 146c19e0c: a look keeps what each event was of (`Settled` in src/acts.ts), `lookSeen` in src/flags.ts judges it, `clearSpent` clears the flag on a report whose question was purged, two comments. Two new cases in test/workers/flags.cases.ts.
- Contract: comments of `journalWords` and `ProjectJournalConsumer`. The rest below on landing still holds; `pnpm check packages/slice/project-journal` was run whole on that commit.

# Where it stands now (146c19e0c, pushed, 26 December 07:30 UTC). For whoever checks and lands it. What follows below is older.
WAITS TO LAND: claude/st-2 (6ffa40cbe; in it claude/w12-project-stances and claude/w11-reevaluation) must be on main first. No pull request opened.
- In it: claude/st-2, main at c57209ccf (853). The merges' conflicts are resolved; `pnpm install` done.
- **To be read blind:** 00924df02 (the stamp) and 86c16c6dd..146c19e0c (the rest of owed/st-1.md, and owed/bn-1.md). Not read by anybody yet. The design is in p19/stamp/design.md.
- New: src/consumer.ts (`project-journal-flags`), test/workers/flags.cases.ts; `scheduler` and `lastJoined` in ProjectJournalStart, both given by app/plane; `settled` in the act of a look; `recounts` to a claim's body.
- Checked: `pnpm check packages/slice/project-journal` passed whole on 146c19e0c. app/plane and edge/words were type-checked, and test/bound.test.ts of edge/words passed.
- **Still to run:** `pnpm check packages/edge/words packages/app/plane` (both changed here and by the merge), and `canon package-keys --check --since origin/main`.
- edge/words, after the merge: `refusal.fact.act` had gone from both sides and stands again; `thing_unknown` stood twice, and main's sentence stays.
- Both faults beneath are met: nap95d25e (847) and n26mb0d3c (847). The unit waits on no notice of a flaw any more.
- pr.md is older than this: add the flags told by sight, the consumer, the entities and the reminders, and take out what it says of the two faults.
- claude/w12-projects has claude/w12-project-journal only up to 00924df02: merge this one there. Its flagsOn and lookedAtFlag hand the stamp through already.

WAITS TO LAND: claude/w12-project-stances must be on main first (with claude/w11-reevaluation in it). No pull request opened.

# Where the lander left it (ee15118ca, pushed)
- The blind verifier's mends (7a16154ea) were read against the contract. One more fault was found and mended, with tests: setMilestone threw on a question dismissed by somebody who can't know that the project draws on it; tieToClaim named no item for a thing whose edge was severed; bringJournal leaves such a question out. `pnpm check packages/slice/project-journal` passed on that commit's files. Don't run it again unless main's merge touches the package.
- The pull request's description is written: /tmp/claude-0/s/053059964164/scratchpad/p18/wave12-pieces/w12-project-journal/pr.md. Bring its notices up to date ("LANDER:").
- Merging main (tried without writing, at 4cefa663a): one conflict, packages/edge/words/src/words/outside/refusals.ts, near line 357: keep both sides, `refusal.fact.milestone`, and `refusal.fact.progression` with `refusal.fact.entity`. Then `pnpm install`, `pnpm typecheck`, `pnpm check packages/edge/words` and `packages/app/plane` (both sides changed them), and `canon package-keys --check --since origin/main`.
- Two known faults lie beneath, as notices: nap95d25e (substrate/entities: no entity can be selected) and n26mb0d3c (kernel/authority: one who left twice). By step f the unit waits on them unless the coordinator says that item 533 lets it past. Neither is changed by any worktree seen.
- After the pull request has a number: canon notices-done n5431r6pq,njmekaycm,nsnvkcmt9 --by <number>.

# The builder's account before that
# w12-project-journal: slice/project-journal written whole, in two parts
Branch claude/w12-project-journal, pushed. In it: claude/w12-project-stances, main up to 836. The unit's page, /home/user/w12-project-journal/docs/engineering/slices/port/owed/w12-project-journal.md, has every decision with its tradeoff, what is owed and "Must act".

## Done
- Part 1: state, the acts and their one writer, tables, sight, the selection, milestones and reminders, status reports, flags.
- Part 2: interviews, shared notes, claims and their ties, withdrawing (accounts.ts, claim-table.ts); a member's own words (own-words.ts); ifTheyLeave (leaving.ts), remindersLeft; the two kinds of item (items.ts); every text by its act, asking and expunging (words.ts); the feed, what went under a hold, team texts, the timeline (told.ts); bringJournal (bringing.ts); readings and rebuild (copy.ts); selectedNow, milestonesNow (joined.ts). Nothing in contract.ts is left declared.
- app/plane: start, package, types, items, readings, rebuild, PROJECT_JOURNAL_TEAM_TEXTS to slice/find, projectsTimeline to substrate/time as `projects`. registerConfidential and registerOwnWordsChecker wait unfilled.
- edge/words: refusals, acts, items, codes, facts, the lane's kinds. slice/restore needs no line (its world starts none of the question family); its test passes.
- slice/answer-check took InterviewQuestion from here already.
- Checks passed, each once: slice/project-journal; app/plane, edge/words and slice/restore. Biome is clean.

## Mended on the way
- edge/words didn't compile since main came into this branch: `moved` and `refusal.fact.act` stood twice (slice/understanding's and slice/project-stances'). Each stands once here. Whoever lands claude/w12-project-stances meets the same when merging main: keep one of each, and add `moved: ["slice/project-stances", "slice/understanding"]` to SAME_CONDITION in test/read.ts, as here.

## Contract changes (Must act: none for each; `canon merged --dry-run` raises no notice)
- ProjectJournalStart: `whole` added; `demandKinds` taken out, since slice/projects judges the ground and nothing here asked it.
- Milestone.stands: `taken_off`. MilestoneCode: says which values come with each code.
- startProjectJournal's comment: `recounts` has no edge to the body a claim is about, which is a row the record knows no kind of.
- journalFlags, journalWords: `sourceWithheld`, from the branch before.

## Tests' tools
- tools/world: `finds: true` and `standsBehind: true` let a test start slice/find and slice/standing-acts by hand. tools/world-stances: `stepsOf` stands alone. ci reruns the tests that rest on them.

## Notices
- On slice/projects, to close by the pull request's number: n5431r6pq, njmekaycm, nsnvkcmt9 (ask nothing of the code). nn956x4st: this package's share is met; it stays open for slice/projects.
- Raised as flaws: on substrate/entities `startEntities` (nap95d25e: it registers no kind of row, so no entity can be selected, `emc1p6`, nor be an edge's target; changeSelection refuses one as thing_unknown until then); on kernel/authority `JoinedSinceReader` (n26mb0d3c: it can't tell of one who left twice, so remindersLeft tells of the same reminders again where nobody acted in the project in between).

## Decisions of part 2 worth knowing (the rest, and part 1's, on the page)
- An author who left and is back may withdraw what they gave. *Tradeoff:* the contract's "nobody does from then on" is read as while they are out.
- A claim withdrawn with its account can still be tied. A step deleted since is left out for whoever could see it, and counts as no look.
- Own words: positions count the caller's own alone, since the record gives none in a project where nothing else was written; the reason of their expunging is kept nowhere.
- Positions of journalExpungedUnderHold are instants, so none is given twice in a copy put back.
- bringJournal: a milestone keeps its random name, by which one brought once is known; what would wait for nothing, or is held no longer, is passed over. *Tradeoff:* NotBrought has no word for that, so the owner isn't told.
- The lane has a milestone where a question it is shown to wait for is about the entity asked for. ui/subjects still wants a name for the source `projects`; until then it says "from elsewhere".
- personsNamedIn may leave names unlooked for in a very long text; the act isn't refused for it, there being no code for that.

## Questions for Bob: none.

## For the lander
Merge main once claude/w12-project-stances is in; the tests of edge/words are needed again only if that merge touches its words. After the pull request has a number: canon notices-done n5431r6pq,njmekaycm,nsnvkcmt9 --by <number>.
