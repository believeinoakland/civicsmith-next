# Verifying: putting a copy back whole, and who gets in first

23 December 2026, blind, on `claude/s-restore-owners` at `ba7d66c2`. The package's tests were not run again. Five probes of new behaviour were run in workerd, from `verify/` in the unit's scratch folder; what each printed is quoted.

## Findings

### V1, defect: a project's "no AI" is lost when a copy is put back
`packages/slice/ai-accounts/src/tables.ts:64` (`PROJECT_SETTING`), read at `src/settings.ts:115` and `:128`; the port report, line 20.

A project's keep-away is a row of `project_setting`, whose class is `never`. The team's own is in `team_setting`, which travels. In a copy put back the row is absent, and an absent row reads as `on: false`, so the assistant may read what the project kept from it. The checks a project requires go the same way. `readCopy` names the table as one that never leaves, but nothing says that a limit was lifted. The report says of `slice/ai-accounts` that nothing it holds back is something it can't do without.

Evidence: with a project kept away, `keepAwayReader` answers `{"team":false,"projects":["PROJ-2026-…"]}`; with the table empty, as a copy put back has it, `{"team":false,"projects":[]}`. (The probe emptied the table; it did not run a whole restoration.)

Breaks: `hjk254` (the assistant never reads material under a keep-away limit), `c93069`, group `g5djq7` ("must be able to rely on it"). One way: the keep-away and the required checks travel for administrators only, as the team's do; until then a project of a copy put back reads as kept away.

### V2, defect: bias throws in a copy put back that holds debts and no set
`packages/slice/bias/src/rebuild.ts:17`; the throw is `src/positions.ts:39`.

The key is drawn only where `bias_set` holds a row. A purge of the only set clears its rows, and leaves the debts, which name no bundle, and the key. An export then carries the debts, no set and no key. The rebuild draws none, and every later page or feed of debts throws, until somebody makes a set.

Evidence: two debts, the one set purged: the old copy answers both reads. After the copy is put back and `biasRebuild` run to its end: `debtsRaised: TypeError: bias: a row stands with no set ever made; biasDebts: TypeError: …`, with `bias_set=[]`, `position_key=[]`, 2 debts.

Breaks: `OwnerRebuild`'s promise (it "starts again what the owner … cannot do without"), and `biasRebuild`'s own. The case "a copy that holds no set is given no key" holds the wrong condition in place.

### V3, defect: a file cut in the new copy says its custody notes are empty, not that they were not carried
`packages/kernel/provenance/src/rows.ts:150`, `hopsWhole` (`custody: giver.custody ?? ""`), with `withholding` above it.

Where a file is cut, in the copy put back, from a record obtained in person before, `withholding` writes a `givers` row for the member's attestation with `custody` `null`. Reading it back turns that `null` into the empty text, which is how a hop with no custody notes reads. So `recordReceipt` answers one thing and `receiptsOf` another.

Evidence: the container's locator reads `{"locator":"in_hand","custody":null}`; the cut file's receipt as recorded, `custody: null` on both hops; the same receipt read, `custody: ""` on both.

Breaks: `InHandNotCarried` and the promise on `Receipt` ("says that its giver, its custody notes … were not carried"). The case in `readings.cases.ts` cuts only from a letter somebody gave, which has no attestation.

### V4, defect: administrators are told that the one let in first never got in
`packages/slice/restore/src/let-in.ts:67` and `:74`, `letInNoticesRun` (`isLast`).

`entered` is read only for the newest naming, since "only the last named here can have come in by one". That is not so: the founder gets in, steps down before another administrator has a password, and the operator may then name another. The founder's row turns from an instant to `null`.

Evidence, by the real ops: before, `[["fay","2026-12-29T09:30:00.000Z"]]`; after fay steps down and ann is named and gets in, `[["ann","2027-01-05T09:30:00.000Z"],["fay",null]]`.

Breaks: `9w0rm1` ("everyone who administers the team is told who was let in and when") and `LetInNotice.entered`, which is `null` only for one who has not entered, whose link another naming ended, or of an earlier copy.

### V5, gap: a copy that states no feed key has its positions given again
`packages/kernel/record/src/rebuild.ts:48` (`rebuildPlace`); the same for `receipt_count` and `removal_count` in `packages/kernel/provenance/src/tables.ts`, which has no rebuild.

The last numbers given now travel, but a copy taken by a build where these tables were `never` is still accepted: `readCopy` says `withheld`, and it is written. Counting then starts from 0 beside the rows put back, so a consumer that kept its place passes over new changes.

Evidence: three changes, the copy put back without its `feed_keys` rows, `recordRebuild` run, one more change: positions `1, 2, 3, 1`.

Breaks: `RECORD_PACKAGE` ("no position is given again"), and `OwnerRebuild` ("as the last number given of a count"). No release has been made, so only copies taken by earlier builds are touched. Either start each count past the greatest number held where none travelled, or refuse such a copy.

### V6, gap: that naming another administrator ends the first one's link is not shown
`packages/kernel/credentials/test/workers/first-entry.cases.ts`; the statement is `src/first-entry.ts:29-33`.

`letFirstIn` promises that naming "another administrator … ends the link before". The cases name fay again, and ann again once hers has lapsed; `let-in.cases.ts` names two people, but over a fake that keeps no link. Were the withdrawal narrowed to the member named, every case would pass and two people would hold a way in.

Breaks: `2nzkzj`'s other side, a promise of the contract that nothing proves. The new order of `removal_votes` and `owner_votes` (`seq`) is untried too: only `requests` is.

## Looked at and found sound
- Record: edges and `removed` in every scope and project; a purged bundle does not come back.
- Publication: a deleted edition gives nothing again, and its destruction goes on.
- Guides: every act was compared with the state it leaves. Time, network, public-read: read against their consumers.
- Entry: nobody but a present administrator is named; the claim is closed once a founder is held; the link and its notice are one commit; other classes are refused.
- Imported files: exported, checked, given back to their own store, and removed when a copy is given up.
- A restoration stopped between steps stays under way and is not opened.

## Already said by the builder, and not counted here
- `intake/capture` offers no rebuild, so `restoreUnready` refuses every restoration until it does.
- A cited record purged in the week the copy was taken may still have a line in that week's seal.
- A founder who still administers and can't be reached leaves nobody able to get in.
