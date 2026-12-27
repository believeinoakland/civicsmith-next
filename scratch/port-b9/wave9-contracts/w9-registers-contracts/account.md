# w9-registers-contracts: account

Done, on paper alone; committed on `claude/w9-registers-contracts` in /home/user/w9-registers-contracts, not pushed.
- docs/engineering/slices/splits/contracts/: `found-register-files.ts` 17,349 bytes (18,116 bound, one checker), `slice-registers.ts` 87,181 (89,698 bound, two checkers, the halves part at the section "rows"), `slice-register-imports.ts` 70,610 (73,492 bound, one).
- docs/engineering/slices/port/owed/w9-registers-contracts.md: the unit's page, with everything below in full.
- Source: `main` at e0ffd3c28; 184 items as drawn, none more, none fewer. 110 unchanged, 71 changed with a reason, 2 re-exports, `rowsTakenFrom` gone; 75 new. Scripts and the reasons item by item: report.txt, plan-*.mjs, new-*.ts beside this file.
- Type-checked with the papers of waves 4 to 8 by tsc in the scratch folder: no error in any paper. No test was run: nothing under packages/ changed. Not done: a second reader. New names were compared with the contracts, papers and drawings of `main`, not with wave 9's other units.

Changed or new, for whom (no contract on `main` changes, so "Must act" is none):
- `found/register-files` (new): `partText`, `readStretch`, `rowCutter`, `headingReads`, `addressSaid`, `writeLine`. Users: `slice/registers`; `slice/register-imports` for places and codes; later `found/row-changes`. `RegisterForm`, `PHONE_LEFT_OUT`, `ADDRESS_LEFT_OUT`, `AddressKept` are declared there and passed on by `slice/registers`.
- `slice/registers`, for `slice/register-imports`: the five promises, `registerRead`, `filterFor`, `openRegisterFile`, `arrivingRow`, `keptOf`, `rowsOfReading`, `noteRead`, `sourceFileOf`, `forgetNamedWords`, the slot `registerImportsSeen`; `keptFileOf` for content and `intake/text`.
- Seen by `ui/find`, `edge/words`: `Register.stated`, `Searched.unsearched`, `FileOrigin.address` nullable, `row_being_kept`, `older_file`, facts of nine refusals.
- Seen by the holds' package: `over` in `rowsRemovedUnderHold`, a line for each kept file; `registerWordsExpungedUnderHold`, new.

Notices met on paper, closed with the code: n5xgxk5p4, neef2n7at, nxtynbw0y, half of new10q472 and one of ndq3mkvfv by `slice/register-imports`; nrn5g6s3d, n2363re3q, n1h7danhm, nz270fskv, eight of ndq3mkvfv by `slice/registers`; the comma of new10q472 by `found/register-files`. Requirements nnzb0y2g2, nwjcac1yq, nbaka9n47: read, hold. ne3tezdp4: words for the fold.

Decisions, each with its tradeoff:
1. `slice/registers` isn't cut again. It was 95,092 bound; saying things once brought it under 90,000. Tradeoff: 302 bytes of room, by an estimated binding, so any addition forces a cut. The cut to make then is named in the page (registers there are, and named ones, beneath).
2. Where a record of a text ends is `found/register-files`' alone, and `found/row-changes` asks it. Tradeoff: that package, built in wave 8, is opened once more; until then there are two.
3. `markRows` joins the caller's transaction and refuses `compared_stale` where anything of the part moved. Tradeoff: a stretch is compared again for a change that didn't touch it.
4. `keepRows` writes first what it means to keep, with the rows put by. Tradeoff: a file's bytes are written twice.
5. While a file is being kept its rows can't be removed, and the register counts as held. Tradeoff: a member asks again some seconds later.
6. An older file is judged by what every member may know, and the caller's own imports. Tradeoff: a file older than one a hidden project read and found unchanged is taken; the next reading puts it right.
7. An expunged import takes only the plans it was begun by. Tradeoff: another member's plan with the same filter stands until its week is over.
8. A removal under a hold is told once for each kept file. Tradeoff: several lines for one row.
9. An estimate is in no log of looks, like measuring; a count is. Tradeoff: an estimate that failed is recorded nowhere.
10. A change of an address read together with a change of the profiles isn't seen (design, A6).
11. A read cut at five failures in a row; an alert unread for two weeks starts anew. Figures of this unit.
12. Citations of entries that govern the whole package went to `CLAUDE.md` on six items, for size.

For the units that move the code:
- Pull request 1: `found/register-files` with `found/row-changes`. Pull request 2, the landing: `slice/registers`, `slice/register-imports`, `app/plane`, `edge/words`, `ui/find`. `main` whole after each. No job for users: only `app/plane` starts the two.
- New handle: `RegisterImports`, taken by `interestSource`, `registerInterestTurns`, `registerProjectFacts`, `standingBehind`, `registerImportsResting`. `Registers` keeps its name; `slice/case-preparation` keeps it.
- Tests' worlds: `slice/registers`' own loses following, standing acts, work and items; `slice/register-imports`' starts `slice/registers` by hand with `tools/world-following`. No starter is worth it.
- After waves 4 to 8 and pull request 403.
- Try first: filing under a meaning and finding it again after a stop (`keepRows`, 2).

Questions for Bob: none new. `q85w3kpdt` (older file refused) and `qdh5wvf52` (address stays in the log) stand open and are followed as recommended; his answers govern.
For the canon: a new entry for `found/register-files`; `12yhgm`, `s2v2jc` reworded; keys divided; `7senfn` lacks "the bringing in of a public register". Words in the page.
