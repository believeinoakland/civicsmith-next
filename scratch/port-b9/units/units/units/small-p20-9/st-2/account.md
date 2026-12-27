# st-2: account
The words of a member's look at a flag are now found by the purged document that the look was on (`arfayn`). Branch claude/st-2, from claude/st-1, with origin/main (845) merged in once. Pushed; no pull request.

Done
- slice/question-keeping `movesOn` (src/acts.ts, beside `movesSeen`): of a question and instants, the ids that the acts which set off a cascade then were on (each target's ids, and what a leg's grade started from). No sight; for a removal alone.
- slice/question-reading `movesOn` (src/flag.ts): passes it on by its own handle.
- slice/project-stances `flagLookPurged` (src/flag-events.ts): whether a look's words are withheld from every member since a thing was purged. `named` (src/words.ts, under `askStanceWords`) finds by it.
- The like of the flaw, looked for in slice/project-stances: none. `looked_again` notes are shown to whoever sees the question, and all other texts are on the question, whose own id finds them.
- Tests: assertions added to two cases that were there (project-stances look-again.cases.ts, question-keeping writing.cases.ts). No new case. question-reading's pass-through is proven by the first.
- docs/engineering/slices/port/owed/st-2.md written; the bullet of st-1.md that told of this fault is taken out, since it is met.

Contract changes: three new items, no item changed. Users: none on main. `canon merged --dry-run` raises no notice for them; what it would raise (FlagStands, lookAtStanceFlag to slice/project-journal and slice/projects) is st-1's.
Contracts in bytes: project-stances 95,590 (limit 100,000), question-keeping 81,257, question-reading 81,853.
Notices taken: none. Open on slice/inquiry, not touched: nt8wx8g3m, ntfsvcyv1 (claude/bn-1 works there).

Decisions
- `flagLookPurged` is a contract item, which st-1.md did not foresee: slice/project-journal and slice/projects keep only the names a look settled, and the table that resolves them is slice/project-stances' own. Cost: some 900 bytes of a contract near its limit. Their writers are to be told (owed/st-2.md, "Owed by others").
- Only a look that nobody can be told of any more is found by the thing purged. One that others may still be told of stays unsaid to whoever may not, and its words are removed by its act.
- An asking reads every look of the project, each with its replayed events. Slower in a project with very many looks, but it is a rare act, and an index of documents by look would keep what a purge is to forget.
- Once the question itself was purged, only the question's id finds the words, since what its acts were on is purged with it. The contract says so.

Checks: `pnpm check` passed for each of the three packages, run one package at a time. Given all three at once it failed twice, and once for project-stances alone, each time only with "Durable Object storage operation exceeded timeout": the machine stood at a load of over 20 with other agents' work, and no assertion ever failed. The first run of all was killed for want of memory. After the first failure each failing file passed alone. Biome is clean.
Merging: no conflict with claude/bn-1; with claude/w10-docket-family only in packages/app/plane/src/compose.ts and own.ts, which this unit did not touch (claude/w11-reevaluation and claude/w12-project-stances did).

Questions for Bob: none. `arfayn` and the contract settle it.

Next: claude/w12-project-stances takes claude/st-2 (which has claude/st-1) in before it lands; nothing holds that landing from this fault any more.
