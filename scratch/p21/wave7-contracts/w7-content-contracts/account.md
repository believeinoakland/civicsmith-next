# w7-content-contracts: account (branch claude/w7-content-contracts, 57bcb6ce9, committed and not pushed)

**Done.** The two papers and the unit's page, documents alone; nothing under packages/. Source: `slice/content`'s contract at 005108284, which has the drawing's 174 items, none more, none fewer.
- /home/user/w7-content-contracts/docs/engineering/slices/splits/contracts/slice-content.ts: 84,616 bytes formatted, 87,669 bound. Two checkers; 2,300 under the line for another cut.
- /home/user/w7-content-contracts/docs/engineering/slices/splits/contracts/slice-renditions.ts: 47,729, 49,191 bound. One checker.
- /home/user/w7-content-contracts/docs/engineering/slices/port/owed/w7-content-contracts.md: who changes what, how the code lands, words for the canon.

**Checked.** By script (compose.mjs beside this file): each item in exactly one paper (`RegistrationRefused` in both), 135 with their words unchanged but for the handle, each other change listed with its reason in changes.json. tsc over both papers with the papers of waves 4 to 6 and `kernel/ops` of claude/p16-refusal-facts: no error in either. The contracts of the twelve slices that use them compile; one source line of a user breaks (`slice/inquiry` src/judge.ts, `placed`). Citation titles match the canon. No test was run: none applies.

**New items, and who uses them**
- content: `placeInDocument` (under the call's sight, refuses a document out of use) and `materialHeld` with `MaterialHeld` (internal, no sight): renditions. `registerObservationForgetter`, `ObservationForgetter`, `ObservationForgetterRegistered`: slice/standing. `observationsChangedAfter`, `ObservationPosition`, `ObservationChanged`: slice/contradiction.
- renditions: `RENDITIONS_PACKAGE`, `RENDITIONS_READINGS`, `Renditions`, `RenditionsStart`, `startRenditions`, `forgetRenditions`: app/plane; the handle also slice/case-preparation. No rebuild. Consumer `renditions-copies`.

**Changed so that somebody must act** (no notice now; when the code lands)
- `ContentStart`: `text`, `reviewing`, `withholding` in; `derived`, `capturing`, `scheduler` out: app/plane and ten tests' worlds.
- `PlaceFinding` is `outside` and `facts` in place of `bounds`: slice/inquiry.
- `WordsAbsent` gains `not_read`: edge/words, for slice/contradiction too. `ContentShown` and `Content` gain `readInPart`; `Content` gains `earlierSince`; `PictureShown` and `Translated` gain `useLimit`: nobody must, ui/document and ui/find should show them.

**Notices.** Raised: `nnvqx8dy3` (flaw, `coverDocument`: rows written after a wait for a document expunged meanwhile; two like covers at once), seen in the code, not run. Met in the words, to be closed by the pull request with the code: `nc9mbjwqb`, `nef1zrp7e`, `n0fy78zga`, `nz4zhhww6`, `nnvqx8dy3`.

**Technical decisions, each with its tradeoff**
1. One new feed, for observations alone, beside `staleAfter`. Growing `staleAfter` would save some 500 bytes and change slice/inquiry's reader. No feed tells that a piece was made: nobody asks it.
2. A registration without a list of who must register, unlike `forgetters` of a document. A list would change every world once more; without it a forgotten registration isn't caught at startup.
3. A third promise to renditions, which the drawing lacks: whether an observation is still held. `carriageLapsed` has no call to ask with. It is one answer with the register's file and limit, so one function and not two.
4. `place_without_text` stays one code and tells `no_text` or `not_read` as a fact. A second code would change every op that passes it on; a reader of the code alone doesn't tell the two apart.
5. `readInPart` is asked anew for a piece of the current reading, and kept as it was for any other. It costs a question of intake/text for each piece shown; kept alone, it would go on saying "in part" after a picture was read.
6. A register's kept file gives no picture, no look for addresses and no copy: a whole file would pass by the rows held back. Nobody asks for these today.
7. A picture and a translation carry the limit of use. The door still serves a picture as bytes alone.
8. The seal's secret and the marks stay exported in both kinds of copy: neither names a source or opens an account, and without them no published copy could be shown to be of its original.
9. No starter for tests: three fields of `ContentStart` may be left out for a time, and the jobs of wave 6 that open the same worlds drop them. The contract on `main` has optional fields until the landing.
10. `complete_copy_only` isn't used. `observed` (`Relays`) and `attestation` might want it; they stay `exported` and are listed for whoever holds `qs50tj6m6`.
11. A passage smaller than a unit: the canon doesn't ask it, so the row in OWED.md stays.

**For whoever moves the code.** In the page, "Owes": files and tables by piece, the worlds first, then one landing (content, renditions, app/plane, edge/words, and slice/inquiry if its line hasn't gone ahead). Only app/plane and slice/case-preparation take the handle `renditions`; slice/assistant doesn't, though the drawing says so. No world but renditions' own starts it. It waits for wave 6 and for `RefusalFact`.

**A question for Bob, to be raised by whoever lands this** (on `4s7mpn`; no open question stands on it). *May a member confirm a passage against the page when Civicsmith read only part of what stands there?* Context: a page may have a stamp or a picture whose words nobody read. A member can confirm that the words Civicsmith has match the page, and a finding that cites them may then claim a B. The canon says what a confirmation covers, and nothing of words that are missing. Options: (1) allow it, and say beside the passage that more stands there than was read; cost: a reader may take the B for the whole passage. (2) Refuse it until all of it is read, or a smaller part is chosen; cost: many scans have a stamp, so members are stopped often for words nobody relies on. (3) Allow it, but let it raise nothing; cost: members confirm for no effect. Chosen: (1), since it confirms only the words given and the page says what is missing. To undo: one refusal in `attestText`. Do you agree, Bob?
