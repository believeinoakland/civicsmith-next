# `w9-import-contracts`: the contracts of `slice/import-keeping`, `slice/import`, `slice/import-arrivals` and `slice/import-lens`, on paper

The papers are [`slice-import-keeping.ts`](../../splits/contracts/slice-import-keeping.ts), [`slice-import.ts`](../../splits/contracts/slice-import.ts), [`slice-import-arrivals.ts`](../../splits/contracts/slice-import-arrivals.ts) and [`slice-import-lens.ts`](../../splits/contracts/slice-import-lens.ts), made from the contract of `slice/import` as `main` had it at `e0ffd3c28`. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-import-keeping.ts` | 81,528 | 84,100 |
| `slice-import.ts` | 55,264 | 56,949 |
| `slice-import-arrivals.ts` | 47,357 | 49,227 |
| `slice-import-lens.ts` | 26,456 | 27,403 |

**Four pieces, where three were drawn.** Written whole as drawn, `slice/import` came to 109,161 bytes, about 112,300 bound: what `slice/import-arrivals` needs of it (files, keeping an edition, checks, keys and moves) takes some 30 KB where the drawing guessed 9, and what (c) of the task asks about 8. Leaving out what was said twice would not have brought it under 100,000. So the edition as it is held, with the one way to keep it, is a package of its own beneath: `slice/import-keeping`. It follows the cut of `slice/question-keeping` (wave 8). Each fact keeps one holder, and **no user moves:** three packages are given its handles, and everybody else finds each item where it was, passed on by `slice/import` (what they use of what went beneath; ops too). `importedDocument` stays an item of `slice/import`, by its own handle, for the edge; beneath, the family reads by `documentInHand`. Of today's exports only `importsResting` isn't passed on, since the root, its one user, starts `import-keeping` and has the handle it takes. Two other cuts were looked at and left: acceptances and flags in a package above (about 21 KB; the rest would still be near 90,000, every list of findings would need a slot, and `slice/determinations`, `case-preparation`, `filings` and `understanding` would move), and the file store alone beneath (about 5 KB).

What passes upward is one slot more: `slice/import` is told of each change beneath in its own commit (`registerImportsHeldTold`), and there writes the history and the feed, suspends what a check no longer supports, and has an act read the edition again. What an act above leaves for the consumers beneath starts by `armImportsHeld`, called once that act has committed.

`slice/import-keeping`, over 75,000 bytes bound, has two checkers, parted at the section "checking an edition"; the others have one each, `slice/import` too, where two were foreseen.

`main` has the 190 items of the drawing's list, none more and none fewer. Each stands in exactly one paper: 52 in `import-keeping`, 50 in `import`, 56 in `import-arrivals`, 32 in `import-lens`. 138 read as they did but for how a constant is declared, where lines break, and the title of today for `mtb4xp`; 52 are changed as said here. 95 are new. Against the drawing's assignment, `BringInto` goes down to `import-keeping`, since `keepEdition` takes it, and is passed on by `import-arrivals`; `NotAPublicPage` and `NotPublishedThere` go up to `import-arrivals`, which alone uses them; and the seven codes by which an edition goes nowhere are cut out of `BringingFailure` as `EditionUnplaced`, beside the judge that gives them. The papers were type-checked together with those of waves 4 to 8. What stands under "Met" holds on `main` once the piece's code has landed.

## Met

On paper, for the units that write the code to make true. The notices are closed by the pull request named with each, not by this one.

- `slice/import`, "Which case, team and edition a document came with, asked by the document" (p11-ui-document): `editionsOfDocument` of `slice/import`, under the caller's sight, with who accepted.
- `slice/import`, `slice/public-read`, "telling whoever would build on an edition what was taken from it" (`w5-publication-contracts.md`, `9gnsh8`), import's part: `PublisherStanding.taken` (`TakenFromEdition`), shown with every edition listed. It holds what entries deleted, with the reason, and what orders withhold, as the publisher's pages list it, so a member is told though nobody watches the docket. A withdrawal, or a deletion whole, that the pages alone list is told likewise (`PublisherStanding.listed`). Such a page is unsigned and moves nothing, and each place says so: `move` is `null`, `listed` stands apart from `withdrawn` and `deleted`, and `MaterialTaken` says whether an entry or the listing shows it, on findings and on what a case of this team's takes. `acceptImported` judges by `seen`, which what the pages newly say, and a key that stands otherwise, make stale (`publisher_read`), so they are told before they accept, and once.
- `PublisherMove`, `PublisherStanding` (`ruling-606.md`; notices `nwyam7e8z`, `nz2svs4qt`; `693q64`): a document deleted from an edition that stands is a move of its own (`document_deleted`), of one edition or all through a number, and marks none as deleted. What follows of it:
  - A finding that rested on the document says so (`ImportedFinding.taken`, `AcceptedWorkFacts.taken`), and `Weighed` and `readRerun` say how the edition stands with its publisher. Its mark, strength and acceptance change in nothing: the check is of the copy held here, which loses nothing.
  - An edition brought in since lacks the document (`NotCome`, `deleted_there`), which is a gap of its findings. An edition its publisher deleted whole ends its bringing in by the same code, no longer by `not_published_there`.
  - It is raised on acceptances and told by the feed to the members whose work rests on the edition, as for a withdrawal: the recommendation of `qd8st048v`, taken while Bob is away (item 494) though that question says the other option holds meanwhile, and asked of him as `qb8436jb9`. If he takes the second option, `acceptancesRaised` and `importChangesAfter` leave it out, and nothing else changes. It sets off no cascade, since the edition stands, as `slice/question-keeping` has it of this team's own.
  - *Decided:* that an order withholds a document at the publisher's is told where the edition is shown, and raises nothing: `pvj60k` names the entries that reach people's work, and an order may end. Asked in `qb8436jb9` too; if he wants it told, the same two lists take it in.
- The two new kinds of entry, `document_deletion` and `response_withdrawn`: `DocketEntryCode` has them by its type, `AcceptanceRaisedCode` has `document_deleted_by_publisher`.
- `slice/determinations` C3 (`determinations-build.md`): `movesOf` of `slice/import`, which waits for nothing.
- `AcceptedWorkFacts` and `acceptedFindings`, as `w8-inquiry-contracts.md` takes them: `reading: QuestionReading` in import's start, for `registerAcceptedFindings`; `restingOn` by its op, no handle. The words of a flag are what a case prints, and `Flag` says so. `slice/understanding` reads the cause `flagged` from the flags of `importedEdition` and `importedFindings`, each with `cleared`, once the feed tells of the edition.
- `acts: StandingActs` (`w7-operations-contracts.md`): in the start of `slice/import-arrivals` alone, for the pause.
- `gathering`, `reviewing`, `withholding` beside `capturing` (`w4-capture-contracts.md`): `gathering`, `withholding` and `capturing` in `import-keeping`, `capturing` in `import`, `reviewing` in `import-arrivals`.
- `case-checker.md`, its line on `slice/import`: as before; the progress of a check, and the checker's answer as it is, are `import-keeping`'s.
- Item 556 (`j69h1r`, notice `npf3wx2xw`): each piece says which of its tables travel; none is a source's, and none is sorted into `complete_copy_only`.
- `p16-refusal-facts.md`: `TextMalformed`, `FileOverLimit`, `FilesOverLimit`, `PieceMalformed`, `FilesIncomplete`, `BringingStanding`, `LegNotThere` and `StatementNotHeld` say which facts they tell. What names a finding still names it in `items`. `import-arrivals` passes on what fetch told with its refusal (`browser`, `askAgain`).
- *One document of an imported case that may not be held* (`ExpungedPlace`, `removeDocument`, `ImportedMaterial`; [606](../../../../harvest/rulings/606.md), `693q64`): it goes alone, filed or not, and the edition stays. Before, one that this team hadn't filed went with its whole edition. Nothing technical asks for that:
  - each file stands by itself in the store of imported cases, by its digest, and what each edition lacks of what its manifest lists is kept beside it, with why;
  - the signature is over the signed text, which states each document by its fingerprint, and the manifest lists it by its digest: neither holds the file, so both stay as they are. The checker answers `file_missing` of what isn't given, and judges the rest;
  - a file that several editions carry is held once, and goes from all of them. Here that is wanted: this isn't the deleting of an edition, where such a file goes only with the last;
  - a document that was filed already went alone, by withholding's feed. One that waits, is held back or came altered now goes in the same way, by `expungeImported` at `document`.

  The four grounds stay (`9vk4q9`): the two of `693q64` are for what this team published itself. `ImportedMaterial` says of each document on what ground, when and by whom, and the history has a line of the act for each edition; the check and the gaps say only that the file was removed here. Who removed one where it was filed is withholding's to tell.
- *Not touched: an edition whose own signed text holds the words.* It goes whole, as before, and waits for `q9v5vr4zg`, which is asked of the team's own published cases. If Bob's answer is to hold for an imported edition too, `at: "edition"` and `removeEdition` change with it. A table of a document given to a calculation is no document either, and goes with the edition alone.
- Expunging: three acts, `expungeImported`, `expungeDocketEntry` and `expungeAppliedWords`, each with its feed and `over`.
- What no design named, and the papers mend:
  - The hold on expunging a project's applied statement is asked of that project, no longer of the whole team: `5qbxm3` stops the confidential ground only where a hold covers the material.
  - How a key stands is worked out as it is read (`EntryKey`, `keyStands`), and written on no entry and no move.
  - How a check came out is kept once: a bringing in reads it by the turn it was given (`CheckTurn`) and says it is done only then.
  - What is being brought in and is known to hold a document since expunged goes from the store at once, whatever still marks it: a file by its path, an archive or a piece of one by what it carries (`keepCaseFiles`). One a member sent that nobody has opened yet is known to hold nothing; it goes as it is opened, before anything is taken out of it, or with its bringing in.
  - A reason the publisher's page gives is expunged by its entry's number, though the entry was never read (`expungeDocketEntry`), and an entry read after that is kept as expunged.
  - The words of an applied statement are expunged after it was taken off too, by its id.
  - An edition brought in beside a newer one says from the start that a newer is out.
  - Changed in their words alone for the above: `EntryKey` (a listed key that is revoked is `revoked`), `EditionMoved`, `NotPublishedThere`, `ApplicationUnknown`, and `NothingThere`, which no longer speaks of a project.

## Owed by others

- **No user changes for this family.** Listed again from `main`, source and tests apart:

  | User | In `src` or its contract | In tests |
  |---|---|---|
  | `slice/case-preparation`, `slice/determinations`, `slice/filings`, `slice/understanding` | `Importing` and three items of `slice/import`: no line changes | none |
  | `slice/projects`, then `slice/project-stances` | `ProjectsReader` of `slice/import-lens`: no line changes. Wave 12: `importReader` fills `registerProjects`, by the root; until then nobody does, as today | `test/contract-types.ts`: none |
  | `app/plane`, `edge/words` | below | none |

  No world of another package starts `slice/import`.
- `app/plane`: `startImportKeeping`, `startImport`, `startImportLens`, `startImportArrivals`, in that order; the files of imported cases to the first; `held` and `writing` to `import` and `import-arrivals`, `held` to `import-lens`, `within` of `startImport` to the two above; `IMPORT_ITEMS` bound for `IMPORT_ARRIVALS_PACKAGE`; `subjectNamed` to the lens; `importsStandingBehind(arrivals)` among the readers of what a watch's member leaves; `importsResting(held)` of `import-keeping` under `IMPORT_KEEPING_PACKAGE`; no `scheduler` to `import` and no `record` to `import-arrivals`; four packages and readings in the lists of `src/own.ts`. No reader given beneath changes: `importsResting` to `intake/withholding`, and the reader of accepted findings, which `startImport` registers itself.
- `edge/words`: three new acts, `editions_of_document`, `expunge_docket_entry`, `expunge_applied_words`; the place `document` of `expungeImported` and of the history, and what is said of one `removed`, with its ground; the codes `deleted_there`, `document_deleted_by_publisher`, `document_deleted`, the entries' two new kinds, and what is said of `taken` and of `listed`, by which of the two it is shown; the acts and codes of each piece under its own package. `publisher_read` needs no words: no member is told it.
- `ui/document`: names the team, the edition and who accepted it, from `editionsOfDocument`. When next opened.
- `slice/public-read`: `CasePage` gives which files were deleted and by which entry (`CaseFile.deleted`), as `w5-publication-contracts.md` has it, from which `deleted_there` comes.
- `slice/determinations`, contract alone: `movesOf` for what moved since a determination.
- `slice/litigation-holds` (`slice/action` today), by the root: three feeds in place of one, `importsExpungedUnderHold`, `entriesExpungedUnderHold`, `appliedExpungedUnderHold`. The last may name a project, so what it tells goes to those who may see the project.
- `slice/understanding`, then `slice/reevaluation`: the comments on `importChangesAfter` and `ACCEPTANCE_RAISED` name `slice/understanding`; wave 11 names `slice/reevaluation` there. A move `document_deleted` is told as a withdrawal is.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 9: **M** `import-keeping` with `import`, then `import-lens` and `import-arrivals`; one piece more; "Contract first": "all of `import-keeping`"; no job for users. "Canon entries": one new, for `import-keeping`. "How a split goes", point 4: "In that of `import`, `import-keeping` lands first, in one pull request with what `slice/import` then no longer keeps."
  - `splits/README.md`, the row of import: `import-keeping` 82 (84 bound), `import` 55 (57), `import-arrivals` 47 (49), `import-lens` 26 (27), measured on the contracts.
  - `splits/import.md`, at its head: "The contracts are in `contracts/`. The edition as it is held is a fourth piece beneath, `slice/import-keeping`, since `slice/import` came to 109 KB: what this page gives to `slice/import` of files, keeping, checking, keys and moves is there, and `slice/import` keeps acceptances, flags, the history, the feeds, and the reads that show them: see [`w9-import-contracts.md`](../port/owed/w9-import-contracts.md)."

## Owes

For whoever moves the code, by piece. The code stands in `packages/slice/import/src` and is cut, not written again; named here is what a promise needs that it doesn't do.

- `slice/import-keeping`, from `keeping`, `files`, `opening`, `zip`, `checking`, `gaps`, `gone`, `filing`, `findings`, `editions`, `placing`, `moves`, half of `keys` and the reads of `reads.ts` that show no acceptance or flag:
  - The marks of files: `putting` gains the act, the path, the size and `crc`, and whether it is kept; it stands for the four tables of the arrivals that `isNamed` asks today. `FileCome` gives neither size nor `crc`, since the mark has them. `forgetOne` looks for a document in the marks, by `bearing` of path and digest, where it walked `coming`; of an archive or a piece, in each file it `carries`. `keepCaseFiles` sets a mark's putting against when the document was expunged (`gone_file`).
  - `removeDocument` is today's `forgetOne` within its caller's transaction, by a document's fingerprint in place of its id: `import-file` calls the same code for one expunged where it was filed. The digests it goes by are the fingerprint, those of what each edition holds of it (an altered file's own too), of its text, and of each container listed under it. Today a container isn't among them, so one listed under another document as well stays, with the document in it; by the paper it goes, and the other document loses that container. An altered file is one of the document's by its path alone. `gone_file` keeps by whom, when and on what ground, and whether here, for `ImportedMaterial`.
  - `filedFrom` is the first half of today's, or for one document those filed of it from any edition: which are still held, and open to the whole team, `slice/import` asks capture, in the transaction that removes the edition and before it does.
  - `keepEdition` keeps `showNewer` as it is; `betterKeys` too.
  - `keepEdition` is today's `keepEdition` with the end of `keep` of `bringing.ts`: `placeOf` is asked in the transaction, and the rows of `coming` come as `files`. It skips a file whose mark is gone or that `isMarked`, and lists it as `removed_here`.
  - A turn counts the askings of one edition for good: `checking.asked` starts at 1 after each check today. It stands with the edition, and with the check that ended.
  - The columns `key` of `entry` and `move`, and `rekey`, go. `keys` keeps beside the last page read the last that was the named team's own. Where `rekey` found a move's key standing otherwise, by a page or by a check, and where `keepSaid` finds an edition's standing changed, it tells `publisher_read`, once for all it reaches. `keyStands` keeps the order of today's `keyStanding`.
  - `lists` and `last_whole` leave `docket` for a table here, never exported, with what orders withhold and entries deleted of each edition listed, and whether it stands. The reason of a stamp is kept there too; that one was expunged is kept, by its entry's number, in a table that travels, as `unsaid` does for `says`.
  - `finding` keeps which documents each finding and those beneath it rest on, taken from the signed text by `keepFacts`, for `taken`.
  - `move` gets `document_deleted`, with the document's fingerprint and the reach of a withdrawal. The words of moves stand in a table of its own.
  - It calls what it is told by, once, after its own rows, where it called `keepDone`, `tell`, `moved`, `settleAcceptances` and `keepUnderHold`. A check's `otherwise` is what `keepCheck` compares today.
- `slice/import`, from `acceptances`, `accepting`, `flags`, `telling`, `texts`, `expunge` and the rest of `reads.ts`:
  - The count `rev` stands in a table here, by edition. What is raised is `movesInHand` past the number an acceptance settled, of those that stand.
  - Expunging a document, in one transaction under one `askHold` of the whole store: `filedFrom` of it, then `removeDocument`. The history, the feeds and what is kept of the hold are written as it is told of `document_gone`, once for each edition, and not again by the act.
  - Expunging an edition, in one transaction under one `askHold` of the whole store: its own words and rows, then the lens's by the slot, then `removeEdition`; any refusal undoes all.
  - `editionsOfDocument` asks the record whether the call sees the document (`heldAndVisible`), then `editionsWith`.
  - `fileMaterials` and `expungeImported` call `armImportsHeld` where they armed.
- `slice/import-arrivals`, from `bringing`, `bringings`, `acting`, `asking`, `mandates`, `addresses`, `docket`, `watching`, `items` and the other half of `keys`:
  - `ENTRY_KINDS` gets `document_deletion` and `response_withdrawn`, `FINAL` the first; `moveOf` reads it as `document_deleted`.
  - A bringing in that was handed to a check keeps the turn, and its `done` is read by `checkOutcome`; `keepCheck` no longer writes it. Items say when from `ended.at`.
  - Each archive fetched is kept with the files its part has by the manifest; what a member sent with `carries` `null`, and again, with what it carries, by the first step that opens it. One that is then not kept is left out as an archive that never came: of a case fetched its files are asked for by themselves.
  - Its own scheduler hold arms `import-bring` and `import-dockets` alone, so `completeWith`, `stopBringing` and `checkAgain` call `armImportsHeld` too.
  - `expungeDocketEntry` answers `nothing_there` where neither it nor `forgetMove` finds anything.
  - A file its store answers as gone (`case_file_gone`) is one that was expunged meanwhile (`removed_here`).
  - A file its publisher deleted is asked for nowhere by itself, as one an order withholds isn't (`withheldFrom`).
  - It registers the kind `import` with provenance, which the receipts that `import-keeping` files name.
- `slice/import-lens`, from `weighing` and `rerunning`: reads by `editionInHand`, `findingsInHand` and `editionPage` within its transaction and by `documentInHand` before it. `expungeAppliedWords` asks the hold of the application's project, or of the whole store for one of the team's.
- Every expunging asks for the password (`asksPassword`, items 462 and 463): all three.
- The notices `nwyam7e8z`, `nz2svs4qt` and `npf3wx2xw` are closed by the first pull request below; if publication's second landing isn't in by then, the first two by the one that brings `document_deletion`.
- *The worlds.* On `main` only the package's own world starts import, by a file of some thousand lines, with a publisher (`test/workers/publisher.ts`, `case.ts`, `ours.ts`, `time.ts`). After the split four packages' tests need it, so what is beneath the family, and the publisher, become `tools/world-imported`, a package beside `tools/world`, which rests on none of the four: Turborepo refuses the circle. Each of the four starts its pieces on it by hand. A starter of the four themselves isn't worth it yet, since no other world starts them; the first that does, in wave 11, makes it.

**In what order, and in how many pull requests:** three, `main` whole after each, and no job for users before or after. The family needs what waves 4 to 8 bring (capture's pieces, `StandingActs`, the handle of `slice/question-reading`), and publication's second landing for `document_deletion`.

1. *`slice/import-keeping` with `slice/import`:* those two, `app/plane`, `edge/words` and `tools/world-imported`: five. Import takes the handles, passes on what went beneath, and still declares and holds the items of the two above, whose code then writes by `ImportsHeldWriter`; those keep passing them on. No slot but `registerImportsHeldTold` is needed yet. Three checkers: two for the first package, one for the second.
2. *`slice/import-lens`,* with `slice/import`, `app/plane` and `edge/words`: four. Its items leave import, which gets `ImportHold` and `registerWrittenOn`.
3. *`slice/import-arrivals`,* with the same three: four. Its items leave import, which gets `registerCaseWatched`, `noteAct` and `acceptancesRaised`. It may go before the second; then it brings `ImportHold`.

- **Asked of Bob:** `qb8436jb9` on `pvj60k`: that members whose work rests on an edition are told of a document deleted from it (which `qd8st048v`, still open, asks and recommends), and not of one that an order only withholds.

## For the canon

By the architecture role, once this has merged and before a piece lands.

- A new package entry beside `vesff0`, in `z5e3v3`, tier slices. Title: "`slice/import-keeping`: an imported case as it is held, and the one way to keep it". Why: "Together with `slice/import` it passes the size that a contract is held to." Body: "Each edition of another team's case that this team holds, read-only, with its files; what came of recreating its findings, and what each lacks; whose the edition is shown to be; and what its publisher has said and done since. It alone keeps an edition and records a publisher's move. It asks no publisher anything: `slice/import`, `slice/import-arrivals` and `slice/import-lens` alone are given its handles."
- `vesff0`, body: "Another team's case as this team stands to it: each edition held and how its findings recreated, as members read them; the importing team's reasoned act of accepting an edition, so that an accepted finding may support its own work; members' flags on another team's work; what was done to a case; and what is removed from it. The edition as it is kept is `slice/import-keeping`'s." Its title stands.
- `z2tgwv`, body: "Bringing another team's case in: the cases asked of a publisher, the files being sent, the watch on a publisher's docket with its entries, and what members are told of imported cases. The edition held and its check are `slice/import-keeping`'s, and its acceptances `slice/import`'s." Its last sentence goes.
- `yvtns2`, body: "An imported case under this team's own view: this team's statements applied to it, its results worked out again against the team's bar or a project's, and a project's own redoing of the work set beside the source's. The edition held is `slice/import-keeping`'s." Its last sentence goes.
- The keys that the three implement alike today, divided by which paper cites them or an entry under each:
  - `slice/import-keeping`: `ctgmk2`, `72gswq`, `d9hd76`, `pvj60k`, `t036mr`, `e7763z`, `hps4gm`, `5mwm51`; and, of `f5vcfd`, `4k6wt1`, `hb48e3` and `tzstsc`.
  - `slice/import`: `ctgmk2`, `pvj60k`, `c0y74n`, `f5vcfd`, `t036mr`, `962bct`, `e7763z`, `nzqapm`, `renb8p`, `hps4gm`; and `6vd4ys` of `5mwm51`.
  - `slice/import-arrivals`: `ctgmk2`, `72gswq`, `d9hd76`, `pvj60k`, `nzqapm`, `5mwm51`; and `4k6wt1` of `f5vcfd`.
  - `slice/import-lens`: `p8cfbw`, `962bct`, `y1wem8`, `jkcfra`, `qgyxh3`; and `zp4ajy`, which no contract cites, and which is its rerun and its weighing by the open checker.
- `pvj60k` waits for `qd8st048v` and `qb8436jb9`. `mtb4xp`, `7jqj2r`, `9gnsh8`, `693q64`, `2tmbhk`, `d5kpaf`, `5qbxm3` and `j69h1r` hold as they are.

## Must act

- `slice/import` * -> none: no contract on `main` changes; the papers are documents.
