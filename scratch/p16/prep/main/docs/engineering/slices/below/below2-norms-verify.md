# Blind check: below2-norms

Judged against the canon, the contracts and the task, by reading and by seven new probes in workerd (each run once; the packages' own tests were not rerun). Paths are under `packages/substrate/`. "Probed" means the behaviour was seen; "read" means it follows from the code.

## Defects

**V1. A search by days says a norm holds where the in-force read says it cannot be told.** `norms/src/find.ts:289`, `norms/src/inforce.ts:217-234` (`heldOver`).
`heldOver` judges the one version with `versionAt` and never reads the instrument's other versions, as `inForceOf` does. Probed: two versions of one instrument key both cover 2025-06-01. `findIn` with `on` that day answers both as holding (`undeterminedAt: false`), and a count would put both in `n`; `inForce` answers each `undetermined`, `versionsCover`. A cited entry whose text was found and superseded also differs: the search says undetermined, `inForce` says in force, by its successor. No test covers either.
Breaks: `9zvv73`; `openNorms`' promise ("it holds where the in-force read answers in force on any of them"); `zxxqde` (undetermined counted apart). The fix must also read the days on which another version begins or ends: over an instrument, "in force" is no longer one stretch.

**V2. `recordedAt` tells of a fact that rests on a passage the caller may not see.** `norms/src/find.ts:450-473` (`factsAt`), with `norms/src/facts.ts:739-759` (`factSeen`).
`factSeen` reads the fact's own row and not the passages and events its detail names (`DETAIL_NAMES`). Probed: a team-wide policy implements a law, citing public page 2, with a detail naming a passage of a document restricted to a project Bo does not see. For Bo, `recordedAtIn` at page 2 goes from no items to `[policy, page 2, "ann"]`. By reading, the same holds for a force's detail on a released policy, and for a relation's detail naming an unseen event.
Breaks: `v2aghh` (left out whole); `m3nb22` and `8vc2p7`; `openNorms`' promise that each such fact is answered "as the norm", which is left out whole. `find.cases.ts` tests only an unseen document asked for by name.

**V3. The new column of a merged table has no migration.** `judgments/src/declare.ts:47`.
`caption_undetermined INTEGER NOT NULL` was written into step 1's `CREATE TABLE` of the proceedings' facet table, which is merged on `main`. A step runs once, so a store that has run step 1 never gets the column, and every registration and correction there fails on insert. A new store is unaffected. `norms/src/tables.ts:214` shows the form: a step 2 that adds the column. No test runs against the previous shape. Read.
Breaks: `h6t7f0` (a forward-only migration, tested against the previous shape of the data).

**V4. A document revised while the record is waited for is cited on a version nobody judged.** `norms/src/cited.ts:27-38`, `norms/src/declare-norm.ts:511-517`.
After the wait only the use is asked again. The version `readPassage` judged is dropped, and `writeNorm` stores whichever version is live at the write in `text_versions`. Probed: a declaration names documents one and two; one is revised while two is judged, and its new version does not hold the passage. The norm is written with `placeUndetermined: []`; the same citation made afterwards is refused `passage_outside_document`.
Breaks: `CitationRefused`'s promise; `CLAUDE.md`'s "nothing that changed in the wait is missed". Compare the live version with the one judged, and judge again where they differ.

**V5. `recordedAt` can name someone other than who recorded the passage first.** `norms/src/find.ts:453-461, 497-502`.
The first found wins, in the order the tables are listed (portion, force, relation, ...), not in time. Probed: Bo writes a relation citing page 2; a day later Ann records a force citing it; the answer names Ann. The test ("who recorded it there first") passes only because its portion comes first in both orders.
Breaks: the function's own promise at `find.ts:475-476`, which its test states too.

**V6. A position made under one order is taken under another, and answers an empty last page.** `norms/src/find.ts:378-388, 367-375`.
`placeRead` checks only that the key is a text, a number or `null`; `first` then compares a text with a number, which is never true. Probed: three norms; the first page by `citation`, limit 1; its `next` given with the order `declared` answers `ok`, no items, `next: null`, so the caller is told there is nothing more. Refuse `position_malformed` where the position is not of the order asked, for instance by keeping the field and direction in it.
Breaks: `placeRead`'s own promise ("`null` where it is not one"); `t144kd` (no row on no page).

## Gaps

**V7. Of two members taking up one proposal that supersedes a norm, the second is not told it is adopted.** `norms/src/cited.ts:77-87`.
The second judgment runs before `takenUp` is asked, so the first member's own write refuses the second. Probed: the answers are `made` and `supersession_refused`, not `proposal_adopted`. Nothing is written twice; the code misleads. Ask `takenUp` before judging again. The existing test proposes a norm that supersedes nothing.
Breaks: `ProposalAdopted`'s meaning, `dt3xpm`.

**V8. A place not told is stated without its level or its reason.** `norms/contract.ts:531` (`PlaceUndetermined`), `judgments/contract.ts:241` (`captionPlaceUndetermined`).
`g89895`, cited on both, asks for one fixed shape: "undetermined, at which level, and why". Norms states a list of passages, and judgments a boolean, so there are two shapes and neither gives level or reason. `found/passages` has the words (`BoundLevel`, `BoundUnchecked`), but `kernel/record`'s `PassageReader` answers only `null`. Another package must change first (`kernel/record`); until then the contracts should say that level and reason are not told. Read.

**V9. A correction's malformed reason is judged after the record is asked.** `judgments/src/proceedings.ts`, `correctProceedingRun` (the `reason` line after `citedFacet`).
The reason is an argument, yet it is judged only after the wait, so a correction with a blank reason and a caption not in use is refused `document_not_in_use`. The core judges everything it can before it asks the record (`CitationRefused`'s comment), and judgments' other acts through it do the same. Read.

**V10. The ops' pages of norms are said to be unable to ask for a newer capture, and they could.** `norms/contract.ts:666-667`, `norms/src/reads.ts` (`normsInRun`, `versionsOfRun`).
Both are asynchronous, as `readNormRun` is, which asks through `withNewer`. Always answering `unread` there is honest under `pr6j14`, but `0vn2hx` says every read gives it, and the reason stated is not so. Either ask, or state the real reason (its cost for each passage of a page). Read.

## Checked, and sound

- Every act and proposal of the core that takes a passage, and `relateLaw`, `incorporate`, `recordImplements`, `recordOverride`, `linkJudgment`, `recordTreatment` and the two proceeding acts, ask the record; a held fact is answered after its document is withdrawn; with no passage or use reader registered, new citations are refused, and tests show it.
- Standards' adoption detail names portions, not passages, so nothing in it goes unjudged.
- A restricted policy, one released from hidden material, and a norm resting on an unseen event or detail change no page, count, position or order for a caller who may not see them. The position names only norms the caller may see, and the bound counts only those.
- A norm declared from an unseen inquiry, or superseded by an unseen norm, is not hidden for it.
- The focus reader is registered for the one team-wide bundle type here; policies' `member_account` comment names `slice/content`.
- No state is kept between requests, no promise is dropped, and the clock is passed in. No old ids, `TODO`s or foreign SQL were brought.
