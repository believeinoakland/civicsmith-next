# w12-projects-contracts: account

**Done.** Branch claude/w12-projects-contracts, committed, not pushed, main merged in at c60ba8c92; documents alone: /home/user/w12-projects-contracts/docs/engineering/slices/splits/contracts/slice-project-stances.ts, slice-project-journal.ts, slice-projects.ts, and /home/user/w12-projects-contracts/docs/engineering/slices/port/owed/w12-projects-contracts.md. Source: slice/projects at 08e06de12, unchanged on main since. No pull request, nothing raised in the viewer, canon not folded. Wave 11's papers are on main (625); written to them as they stand there.

**Sizes, formatted / bound:** project-stances 82,004 / 83,838 (two checkers, parted at "a project and its questions"); project-journal 64,016 / 66,220 (one); projects 81,361 / 83,117 (two, parted at "progress and the gaps"). Bound is worked out by a script that writes the imports and ` = ...Impl`, not from real code. As drawn, project-stances was 88,581 / about 90,800, so the selection went to the journal, as ORDER.md and the drawing foresaw. No fourth paper.

**Checked.** By script in the scratch folder (s.mjs, j.mjs, p.mjs, build.mjs; `node build.mjs -c` lists every changed or new item with its reason): 219 items on main as in the drawing, each in one paper but the shared codes and the fifteen divided; citation titles agree with the canon; no new name is used by another contract or paper. The three papers type-check with every paper on main, and fit the fifteen slots their readers fill (use.ts). tsc's other errors are in files outside this unit, from the set-up of the scratch copy; I did not go through them. No test applies.

**New, contract first:** gate, ProjectGate, thingsSeen, openToAll, tellsOfSource (all packages above); registerLife, lifeOf (projects, journal); stancesNow, readingOf (journal, projects). For slice/projects alone, by two holds: the flags, words, expunging, emptiness, changes and bringing of each lower piece; selectedNow, milestonesNow, lastReport. A rebuild for each. stakeWatcher (kernel/authority's open slot).

**Changed for users:** none has code. conclude takes `limited` and `seen` and may refuse hunch_uncleared and question_over; lookedAgain takes `seen`; LookAgain.stamp, ProjectReading.idle, InstanceRead.discharged, OwnWords.kept.withheld, gapsOf's `adopted`, startFrom's `keptThere`, FlagShown's "milestones"; expungeFromProject takes acts or something purged. Handles and imports by package: the page's table.

**Notices met in the words** (closed by the code): stances: np0pkbn1t (its consumer), ntmdza55t, nw6w06rjn; projects: nbp0kcj25, nyj7mze7j, n54cfz117, nmy3fmpgq, ne8490zra (raised since, asks nothing); nn956x4st by all three.

**Decisions, with their tradeoffs**
- No limit is kept beside a reference: the record tells of bundles, and a row that is gone is told to nobody. *Tradeoff:* a member who saw it reads only that something is withheld.
- "Would tell of a source" keeps things from those a case let in, not from administrators who already see a discoverable project. *Tradeoff:* they see what the case withholds.
- conclude closes only causes it was shown. *Tradeoff:* another may still ask for a look.
- A statement whose lens moved still counts, as in question-keeping. *Tradeoff:* bias debt says so, not the letter.
- Reminders rest on joinedSince, so the journal has no consumer. *Tradeoff:* rows of those who left stay until read over.
- The bar and the milestones get bundles of their own (PBAR, PMILE). *Tradeoff:* two id kinds more.
- adoptedInto is shown by gapsOf. *Tradeoff:* one field more, for joined members alone.
- An id in a cite of own words is found by its form, not by filings' types. *Tradeoff:* a cite is left out whole.

**For who moves the code** (in full on the page)
- Beneath first: two sentences, in substrate/calendar (readInstance and instancesFor admit the scheduler; blocks project-gaps) and slice/operations (watchInvestigation keeps a watch the caller may not see; blocks C8). Neither contract says it today.
- Then the names (three packages as contracts alone, projects passing on seven types meanwhile); the users (determinations, escalation, filings, plans, case-signing); then project-stances, project-journal, projects, each by itself. Six pull requests, main whole after each. assistant, case-preparation and action move with their own contracts.
- New handles: plans takes ProjectStances and ProjectJournal for Projects; case-signing ProjectStances beside Projects; the four with a slot registerOpened of their own, and action, drop it for gate.
- No world of another package starts any piece today. tools/world-stances is worth making with the first landing.
- Sources of about 155 KB for the first and last pieces, by the drawing's estimate; each is written by two, parted where its checkers part.

**Questions for Bob,** each decided as recommended; whoever lands this raises it, ending "Do you agree, Bob?"
1. On `5qbxm3`: a member removes their own checked words, on a ground that goes on under a litigation hold. Is whoever placed the hold told? (a) No: the store's tombstone alone records it, and nothing tells that there were such words (`rdj7v6`). Cost: the placer can't object or ask. (b) Told that something was removed in that project, not what. Cost: only such words are missing from everything else, so it gives them away. (c) Such words can't be removed while a hold stands. Cost: what may not be held stays, against `9vk4q9`. *Chosen:* (a).
2. On `8q1yq0`: a project is begun from another. Is material that only the first project's members may see brought along? (a) No, and only the owner who begins it is told that something stayed. Cost: they add it again by hand where it is wanted. (b) Yes. Cost: every other member reads "something is withheld", a hint at a project they may not know of. (c) The owner chooses each time. Cost: one more question at each start, and a slip can't be taken back. *Chosen:* (a), for steps already decided with the design (C16).
