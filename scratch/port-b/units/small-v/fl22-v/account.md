# fl22-v: account

Committed on claude/sm-22-v and pushed; no pull request. All eight flaw notices are met. Design: /tmp/claude-0/s/846595883562/scratchpad/p19/small-v/fl22-v/design.md. Unit page: /home/user/sm-22-v/docs/engineering/slices/port/owed/fl22-v.md. Merged in: claude/sm-22-s with its mend (8038dd14f), origin/main, claude/sm-22-g2 (3f7d67e41, not on main yet). So this lands after both.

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

**Notices.** Taken, to close with the pull request: n6zrg9fhd, nbxr4md9s, nt6mkta8w, ncve2fek9, nzhc4csvx, nb58f9g8b, nx447cpvx, n21zcw8gs. Raised: substrate/analysis `readCalculation` (nh2xfqeqs); substrate/organisations `RosterNotReadCode` (n6zrg9fhd, met here). Not taken, though on these packages: n3j4w5ps3 (datasets; expunged documents, Port #22's), and on determinations nvw7c5mk3, nmv8bna9w, nxkdzv5js, nscep1k0p; nn1h913mj is claude/sm-22-g2's. `canon notices --below` named 28 in the way.

**Technical decisions, each with its tradeoff.**
1. `documentsNaming` gives no flag, since one said on a match would confirm a guess, and one said wherever a kept text is held would read every document at each call. Its contract and its purpose to the assistant say so instead: the caller learns it from the description, not the answer.
2. At a kept place the assistant's proposal is taken only as the answer to a member's request on that document. A run that has such a request can still learn from refusals whether words stand there.
3. A reading whose words stand no more where they stood is withheld too, in a document with a kept text. More is withheld than need be.
4. A table is kept whole where any place it was declared from is, headings too; free rows of it are withheld with the rest. The words by which another document calls it settled are kept by themselves.
5. How settled data is said to be is told; the words that say so are `null` where kept (`standingOfData`, `Table.standing`). Money's facts written from a table take them whole (`ny5j1sk55`).
6. `contentRead` still gives all: slice/find filters it and says so, and could not if it came filtered.
7. A note on a row of a kept text is found by no search, a member's included; the page shows it. A document's earlier version stays in history, which no op gives.
8. The page still gives the assistant a note on a row of a norm that is not kept itself, though another standard's kept text lies in the same document; the search does not.

**Questions for Bob:** none.

**For whoever lands it.** 888, claude/sm-22-g2 and unit K (906) are in main, and main is merged in here.

**Found beside it, in code of 888 now on main, and not in a notice yet** (intake/text `keptFor`, `ofSameBytes`): a standard declared from one document is kept in another of the same bytes only while the first is held. Once the first is expunged, the other is no longer kept, and the assistant is given its words. Run in slice/determinations' world: a policy's document with the same bytes as `Harbour Code 4`'s; after `expungeDocument` of the latter the assistant reads the policy row's note, on the page and in the open comparison, which it was refused before. That case isn't in the tests.

**Second blind read** (/tmp/claude-0/s/846595883562/scratchpad/p19/small-v/blind2/findings.md). Four findings, all mended as proposed:
1. `rosterSource` answers every kept roster the call sees `members_only`, before units and day.
2. `isTableKept` goes by the places the table was declared from alone; `TableStanding` has `words` and `passage` `null`, `membersOnly`, where its passage is kept. `ui/subjects` reads one so.
3. `openComparisons` gives the comparison, the note `null`, `withheld: true`.
4. `documentsNaming` counts no document with kept words as passed.
The like of 1, found and mended: `cellsIn` refused a kept cell that holds something and answered an empty one; `narrowerParts` said `truncated` for a part it left out. Looked at and clean: `contentOf`, `statedReadings`, `openReadingProposals` (asked by a document), `compareCaptures`, `readTable`, `tablesHeld`, `readDraw`, a determination's page.
Places without an extent, since 906: no read here asks `keptFrom` of a norm's passage, so none has such a place.
The contract of slice/determinations was at 90,421 bytes, past its line of 90,000; it is under it again, by shorter comments alone.
With today's main merged in, `pnpm check` passed on intake/interpretation, slice/citing, substrate/datasets, slice/determinations, app/plane, edge/words, substrate/organisations, ui/subjects and substrate/analysis in one call: 197 tasks, none failed. `canon package-keys --check` is in step.
