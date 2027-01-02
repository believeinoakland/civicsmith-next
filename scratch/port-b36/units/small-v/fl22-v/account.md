# fl22-v: account

Committed on claude/sm-22-v and pushed; no pull request. All seven flaw notices are met. Design: /tmp/claude-0/s/033419828868/scratchpad/p19/small-v/fl22-v/design.md. Unit page: /home/user/sm-22-v/docs/engineering/slices/port/owed/fl22-v.md. Merged in: claude/sm-22-s with its mend (8038dd14f), origin/main, claude/sm-22-g2 (3f7d67e41, not on main yet). So this lands after both.

**Done.** Every read asks `keptFrom` of `intake/text`, of the places of the words it gives, leaves out what is kept, says `membersOnly`, and refuses `not_a_session` where nothing is left. A member, signed in or away, reads as before.
- intake/interpretation: `cellsIn` by cell; `contentOf` with the facts of the whole; `documentsNaming`; `statedReadings`, `openReadingProposals` (a run's own stay); `proposeReading`; `compareCaptures` without details. New `src/kept.ts`.
- slice/citing: `narrowerParts`.
- substrate/datasets: `readTable`, `tablesHeld`, `readDraw`, the roster source; `tableWhole` says `membersOnly`. `keptFrom` is handed on at the start by app/plane.
- slice/determinations: such a note stands in no bundle document. The consumer writes documents anew in its round (mechanical operation `renew_document`), and a round is owed once a norm of the kind that may be kept is declared or superseded.

**Also touched, one line each, for the required start field:** tools/world-analysis/src/start.ts and packages/substrate/analysis/test/workers/support.ts.

**The table gone through again.** Made from the declarations on this branch: `describeOp` over every contract.ts gave 376 ops that admit the assistant, a scan of the exports 458 functions with a call's context; checked from the other end by every use of the items that give a document's words. Limits: I judged most by name, purpose and answer type, and opened the code only where words could come out. slice/action could not be imported (it misses an export of slice/action-keeping) and has no code. The function scan reads `export const` alone.
Not mended before, and found: the table reads of substrate/analysis (notice), rosters in substrate/organisations (notice), `resolutionsFor` of substrate/entities (fl22-s's notice nmsnp2n9k). Judged clean: `readPolicy` of slice/bias reads the caller's own text; `linksOf` and `repeatsOf` give addresses and ids; `flagForRedaction` compares no words; `readPassage` judges bounds alone; slice/following, follow-readings and operations keep only verdicts and kinds. Rows of registers and of followed versions were judged by reasoning, not by a rule in the code: they are public files, and a kept text is taken only by a member's own act.

**Contract changes and users.** All in "Must act", every line to none; `canon merged --dry-run` said no notice would be raised. Changed: the reads above, `ChangeShown`, `DatasetsStart`, `TableWhole`. New: `KeptReader`. Comment alone: `contentRead`, `documentsNaming`, `tableWhole`, `DETERMINATIONS_TEAM_TEXTS`. Bytes: interpretation 97,331, citing 80,723, datasets 78,793, determinations 90,250.

**Tests.** One case lengthened in each of the four packages, none added. `pnpm check` on the four and app/plane: 176 tasks, 0 failed. After claude/sm-22-g2 was merged again, slice/determinations alone: 142 tasks, 0 failed; app/plane was not run again after that merge. Dependents' tests were not run. The whole repository typechecks; biome is clean.

**Notices.** Taken, to close with the pull request: nbxr4md9s, nt6mkta8w, ncve2fek9, nzhc4csvx, nb58f9g8b, nx447cpvx, n21zcw8gs. Raised: substrate/analysis `readCalculation` (nh2xfqeqs); substrate/organisations `RosterNotReadCode` (n6zrg9fhd). Not taken, though on these packages: n3j4w5ps3 (datasets; expunged documents, Port #22's), and on determinations nvw7c5mk3, nmv8bna9w, nxkdzv5js, nscep1k0p; nn1h913mj is claude/sm-22-g2's. `canon notices --below` named 28 in the way.

**Technical decisions, each with its tradeoff.**
1. `documentsNaming` gives no flag, since one said on a match would confirm a guess, and one said wherever a kept text is held would read every document at each call. Its contract and its purpose to the assistant say so instead: the caller learns it from the description, not the answer.
2. At a kept place the assistant's proposal is taken only as the answer to a member's request on that document. A run that has such a request can still learn from refusals whether words stand there.
3. A reading whose words stand no more where they stood is withheld too, in a document with a kept text. More is withheld than need be.
4. A table is kept whole where any place it was declared from is, headings too; free rows of it are withheld with the rest.
5. The words that call data settled (`standingOfData`, `Table.standing`) are told as before, by fl22-s's decision on what a record states.
6. `contentRead` still gives all: slice/find filters it and says so, and could not if it came filtered.
7. A note on a row of a kept text is found by no search, a member's included; the page shows it. A document's earlier version stays in history, which no op gives.
8. The page still gives the assistant a note on a row of a norm that is not kept itself, though another standard's kept text lies in the same document; the search does not.

**Questions for Bob:** none.

**For whoever lands it.** Land after 883 and claude/sm-22-s. If either changes again, merge it and run slice/determinations again.
