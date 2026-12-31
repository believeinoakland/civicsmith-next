# `slice/case-signing`: blind check of the contract

22 December 2026, branch `claude/contract-case-signing`, commit `8a02bdfe`. Judged against the canon, the contracts it rests on and its task. No test was run. Every citation's title was compared with the canon by script, and all match. Paths without a folder are in `packages/slice/case-signing/`.

| Id | Severity | Where | What |
|---|---|---|---|
| V1 | defect | `contract.ts:140-143` | A later case opened to the public can carry what tells of a source it withholds |
| V2 | defect | `contract.ts:437-441`, `:427-431` | A late or repeated cancel or move acts on another signing |
| V3 | defect | `contract.ts:404-405`, `:285-296`, `:415` | `file_being_destroyed` stops a signed edition for good, though it is meant to be waited for |
| V4 | defect | `contract.ts:355-356` | Promises to see every change since undone, which nothing below can |
| V5 | defect | `contract.ts:507-514` | Tells any joined member which things point to a withheld source |
| V6 | defect | `contract.ts:562-566` | Items that leave both by a named act and by the general "resolve" can't be declared |
| V7 | gap | `contract.ts:226-230`, `:359-360`, `:421-426` | A set time "the next day" can still tell the hour; the day isn't said to be by UTC |
| V8 | gap | `contract.ts:522-527` | A hold on a document or an action of the case isn't asked about |
| V9 | gap | `contract.ts:149-152` | The stake is promised after the commit, not in its turn, and a stake that can't be read is not provided for |
| V10 | gap | `contract.ts:331-342` | The deliverer is not given as a fact of its own |
| V11 | gap | `contract.ts:145-155` | No cost stated for either consumer, and no order for `held-references` |
| V12 | standard | `test/contract-types.ts:20-29` | The type test proves less than its comments say |
| V13 | standard | `test/contract-types.ts:55-59`, `:25-28` | Citations sit on helper declarations, not on the test |

## Defects

**V1. A later case opened to the public can carry what tells of a source it withholds.** `contract.ts:140-143`. The reader given to `slice/projects` judges by published editions alone: "where none withholds any, nothing does".
*Evidence.* Edition 1 is published and withholds no source. The next case withholds source S and is prepared with `opens: "public"`. `prepareCase` takes the thinking from `thinkingOf` (`packages/slice/projects/contract.ts:2324`), which asks `tellsOfSource`. By line 143 that answers `false` for everything: what nobody judged, and also what an owner judged `tells` against this very case. All of it stands in the signed text, and publishing can't be undone. It contradicts `judgeThinking` (`:492-493`), which says a judgment bears on what a case opened to the public carries, and that what nobody judged stays back. The notes (`case-signing.md:64`) see the missing argument, but say it blocks only "a first case", and say things stay back meanwhile. That holds only where nothing is published.
*Breaks* `98qhc1`, `hcfewr`, `yt47r5`.
*Fix.* Judge against the sources withheld by the case being composed as well as by published editions; let a judgment of `tells` always hold; until `slice/projects` passes the materials, answer `true` for what isn't judged; correct the notes' row.

**V2. A late or repeated cancel or move acts on another signing.** `contract.ts:437-441` and `:427-431`. Both name only the project and the preparation, and one preparation can be signed several times (`:308`; `case-signing.md`, structure 1).
*Evidence.* Signing 1 waits and is canceled. The case is signed again for Friday. The first cancel is delivered again, or a second owner acts from a page still showing signing 1: signing 2 is canceled and its signatures are cleared. Likewise two owners who move the time at once: the later silently replaces the earlier. `signCase` is protected from this by `SigningRef`; these two are not, and `SigningShown` gives nothing by which to name a signing.
*Breaks* `343836`; `c4p7nt`.
*Fix.* Give each `SigningShown` a stamp of how it stands, take it in both acts, and refuse with `signing_moved`.

**V3. `file_being_destroyed` stops a signed edition for good.** `contract.ts:285-296`, `:415`, `:404-405`. It is in `EditionRefusal`, so it is a reason to stop. The rule for trying again covers only what "can't be asked or read", and a file being destroyed is neither.
*Evidence.* `packages/slice/publication/contract.ts`, at `FileBeingDestroyed`: "The act is cleared again shortly, and carries it anew." Harvest map §6 item 363: "A new edition that shares a file with one being destroyed waits". Here an edition whose set time falls in that interval is stopped and must be signed again, though nothing in it changed.
*Breaks* the promise of `slice/publication`; `rab5ae` (published if nothing has changed).
*Fix.* Name it among what is tried again, with `file_not_carried`, which a file destroyed under way gives at `readyEdition`.

**V4. Promises to see every change since undone.** `contract.ts:355-356`: "published only if nothing changed since it was signed, a change since undone included".
*Evidence.* `packages/slice/case-preparation/contract.ts`, at `HeldState`: "A change made and undone between two looks voids it too where the package that owns the thing tells of every change; of one that doesn't, a change is seen only if it stands at a look." This package has no other source, so no implementation can keep the promise.
*Breaks* the contract standard (`xh1y8s`): a promise that can't be kept.
*Fix.* Promise what `recheck` and the prepared case's state can tell, by reference to `HeldState`.

**V5. Tells any joined member which things point to a withheld source.** `contract.ts:507-514`. `thinkingJudged` answers `tells`, and by which owner, to every member who has joined.
*Evidence.* `judgeThinking` admits only an owner who may read all of the case. The read has no such limit. `slice/projects` withholds words that tell of a source only from those who take no part in the project (`registerOpened`), so a joined member reads the words. This read adds that those words identify the unnamed source, for any 200 ids at a time. The member may be one from whom the case itself is kept (`unseen`).
*Breaks* `yt47r5`; `98qhc1`.
*Fix.* Admit it to those `judgeThinking` admits.

**V6. Items that leave both by a named act and by the general "resolve" can't be declared.** `contract.ts:562-566`.
*Evidence.* `packages/kernel/notice/contract.ts:92`: a To-do's `resolves` is `readonly AnyOp[] | GeneralResolve`, one or the other; `:349`: "the general 'resolve' for a To-do whose kind names none". With `signCase` declared, an owner who decides not to sign what a colleague asked for can't put the item away, though the contract says so.
*Breaks* `z23afj`, and the contract of `kernel/notice`.
*Fix.* Choose one for each kind: the general "resolve", with `signCase` and `prepareCase` as options, does all that the text promises.

## Gaps

**V7. A set time "the next day" can still tell the hour.** `contract.ts:226-230` (`setTime`), `:421-426` (`movePublishing`), `:359-360`. The day an unnamed source's material came in is by UTC (`slice/case-document`'s `dayOf`; `CasePreparationStart` says it is never read in the team's zone). A set time is in the team's zone.
*Evidence, computed.* In Los Angeles, material comes in on 22 December at 17:00, which is 23 December 01:00 UTC. The owner follows the warning and sets "the next day", 23 December 08:00 local: 16:00 UTC on that same day by UTC. The page then shows that the material was in by that hour. Nothing in `ToSign`, `signCase` or `movePublishing` says that the time chosen falls on such a day, and `readPrepared`'s notice, which gives the day alone, can't know the time. `:359` also doesn't say that "its day" is by UTC; a day in the team's zone would differ from every other day in the case.
*Breaks* `tk2hrm` (the publisher is warned, and can set the edition to publish the next day).
*Fix.* Have `ToSign` give the earliest instant and local time after which no hour is told, or `SigningShown` say that the time chosen tells one, for a move too; say "by UTC (`dayOf`)" at `:359`.

**V8. A hold on a document or an action of the case isn't asked about.** `contract.ts:522-527`. `HoldsReader` takes a project and a case.
*Evidence.* `rtryvj`: "Nothing named in a hold is ... published on a schedule". `zvg7vw`: a hold may be placed on an action, an entry, a case or a project. A document held by name, and carried by a case set to publish, is published by schedule. `rab5ae` names only the case or its project, so the two entries differ in reach, and neither the contract nor the notes say which was followed.
*Breaks* `rtryvj`, or needs its reading recorded.
*Fix.* Let the reader be asked of what the case carries too, or list the narrower reading among the technical questions.

**V9. The stake is promised after the commit, not in its turn.** `contract.ts:149-152` puts showing it among what follows the published record.
*Evidence.* `packages/slice/projects/contract.ts`, at `showStake`: called "in the turn of a project's first publication, so that no reader meets the case without it". It can refuse with `stake_unread`, and by then the edition is public. Rule 1 of `CLAUDE.md` has it in the turn; the contract doesn't, and neither says what becomes of `stake_unread`.
*Breaks* `rhyyaf`, by the promise of `slice/projects`.
*Fix.* State in the contract that it is shown in the turn that publishes and tried again by the consumer where it couldn't be read; ask `slice/projects` for a way to know beforehand that it can be read.

**V10. The deliverer is not given as a fact of its own.** `contract.ts:331-342`. `SigningShown` has `by` alone, and a comment says that the deliverer is always the same. The session is only in an administrator's export.
*Evidence.* `2dg6xp`: "The record states both the signer and the session that delivered the act." `cg6zej` must show "signer and deliverer as two facts"; `5fwerh`: "recorded as two facts". A screen can't show the second from what this package answers.
*Fix.* Add who delivered it, as `slice/publication`'s `Delivered` does.

**V11. No cost stated for either consumer, and no order for `held-references`.** `contract.ts:145-155`. The package implements `d9hd76`.
*Evidence.* `aqe6nw`: "Each clock's cost is stated with it". `pnt2q9` and `n8zqgv` govern work beyond a batch. `case-publishing` has an order; `held-references` has none; neither says how often it wakes while it tries again for up to 24 hours. None of the three entries is cited, though `slice/publication` cites the last two at its consumers and `slice/case-preparation` the first.
*Breaks* `aqe6nw`, `pnt2q9`, `n8zqgv`; `jjnbmj`.

## Standards

**V12. The type test proves less than its comments say.** `test/contract-types.ts:20-29`.
*Evidence.* `Same` is said to tell "whether two types are the same one", but tests only that each is assignable to the other. `eachSigned` compares the three top-level names, so a statement's own fields could stop matching its signature's while it still passes, against "every statement has its place among the signatures". `taken` assigns from `SignedEdition` to `Signatures`, the reverse of what the package does, so a field that `slice/publication` came to require would not fail it.
*Breaks* `2nzkzj`.
*Fix.* Check that `SignedEdition`'s fields are the text and what `Signatures` gives, and compare the fields of the entries.

**V13. Citations sit on helper declarations, not on the test.** `test/contract-types.ts:55-59` and `:25-28`. The comment and citation of `unexplained` stand above `declare const now`, and those of `taken` above `declare const signed`, so the extraction attaches them to the helpers.
*Breaks* `c5whws`, `n51h7f`.

## Looked at, and nothing found

- The signer: only a session of the owner who prepared the case, the password at every call, the key judged again at the commit, ownership and membership judged again at a set time.
- A signing that half happens: recorded, carried, then one commit; what follows is found from the published record. A repeated `signCase` is good once.
- What is signed is the text prepared, which never changes; a change of a member's credit voids it.
- Withdrawal asked last, in the turn that publishes. An edition superseded, withdrawn or deleted is `slice/publication`'s and `slice/docket`'s, and nothing here stands in the way.
- A stranger, and a member who hasn't joined, are answered alike for a hidden project.
- Nothing is brought from the old code: no old id, TODO or SQL.
- Changes asked of other packages, already in the notes and so not repeated: `SignedAct.signedAt` as a day, `AwayCredentials`, `attributionOf` for a member away.
