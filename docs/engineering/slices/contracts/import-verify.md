# `slice/import`: blind verification

22 December 2026, at `31fa93d6`. 31 findings: 13 defect, 16 gap, 2 standard. V1 to V4 matter most: they let another team's name stand over work nobody has shown to be theirs, or give a strength nobody published.

**Read.** The package's 12 keys and every entry `contract.ts` cites, the standards groups on coding, commenting and words (of the tests group, only its heading: there is no test to judge), `contract.ts` whole, the notes and the report. Of its dependencies: `tool/case-checker` nearly whole, and of the others the items used here. Of the old record: Bob's DEC-96 and DEC-112, and most of the old requirement `case-import`.

**Probes.** Two of my own: a type probe over what the contract's types admit, and a run of the checker over a case signed by a stranger with no keys compared. No package test was run. There is no `src/` and no test, as the mode intends, so Workers safety is judged only by what the contract passes in (a clock and randomness: yes; no state is exposed).

**Not raised.** No notice is open on the package. Beyond the canon keys, `zp4ajy` and `c0y74n` are open entries; the contract builds them as the notes say, and closing them is the coordinator's.

Line numbers are of `packages/slice/import/contract.ts`.

## V1 · defect

**Where:** 629-656, 893-917, 1537-1558

A case nobody has shown to be the named team's can be accepted and cited as that team's, and only the edition's own page says so. Where no published key was compared (`KeysUncompared`: nobody answered, or the page there is another team's), every finding still reads `recreated`. `acceptImported` neither refuses this nor asks the member to state it. `Acceptance`, `AcceptedWorkFacts` and `ImportChange` carry nothing of it, nor anything else in `FindingCheck.unconfirmed` (a revoked key; a leg on a third team's edition that was not checked). So a case of ours prints "rests on findings of <that team>" over a forgery and discloses nothing.

**Evidence.** Probe with `tool/case-checker`'s own fixtures: the sound case signed throughout by a stranger's key, `publishedKeys: null`, answers `recreated` for all three findings, with `key_not_compared` only among `unconfirmed`. Type probe: `AcceptedWorkFacts` has no such field. Fix: carry the signature's standing into the acceptance and `AcceptedWorkFacts`, and have the act state it (or refuse where the page is another team's).

**Breaks:** ba6par (shown as another team's once its signature is verified; trust through an intermediary only when disclosed); bdshj6; hy2tqr; p8cfbw

## V2 · defect

**Where:** 1107-1112, 1624-1625

A forger's key is given the best standing there is. `EntryKey` `of_an_edition` means only "one an edition held here was signed by". An edition is held whatever its check said, so a forged edition brought from files makes its signer's key `of_an_edition`, and later entries and withdrawals by that key are not marked `not_listed`. As worded, it is also any edition of any imported case, so another team's key qualifies.

**Evidence.** Nothing in `BringInto` (285-292) or `BringingFailure` requires the signature to hold or the key to be published before an edition is kept. Fix: an edition of this very case, whose signature holds and whose key the team's page listed.

**Breaks:** tsdy52; 16eptb; the contract's own rule 6 (CLAUDE.md)

## V3 · defect

**Where:** 434-440, 542-553, 650-655

With no address given, the publisher's keys are fetched from the address the case file itself gives. Whoever forges a case under a real team's slug also names the page that lists their key, and the check then reads `published`. `EditionShown.check.keys` gives only when the keys were read, not from where or that the address was the file's own word. The check of the page is by slug alone, which its owner writes.

**Evidence.** `tool/case-checker` `CheckOptions.publishedKeys`: "taken from its public page and never from the case file". `CaseDocument.team.address` is part of the signed text, so it is the signer's. Fix: say which address the keys came from and who gave it (the member, or the case itself), at the check and in the acceptance.

**Breaks:** bdshj6; tsdy52; ba6par

## V4 · defect

**Where:** 684-704, 706-714, 943-977, 1520-1528

A strength "as the edition published it" is promised for findings that have none. `importedFindings` also answers the findings beneath (`role: "beneath"`), with `published`, and `acceptImported` with `all` takes every finding that recreated, those included. A case document states a strength only for the findings that are members of the case. For one beneath there is only the checker's or `reweigh`'s own computation, so `acceptedFindings` would give, as "the strength the edition froze", a figure the edition never published, for a finding the other team did not publish as one.

**Evidence.** `CaseDocument.findings: CaseFinding[]` carries `strength`; `ChainFinding` does not. Probe: the fixture states strengths for `lease` and `dredging`, while the chain also has `gate` (`beneath`). Fix: `published` is `null` for one beneath, and it cannot be accepted, with a code saying so; or say plainly that the figure is recomputed.

**Breaks:** wv1dww ("applies to published findings only"); fbgt6k; hb48e3

## V5 · defect

**Where:** 983-1003

`withdrawAcceptance` takes no `seen` but answers a new one. If Ben flags the edition, or the docket brings a withdrawal, after Ann read it, and Ann then withdraws one acceptance, the `seen` she is given covers what nobody showed her. Her next `acceptImported` or `keepAcceptance` with it passes, though `EditionSeen` promises "nobody accepts what they were not shown".

**Evidence.** Lines 280-283 against 992. The same fault was found and corrected in `slice/inquiry` (`inquiry-verify.md` V3). Fix: answer no `seen`, or take one.

**Breaks:** 343836; contract 280-283

## V6 · defect

**Where:** 1084-1096, 1424-1433

The team-wide history tells of a hidden project's work. `ImportAct` has `did: "expunged"` with `what: ExpungedPlace["at"]`, which includes `applied`, and an applied statement may be a project's (`under`). Expunging one's reason would write, into a history every member and the assistant read, who did it, when, on what ground, and that a project had applied a statement to this edition. The doc comment says no act of a project's is among them; the type admits it.

**Evidence.** Type probe: `{ did: "expunged", what: "applied" }` is accepted. Fix: leave `applied` out of `what`, and say where a project's own expunging is told.

**Breaks:** yw3b6b; m3nb22; the contract's rule 7 (CLAUDE.md)

## V7 · defect

**Where:** 1159-1179

A withdrawal can read as taken back. `PublisherMove.takenBack` stands on both arms, so a later `take_back` naming a withdrawal would be shown as undoing it. A withdrawal is never lifted, and the docket's own format refuses such an entry when it is placed (`entry_final`). From another team's copy, possibly hostile or altered, it must be ignored, and the contract has no word for it: `EntryFault` has no such case and nothing says that it has no effect.

**Evidence.** `slice/publication` `EntryFinal`: "cannot be taken back: a withdrawal, a court order, …". Type probe: `{ happened: "withdrawn", takenBack: 7 }` is accepted. `yq38zd` is not cited. Fix: `takenBack` on `new_edition` alone, and state what a take-back of a final entry is shown as.

**Breaks:** yq38zd; 47afa3

## V8 · defect

**Where:** 1162, 1640-1647, 1560-1587

Nothing says what becomes of an acceptance when an entry that raised it is taken back. `ACCEPTANCE_RAISED` leaves only by `keepAcceptance` or `withdrawAcceptance`, so a To-do stands for a new edition its publisher has said was a mistake. `ImportChange` has no event for a taking back, so `slice/understanding`, which reads only this feed, never learns that what it raised no longer holds.

**Evidence.** `publisher_moved` is the only event of the publisher's; its `move.takenBack` is told only if the same move is written again, which is not promised.

**Breaks:** 5zc3q9; pvj60k; 6vd4ys

## V9 · defect

**Where:** 893-917, 1423-1428, 898-900, 1624-1625

An acceptance can stand on a finding recreated only in part whose gap nobody stated. It is suspended only when a later check says `did_not_recreate`. If a later check says `recreated_in_part` (a document expunged, the keys no longer comparable, a newer checker), it stays in force, nothing is raised to its member (`AcceptanceRaisedCode` has no such code), and `AcceptedWorkFacts.missing` pairs each gap with the member's words, which do not exist for this one.

**Evidence.** Lines 1427-1428 say so for an expunged document: "an acceptance given before stands". `AcceptedWork.recreated` and `missing` would then disagree in a published case. The notes list the harsher case (24) and not this one. Fix: raise it, and have `keepAcceptance` take the new gaps' words.

**Breaks:** hb48e3; q6r1jt; 4v8k5m

## V10 · defect

**Where:** 1586-1592

The cascade flags work that rests on another edition or another finding. Its source is the case (`IMPT-`), so the withdrawal of edition 1, or one member's withdrawal of one acceptance, sets the re-evaluation flag on every question citing any finding of any edition. The feed says which edition moved, but the flag is already on questions that nothing reached, and members must clear it. Nor is it said which of the record's causes is given for an acceptance withdrawn or suspended, or an expunging, none of which is plainly in the closed list.

**Evidence.** `kernel/record` `CascadeEvent.source` is an id alone; `cascade` flags every bundle with a live or severed edge to it. Notes, structure 2, names the cost but not that the canon forbids it. Fix: a row kind for each edition as the leg's edge target, or let the reader of the feed do the flagging.

**Breaks:** pvj60k ("Only a new edition or a withdrawal reaches the work that rests on it"); evhzgm; z5zsfd; aef3q8; Bob's DEC-96 (1)

## V11 · defect

**Where:** 1421-1467

Some words that may not be held can never be removed. `ExpungedPlace` has no place for a docket entry kept here (`EntrySeen.says`: a reaction's summary, a disclosure, a withdrawal's reason, a court order's text), a move's reason or `whatChanged`, what the publisher says of itself and its stake (`PublisherSays`), or a bringing in's file names. Expunging the edition does not reach them: the docket belongs to the case, whose watch and entries stay (1440), and the entries are team-wide reading.

**Evidence.** The list at 1429-1433 read against `EntrySeen`, `PublisherMove`, `PublisherSays`, `FileGiven`. `docketSeen` says every entry read here is answered, for good.

**Breaks:** 9vk4q9; etn4a5; 2tmbhk

## V12 · defect

**Where:** 1429-1433, 787-798

An applied statement can't be named for expunging. The place gives the finding, the leg and `under`, not the statement. One leg may have several statements applied by one side, each with its own reason (`AppliedHere.by`), so the act is ambiguous between them.

**Evidence.** Type probe: the place is complete with no statement. Fix: add `by: StatementRef`, or give an application an id.

**Breaks:** 9vk4q9; 97q32s

## V13 · defect

**Where:** 210-212 against 454-471, 1029-1035, 1243-1248

The promise that every authored op admits only a member who holds contribute is not kept by its own types. `addFile`, `putPiece`, `creditAcceptance` and `stopWatching` list no `CapabilityMissing`. A member who lost contribute either keeps writing files into the team's store, or is refused with a code no list has.

**Evidence.** Refusal lists of the four ops. Fix: add the code, or name the exceptions at `startImport` as `slice/inquiry` does.

**Breaks:** xh1y8s; 19f91f; the notes, point 1

## V14 · gap

**Where:** 740-752

Every file is filed as a document of the team's as having arrived in that team's published edition, whatever the check said. A forged case, one whose signature fails, and one whose publisher was never compared all fill the record with captures whose provenance states the named team as publisher. What an import inherits is the fact of publication, and here none was shown. Nobody chooses it: filing follows the check by itself, up to the whole of a very large case.

**Evidence.** "Each file that came whole is filed with capture once the edition is checked". `kernel/provenance` `ImportedEdition.publisher` is "as it names itself". Fix: file only where the signature holds by a key the team's page listed, or on a member's act, and state the standing in the provenance.

**Breaks:** t036mr; bdshj6; ba6par

## V15 · gap

**Where:** 285-292, 312-318, 571-576

A forged edition can take a true one's place in the case. `beside` asks only that team, case and neighboring text agree; it does not ask that the signature holds or the key is the team's. A forged edition 3 that quotes the true edition 2 lands beside it, the true edition 3 is then refused `edition_differs`, and the case's newest edition is the forgery. `importedEdition` with `null` answers it, and `displayName` is taken from it. The two are found to disagree only once somebody brings the true one `apart`.

**Evidence.** The conditions at 288-291 are complete as written. Fix: `beside` needs a signature that holds by a key of an edition there, or listed; anything else goes apart.

**Breaks:** ctgmk2; e7763z; e21jw9

## V16 · gap

**Where:** 1162-1179, 564-576, 1640-1645

Whether bringing in a newer edition raises the acceptance of the older one is not said. Moves are told as what a docket read brought. A team that never watched, and brings edition 2 in by hand, holds the revision and may be told nothing of its acceptance of edition 1. The reverse is not said either: that an edition whose signature fails raises nothing.

**Evidence.** `PublisherMove` speaks of "its docket entry or its own signed text"; no text ties `importFromAddress` or `openBringing` to `publisher_moved` or `raised`.

**Breaks:** 4k6wt1; 39qx6c; pvj60k

## V17 · gap

**Where:** 294-298, 306-318, 336-337, 477-503

A damaged copy can't be mended, by the words. The checker opens a case whose signed text is not the one the manifest lists, and one with altered files. Whether such an edition is kept is not said. If it is, the sound copy (same manifest, other text) is refused as `edition_differs` and must become a second project. For an altered file, `for: "missing"` and `completeWith` take only what the edition "lacks", else `nothing_missing` or `document_not_wanted`, though an altered file is held, as another.

**Evidence.** `OpenCaseFile.documentSha256`: "which are the manifest's or not"; `openCaseFile`: "a fresh copy mends a damaged part". Fix: refuse a text that is not the manifest's, and let `missing` cover what differs.

**Breaks:** q6r1jt; m6fqwb

## V18 · gap

**Where:** 407-411, 645-656, 726-742

Why a file never came is not told. An edition some of whose files a court order withholds "comes in with those missing", and no answer names the order. `ImportedMaterial` has one state, `not_here`, for "the case does not carry it" and "it did not come"; the check says `file_missing`. So a member reads a court order, a host that failed, or a file over this copy's own limit as a defect of the other team's case, and accepting it asks them to state a gap whose cause they were not told.

**Evidence.** `BringingWaits` and `BringingFailure` speak only of a whole bringing in; `done` has no list of what did not come. Fix: name, by file, what was withheld (with the `OrderRef`), unreachable or over a limit.

**Breaks:** 9wmqq4; 0dzqr5; q6r1jt

## V19 · gap

**Where:** 255-268, 333-335, 403-411

The bound of 1,000 files does not fit the way a case is brought in. Where an archive can't be had, files are fetched one by one, and a manifest may list 20,000. Whether `files_over_limit` then ends the import is not said. If it does, a large case whose archives are still being written can't be imported from its page, and the failure reads as the case's.

**Evidence.** `slice/case-document` `CASE_LIMITS.manifestFiles` is 20,000; "the most files one bringing in takes" makes no exception. The notes (37) give the limit without this effect. Fix: say that it bounds files a member sends.

**Breaks:** m6fqwb; 63h1kb; 9wmqq4

## V20 · gap

**Where:** 595-607, 640-662, 931-941

Some answers have no bound though another team decides their size. `EditionShown` holds every signature, difference, missing file and other copy of the case in one answer; `ImportedCase` holds every edition, and a page of 200 cases holds all of theirs; `AcceptanceGiven.left` lists every other finding. A hostile manifest of 20,000 files gives as many entries in one read, each time the page is opened. The paged reads beside them show the need was seen.

**Evidence.** `CaseCheck.signatures`, `differs`, `missing`, `otherCopies` are picked whole at 651. Fix: counts there, and a paged read for the lists.

**Breaks:** IMPORT_PAGE_MAX's own purpose (249-251); m6fqwb; the task (a very large hostile case)

## V21 · gap

**Where:** 1429-1467, 233, 754-755, 203-205

What each read answers of an expunged edition is not said: whether the case still lists it with a tombstone or it is `edition_not_held`, as one never held; what a rerun of it answers (`readRerun` has `text_lost`, which means a lost file, and no code for this); whether the same edition can be brought in again unwarned; and what the leg's edge resolves to once the only edition is gone, since `IMPORT_ID` is "held once an edition of the case is".

**Evidence.** Refusal lists of `importedEdition`, `importedFindings`, `readRerun`, `weighImported`; lines 203-205.

**Breaks:** d5kpaf; tnxf4b; aj9ta0

## V22 · gap

**Where:** 866-890, 936-977, 1046-1058, 1330-1336, 787-798

Which name of a finding an act takes is not said. An imported finding has two: the other team's question id (`ref.finding`, which a leg names) and its key in the document (`key`, which the checker, `StatementRef` and `OwnApplication` use). `acceptImported.findings`, `withdrawAcceptance.findings`, `flagImported.finding`, `pairFinding.finding`, `applyOwnStatement.finding`, `Flag.finding`, `AppliedHere.finding`, `Weighed.against` and `ImportChange.findings` are all plain `string`. A caller that guesses wrong gets `imported_finding_unknown`; a package above that matches a feed's findings to its legs by the wrong one misses the event.

**Evidence.** `ImportedFinding` (693-704) carries both. The type gives no help. Fix: a distinct type for each, named at every use.

**Breaks:** z4kz1j (ids have distinct types); xh1y8s

## V23 · gap

**Where:** 806-826, 831-846, 847-883

What happens to an application whose statement is no longer in force is not said. `reweigh` refuses a lens that applies a statement it neither keeps nor holds (`lens_does_not_fit`), and `weighImported` has no such code, so the application must be dropped silently or the read fails. Taking one off (`on: false`) is refused `statement_not_held` by the same words, so it could not be removed. Taking off what was never applied has no answer.

**Evidence.** `LensDoesNotFit` in `tool/case-checker` against the refusals at 843-844 and 870-882.

**Breaks:** e0bzrd; y1wem8; 8ghvb1

## V24 · gap

**Where:** 893-896, 946-948, 961

What the member checked may be left blank. Bob ruled that accepting "asks what was checked and records who, when and why" (DEC-96 (1)), and the old product, built to that ruling, refused a blank one (`IMPORT_ACCEPT_NO_REASON`). The notes (26) list this as the session's own choice, though it loosens a ruling of his.

**Evidence.** DEC-96, response 1; old requirement `case-import` R6. Fix: require it, or show where Bob allowed it.

**Breaks:** DEC-96 (1); qc8z3p; RULES.md preamble (Bob's rulings govern)

## V25 · gap

**Where:** 1022-1036, 899-901

The credit is not chosen at the act, and can become impossible to choose. It may be `null` at acceptance and changed at any later time, where the canon has it chosen at the act and recorded with it. Only the member who accepted may set it; once they have left with none chosen, no case resting on the finding can name a credit, and another member can't accept it (`accepted_already`) without first withdrawing the acceptance, which flags every question that rests on it.

**Evidence.** `AcceptedWork.accepted.by: Credit` is not nullable in the case document. Fix: ask it at the act, or default to `team`, and say what stands when the member has left.

**Breaks:** g7jv8z

## V26 · gap

**Where:** 1632-1634, 1606-1608, 340-349

A bringing in whose member has left waits where nobody is told. It pauses with `member_gone`, but the only item about it is `BRINGING_ENDED`, "told to that member alone", who is gone. `importsStandingBehind` tells whoever removes a member that it will pause, as a watch, yet no To-do for nobody appears, as it does for a watch (`DOCKET_WATCH_PAUSED`) and for a capture request.

**Evidence.** `waits_for_member` is a code of `BRINGING_ENDED` only. `intake/capture` `CAPTURE_ITEMS` raises a To-do for each request paused this way.

**Breaks:** zk9t2b; 0rc6yv

## V27 · gap

**Where:** 1192-1200, 1116-1134

A docket that comes back shorter reads as whole. If the publisher's copy, or another address put on the watch, lists fewer entries than were read before, there is no fault and no `DocketUnread`: the reading is `read`, with no new entry, and `lastWhole` moves on. That is "nothing changed" said of a docket that lost entries, or of an old copy that hides a withdrawal.

**Evidence.** `entry_replaced` covers another text under a number, not a missing number. Fix: a reason for a docket that lacks what it had.

**Breaks:** 72gswq; 5zc3q9

## V28 · gap

**Where:** 1634-1638

The first reading of a docket may put hundreds of items before a member. `DOCKET_ENTRY` is told "once for each entry of whatever kind", and nothing says that the entries already there when the watch was set are not each told.

**Evidence.** "An entry came on a watched docket" does not settle it; `newEntries` counts all of the first reading.

**Breaks:** pvj60k; 13278s

## V29 · gap

**Where:** 330-332, 636-656, 1537-1552

Two hostile or mistaken cases that name us are not provided for. (a) A case under our own slug that we never published: `case_is_ours` says a question rests on it "as a published case", which is false, and nobody learns that something was forged in our name. (b) A case that rests on our own published finding: our question can then rest on theirs, and so on itself. `restsOn` shows it on the page, but neither the acceptance nor `AcceptedWorkFacts` says so, and inquiry's own check against a question resting on itself can't see it.

**Evidence.** The one code at 330-332; `RestsOnEdition` appears only in `EditionShown.check`.

**Breaks:** 9wmqq4; wv1dww; a51ta6 (dependencies explicit); sbcvxz

## V30 · standard

**Where:** 306-338, 888-890, 1183-1192, 1457-1467, 1617-1629

Codes without their own declaration or meaning. `"nothing_there"` is a bare literal in `expungeImported` with no doc comment. `public_format_unknown`, `public_page_too_large`, `not_a_public_page` and `not_published_there` are written out twice, `files_over_limit` shares a comment with another code, and `file_over_limit` is both a literal and a type. The item codes (`watch_paused` beside `member_gone`; `address_gone`, `page_not_read`) are not told apart. `GapStated` is exported and used by nothing.

**Evidence.** Search of the file; `slice/inquiry` declares `NothingThere`, and `slice/public-read` declares the format codes, which could be imported.

**Breaks:** xh1y8s; 19f91f

## V31 · standard

**Where:** 1182

A comment holds words a member reads and restates the canon: 'It is shown as "could not read the publisher's docket"'. The citation beside it already says so, and the words are the edge's.

**Evidence.** Read. Every one of the file's citations was compared with the canon: all keys exist and all titles match. No TODO, old id, foreign SQL or process text was found.

**Breaks:** 253mer; 7e3qd3
