w9-import-keeping, part 4 of 4: the unit is complete, on claude/w9-import-keeping, pushed. No pull request opened. Nothing waits on another branch.

SIZES: slice/import-keeping's contract is 82,541 bytes. slice/import's is 116,177 (main: 127,565): over 100,000 until slice/import-lens (~26,000) and slice/import-arrivals (~47,000) leave it, which the contracts' page's order puts in the next two pull requests. The task's rule "past 100,000 it doesn't land" and that order disagree: the coordinator decides whether this lands so. Recommendation: it may, since it makes main's contract smaller and the order can't be kept otherwise.

DONE
- Parts 1 to 3: tools/world-imported; slice/import-keeping whole (editions, files and their marks, checks by turns, keys, moves, what pages only list, removing); slice/import on top of it, writing editions by ImportsHeldWriter alone.
- Part 4: origin/main merged (one conflict, the old world of slice/import; `organisations` given in tools/world-imported). app/plane: startImportKeeping before startImport, files of imported cases to the first, importsResting(held) under IMPORT_KEEPING_PACKAGE, lists of src/own.ts. edge/words: codes/slice-import-keeping.ts; what import passes on has its words there; the new acts, items, codes and facts; words of orders and whole deletions gone. Root lists: complete. Papers: slice-import-keeping.ts left its folder; slice-import.ts keeps only what is to come with lens and arrivals. The unit's page: docs/engineering/slices/port/owed/w9-import-keeping.md.
- Checks: pnpm check of the four packages passes on the last commit (import's test over tools/world-imported too), pnpm typecheck whole passes, biome clean on the changed folders, key lists as the canon says. edge/words' tests ran, since codes were added.

CONTRACT CHANGES beyond the papers
- import-keeping PageSaid.editions: Extract<PulledPage, {at: "docket"}>["editions"]. User: slice/import.
- import-keeping PageSaid.laterMissing (optional) and PublisherStanding.laterMissing: the publisher's own copy was put back and may lack something later. Asked by notice n2t864z4d, and the paper had no place for it. Users: slice/import (in step), edge/words (in step). Made in part 4, before any blind check: a checker reads it with the rest. One case in slice/import's docket.cases.ts.
- slice/import: registerProjects, ACCEPTANCE_RAISED, importChangesAfter name slice/projects and slice/understanding until waves 11 and 12.
- Must act: none; `canon merged --dry-run` says the merge raises no contract notice.

NOTICES to close with the pull request's number: nmee9kmve npf3wx2xw nwyam7e8z nz2svs4qt n202ymrgg ndy6ma76z n2t864z4d. Those on z2tgwv (14) and yvtns2 (13) came of the fold that divided the keys: left for the pull requests that give those packages their code. None closed yet.

TECHNICAL DECISIONS (tradeoffs)
1. Expungings are ordered by a count, not the clock; an upload taken up again after its mark was over counts as begun before every expunging (such a file may be asked for once more).
2. A mark ended by an expunging stays, marked gone; what an archive carries is kept once; that an edition lost a document stands with it.
3. An altered copy's digest counts as the document's unless a case lists it as something else.
4. Ground and hold are judged before anything is written; no stamp of an order is kept.
5. What a member sent is unpacked before the publisher's page is waited for (work done for a case that may be refused a place).
6. The order of cases and editions is that of the history's line brought_in (one more grouping for each page).
7. Which parts an archive holds is told by the smallest file of each part; one not openable alone is taken to hold all (it may be let go late; its documents are judged again as the edition is kept).
8. A bringing in's end is checkOutcome's, so a later check moves its time and counts.
9. Expunging an application's words again writes nothing (the second reason isn't kept).
10. An entry of a kind that goes with wave 10 is refused as entry_malformed; DocketEntryCode still has the two codes by its type, and they have no words, since no item says them.
11. laterMissing: a page that doesn't say (an older release, the team page) takes no place of one that did; null means no page said so.
12. edge/words: facts `index` and a numeric `leg` are said counted from one; application_unknown no longer says "or it was taken off", since expungeAppliedWords finds those.

FLAWS OF MAIN mended in moved code (parts 1 to 3): a large file whose digest is held was accepted unread; a broken-off upload was left behind; a size taken up again counts all; a newer edition known by its text gains what its entry says; the team's own document was filed twice; a file dropped while it was filed could be filed cut short; an original over capture's limit waited for ever; a check whose claim ran out could write twice; an entry read twice made two withdrawals; a new edition taken back and announced again made a second move.

TESTS taken out, all of court orders or whole deletions: in docket, a whole deletion, an entry withheld, a new edition taken back while withheld; in bringing, the two arms withheld_there and an edition deleted whole.

NEXT: the blind checks (two for import-keeping, parted at "checking an edition"; one for slice/import), then the pull request. Questions for Bob: none.
