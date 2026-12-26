# `fl22-k`: what norms, judgments and contracts read from an expunged document goes with it, and the record lets it

The flaw notices `nk29qkpb8` (`substrate/norms`), `n6x6sw42v` (`substrate/judgments`), the second half of `nmk948zbq` (`substrate/contracts`), and `ng4zddcz1` (`kernel/record`), met whole.

## Met

- `substrate/norms`, `substrate/judgments`, `substrate/contracts`, in [`fl22-f.md`](fl22-f.md), "Owed by others".
- `kernel/record` (`ng4zddcz1`), in [`fl22-i.md`](fl22-i.md), "Owed by others": `wholeExpunging` tells the act that expunged the whole of a bundle's history, after a purge too, and `whenExpunged` of `kernel/passages` reads the act from it.
- `app/plane` (`nk29qkpb8`, `n6x6sw42v`, `nmk948zbq`): it calls the three packages' items at startup, so all of this runs in the program.

## Decided

- `substrate/norms`, `substrate/contracts`: wherever a passage of the document stood, its id alone stays, without extent, mark or date. Every read judges sight by that id, so each answers what it has answered since the document was deleted: a portion is unknown, never one that requires nothing; a bound is not stated or withheld; a part of a detail is withheld. No such answer moves, so nobody is told.
- `kernel/record`: `HistoryExpunging` takes either the versions and the ground or `follows`, the document whose expunging this one follows. The ground and the member are then read from the tombstone of that document's whole history; where none stands, or the call is neither a member's own nor the scheduler's, it is `expunging_unauthored`. The versions are those before the live one of which a text names the document: the record finds them, so no package takes, in a member's name, a version that had nothing to do with it. *Tradeoff:* a version that names the document by its id alone goes too, as one that an amendment from it was held in.
- `kernel/record`: the scheduler could write no version of a member's bundle: an authored one is `correction_unauthored`, and a mechanical one may change no file. `Revising` takes `follows` too: a mechanical write over a version that names a document so expunged may take something out of files, and beyond that change only its operation's fields. Nothing may be added or changed there (`src/removal.ts`), a name written twice in one JSON object included: of JSON, members and items may go, or `null` stand for a value; of any other text, words may go. So the version is written by the operation `take_expunged` of its package, in the scheduler's name, and reads as no member's. A revision sets off no cascade, so nothing is flagged. *Tradeoff:* the record holds the write to a document that was expunged and that the bundle names, and leaves to the owner which words of it were read there; and a text with words gone may say something else, which only the owner can know.
- `kernel/record`: `bundleHistory` still refuses a purged bundle, to a call with no member too, since `slice/question-keeping`, `slice/question-reading` and `slice/understanding` take that refusal for "never held, or purged".
- `substrate/norms`, `substrate/judgments`: a row of an append-only table goes by the hold's answer for the whole store and is added again. That gives it a new write order, by which norms, forces, relations and proceedings are listed, so each such row keeps the place it had in a new column, `place`. *Tradeoff:* any hold in the team keeps these from a removal as confidential (`5qbxm3`).
- `substrate/norms`: the day a relation takes effect and the day a norm is known in force through go with the passage they were read from. Nobody was shown them.
- `substrate/contracts`: the bundle is written anew with nothing added, so of a clause held before files said who held it, the holder can't be told once its history goes, and a search for a document no longer names that clause: so `clausesHeld` has it of any expunging. No store of this program holds such a clause (the session's reading).
- `substrate/judgments`: the number and the description of a facet's version go with the passage of its caption, since a member read them there; both are empty then, and the label is the forum's alone, until a member corrects the facet from another source. A version whose caption is in another document, or none, keeps its own. *Tradeoff:* the two were shown to every member until then, and nobody is told that they went: nothing rests on them.
- `substrate/norms`: where a passage of the document is a field of a list's member in a norm's detail, the whole member goes, since its other fields say what the passage does: a judgment's reporter citation with its volume, reporter and page. One entered with no passage stays. *Tradeoff:* a judgment is found no more by a citation that only the expunged text stated; its own citation, which a member gave it, stays.
- `substrate/norms`, `substrate/contracts`: of a norm or a contract whose bundle a purge took nothing is written anew; a norm's rows go as any other's.
- `substrate/norms`, `substrate/judgments`, `substrate/contracts`: none is given a scheduler at its start, so each registers its consumer by an item of its own, and each gives the feed that `whenExpunged` asks for of what goes by another hold than the document's.
- `substrate/norms`: the contract comes to 94,595 bytes, so that what other branches add to it stays under 100,000: the comments that few packages rest on say the same in fewer words, and it takes five of its own files whole (`import * as`), which changes no item.

## Read of others

A portion that lost its text is `portion_unknown` to every caller, as it has been since its document was deleted, so none of these answers otherwise than before.

- `slice/determinations`: `normThen` passes the refusal on when a determination is made or superseded, and one made before reads undetermined (`untold`); `normText` leaves out the passages, so a new row can't be cited from them.
- `slice/case-evidence`: it reads no portion; `normDocuments` leaves the document out.
- `slice/case-checks` (`claude/w13-case-checks`): `portionWords` answers `undefined`, "can't be read", and no words are quoted.

## Owed by others

- `app/plane`: `normsExpungedUnderHold`, `judgmentsExpungedUnderHold` and `contractsExpungedUnderHold` to `registerRemovedUnderHold`, once `slice/litigation-holds` has its code on `main`.

## For the canon

- `ja743p` is folded (change crrhar3as): one operation may do more, and only to remove. The code holds it to that, so its notices `nfmzvtbd3` (`kernel/record`) and `n6nye132s` (`kernel/record-declared`) are met here.

## Must act

- `kernel/record` `wholeExpunging` -> none: `kernel/passages` reads it here.
- `kernel/record-forms` `HistoryExpunging`, `ExpungingUnauthored`, `VersionUnknown`, `Revising` -> none: every caller there is gives the versions and a ground and no `follows`, and is answered as before.
- `kernel/record-declared` `MechanicalWriter`, `FieldsUndeclared` -> none: their comments alone changed, to tell of that exception.
- `kernel/record` * -> none: it passes the four on.
- `kernel/passages` `whenExpunged` -> none: it does what it promised of a document purged before its first run.
- `substrate/norms` `normsFollowExpunged` -> none: `app/plane` calls it here.
- `substrate/norms` `NormsUnderHold`, `normsExpungedUnderHold` -> `app/plane`: give the second to the package that keeps the holds, as above.
- `substrate/judgments` `judgmentsFollowExpunged` -> none: `app/plane` calls it here.
- `substrate/judgments` `JudgmentsUnderHold`, `judgmentsExpungedUnderHold` -> `app/plane`: as for norms.
- `substrate/contracts` `contractsFollowExpunged` -> none: `app/plane` calls it here.
- `substrate/contracts` `ContractsUnderHold`, `contractsExpungedUnderHold` -> `app/plane`: as for norms.
- `substrate/norms` `NORM_BUNDLE` -> none: a norm gets a version only when an expunged document's words are taken out of it.
- `substrate/norms` `NORMS_READINGS`, `startNorms`, `BesideNorms`, `registerBesideNorms`, `NormTaking`, `takeUpInNorms`, `relationToPropose` -> none: their comments say the same in fewer words.
- `substrate/judgments` `ProceedingFacet` -> none: its type is as it was; `ui/subjects`, which alone shows the number and the description, opens its form with both empty and asks for them.
- `substrate/judgments` `ReporterCitation` -> none: a citation less is in the list.
- `substrate/judgments` `RegistrationRefused`, `JUDGMENTS_PACKAGE` -> none: the words name the scheduler's refusal and the further tables.
