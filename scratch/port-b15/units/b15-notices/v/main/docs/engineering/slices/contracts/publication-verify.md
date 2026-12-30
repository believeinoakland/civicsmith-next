# `slice/publication`: blind verification

22 December 2026, at `dcf8ea8`. A contract only, judged against the canon as it stood that day, the four standards groups, the contracts it uses, survey E and the task. 24 findings: 14 defect, 9 gap, 1 standard.

Evidence: reading, and one type probe (`tsc` over a scratch file, no emit) showing what the types admit and lack. No package test was run; there are none, as intended. Every citation's title was compared with the canon's: all match. The case's id carries no count, the edition's text is never changed by any function, and publishing is one commit: nothing was found against those three. The undecided matters the task names were not raised again.

Line numbers are of `packages/slice/publication/contract.ts` unless a file is named.

## Court orders

### V1 (defect)

**Where:** 491-496, 765-772, 984-985

It is not said whether an order on a document (`material`) reaches the words quoted from it. The signed text prints each cited passage's words, the document's title and its origin (`CitedPassage.quoted`, `Material` in `slice/case-document`). `ShownDocument` leaves the text whole unless an order withholds "a field" or the whole edition, and a `material` part is neither; `readPublishedFile` withholds "any file that holds a withheld part". So the same order lets `publishedEdition` answer `shown: "whole"` with the text and signature, while the signed text's own digest is refused. Either the sealed document's words stay public, or the two reads disagree.

**Breaks:** 0dzqr5

### V2 (defect)

**Where:** 490-496, 606-622, 692-695, 983-985

A sealed sentence stays readable elsewhere in the published record, and no read or refusal says so. A field is named in one edition only and an entry names one edition, so the same claim stays public in the next edition, in that edition's `previous.findings[].claim`, in a `new_edition` entry's `whatChanged`, and in every other case that names the finding. A finding's signed text is one file with one digest in all those cases (`writeFinding`), so it is refused there too, while those cases' pages still show the claim. The notes say an order hides a document in every case; they do not say that a field order does not. An order over a name printed in three editions also needs three entries, one after another, with the record half complying between them.

**Breaks:** 0dzqr5; task (court orders withheld wherever the thing is carried)

### V3 (defect)

**Where:** 134-150, 336-340, 353-354

After an order seals a title or a finding's claim, no lawful next edition can be published. `NextEdition.withheld` "must not be stated again". `PreviousEdition` must hold the title and each claim, and `edition_stale` refuses an edition whose statement of the one before "is not what was published". The owner must repeat the sealed words under a new signature or be refused. The notes list the missing form as `slice/case-document`'s to add, but not that this contract's own refusal shuts the case, and the contract says nothing of it.

**Breaks:** krb8v7, 0dzqr5; a promise no implementation can keep

### V4 (defect)

**Where:** 352-354, 395

`material_under_order` judges files only. An edition that states a withheld field again (a claim, a title, a sentence) is published, for good, though the package holds the words and the order, and its header (4) says what enters is verified again whatever the caller judged. The same holds for an entry whose `whatChanged`, `says` or `summary` repeats withheld words.

**Breaks:** 0dzqr5

### V5 (defect)

**Where:** 765-767, 783, 862, 1049

Digests confirm what is withheld. The signature is held back "since either would give or confirm what is withheld", yet `PublishedEdition.sha256` is given beside the partial facts. `writeCaseDocument` is deterministic, so a reader fills the gap with a guess, writes the text and compares digests. `FindingPublished.sha256` does the same for a claim answered `null`, and `PublishedEntry.sha256` for a withheld entry. Either the reason given for the signature is wrong or these digests are a leak. (A digest already copied cannot be recalled, which may be the answer; the contract must say it.)

**Breaks:** 0dzqr5; the contract's own reason at 766-767

### V6 (defect)

**Where:** 747-750

`Stamp` with `is: "withdrawn"` carries the withdrawal's `reason` in full. An order may withhold a docket entry (`part: "entry"`), and `docketOf` then refuses that entry's text, but every read that gives `EditionStanding` still prints the reason, and nothing says it is withheld there.

**Breaks:** 0dzqr5

### V7 (defect)

**Where:** 742-750, 1072-1090

A stamp or a move cannot name an order made on another case. The contract says an order on a document withholds it in every case that carries it. `Stamp.entry` is a bare number, and `Move`'s `ordered` gives its own `case` with an `entry`; for an edition of case B reached by an order on case A's docket, both read as entry n of B's docket, another entry or none. Shown by the type probe: neither has a field for the order's case (`Withholding.by` has). If instead B gets no stamp and no move, 1074-1075 ("one more for each edition it reaches") is false and B is reached without the stamp the canon requires. Neither is stated.

**Breaks:** 0dzqr5 ("the edition is stamped")

### V8 (defect)

**Where:** 9-10, 850-852, 857-869, 889-895

The header says two reads give what an order withholds. `findingAt` and `editionsOfFinding` do too: role, strength and digest, "given whatever an order withholds", with only an instruction to ask `standing` first. `restingDocuments` says nothing of orders at all. `packages/slice/publication/CLAUDE.md:27` repeats the claim of two. A builder of the public door who relies on it shows a sealed strength.

**Breaks:** 0dzqr5; the contract's own promise

### V9 (defect)

**Where:** 907-919, against 734

`editionsNaming` leaves out what an order withholds "as though the text did not say it". `Withholding` says "A withholding is always said". The answer also misleads its users: preparation is told an empty page means "nothing published names it", which is false here, and the owners of a case whose sealed part cites a changed document are never found to be told (`kmjrr7`).

**Breaks:** 0dzqr5 ("never silently"), kmjrr7

### V10 (gap)

**Where:** docs/engineering/slices/contracts/publication.md:68, 74

Question 1 asks whether a redaction reaches past editions and says the canon has no text on it. Two entries bear on it and are not named: `7jqj2r`, which carries the ruling K1493 it cites ("Past published editions stand and a later edition states the correction", a court order being one of the grounds of expunging), and step `rrece3` of the journey `9xa05k` ("The owner publishes the edition stamped with what was removed or sealed, and why"), where a new or restamped edition is part of complying. The contract cites `7jqj2r` itself. The question should be put with both beside `0dzqr5`, since the answer written into the contract may contradict a settled entry.

**Breaks:** 7jqj2r, rrece3; RULES.md 4

## What is verified, and what is taken on the caller's word

### V11 (defect)

**Where:** 266-268, 348-351, 367-388

`CarriedFile` is an unbranded plain value, and `publishEdition` waits for nothing, so it cannot ask the file store. A caller may give a digest never carried, or a wrong `bytes`; the type probe passes one made by hand with a size of -1. `files_differ` compares digests with the text only. The edition is then public for good with a file nobody can read, and the wrong size goes into the manifest and, through `partDigest`, into the part's digest that every checker recomputes. The contract does not say that a carried file is remembered by this package or that a value not made by it is refused.

**Breaks:** jc4gqp ("each stored only by a signed act it verifies again itself"), rjqgja, m6fqwb

### V12 (defect)

**Where:** 276-288, 677-726, 336-354

Files enter the published store before the refusals that can stop the act are judged. `edition_stale`, `finding_edition_differs`, `material_under_order`, `case_other_project`, `entry_stale`, `edition_unknown`, `quote_differs`, `order_unmatched` and `entry_final` are answered only by the commit. `carryFile` tells its caller to judge "everything else that could stop it, before the first file", and no function is offered to do it. An ordinary refusal so leaves evidence of a case never published, or a reply never listed, in a store `deleteFile` answers `files_stand` for. The header (7) says nothing private is ever given to it. Notes choice 3 admits the leftover for signing that stops, not for these. A judgment that writes nothing, or the same refusals at verification, would close all but the race.

**Breaks:** jc4gqp ("Nothing private is ever stored in it"), md8pv8

### V13 (defect)

**Where:** 212-216, 370-374, 697-701

Only ownership is asked again at the commit. The key's standing is asked once, before the files are carried, which may take long, and `publishEdition` and `appendDocketEntry` neither ask again nor say that they do not. A key revoked in between, as stolen, publishes irrevocably. The list of what the caller judges last (373) names consent and not the key.

**Breaks:** 0m1gtg, x05w58

### V14 (gap)

**Where:** 180-183, 327-331, 355-356

`delivered` and `signedAt` are the caller's word, shown to the public for good, and covered by no signature. `verifyEdition` holds both the call's context and the signer, so it could settle `delivered` itself. `signedAt` is refused only when in the future: one before the document's `preparedAt` or before the edition it follows is accepted. The header (5) says nothing is stored "but under a signed act", and notes line 64 calls a link "the one row no signature covers"; neither mentions these two.

**Breaks:** 2dg6xp, wbh9js; the contract's own promise

### V15 (gap)

**Where:** 124-132, 367-399

Nothing judges that the case's id was drawn by `drawCaseId`. A first edition under an id this instance never issued, one that carries a count included, is published, and no refusal code exists for it. "What enters is verified here again, whatever its caller judged" (4) does not hold for the one value the package itself issues.

**Breaks:** dcw5xt

## The docket

### V16 (defect)

**Where:** 600-616, 697-700

A withdrawal of "all" can withdraw an edition its signer never saw. The signed text says `edition: "all"`; which editions that is, is settled by when the entry lands ("each published until now"). If another owner publishes edition 3 after the signature and before the commit, edition 3 is withdrawn, and a withdrawal is never lifted. `entry_stale` looks only at the docket's last entry. A stranger holding the signed entry also cannot tell which editions it covers. The signed text should state the newest edition it means. The same holds for an order on "all".

**Breaks:** 4b2epr, yq38zd

### V17 (gap)

**Where:** 474-484, 515-598

`8z96g9` says every entry "has a captured copy with its origin". Entries of six kinds have no field for one (`receipt`, `new_edition`, `withdrawal`, `standing_granted`, `standing_withdrawn`, `take_back`), or, for `disclosure` and `outcome`, may give `null`. A `receipt` does not even state the digest of the reply it says came. `8ja28f` says an outside response is captured "with its grade and an independent archive copy": `EntryCapture` has no grade, and a `response` with `archived: null` is admitted (type probe). Some of these are sensible readings, but the contract cites both entries as met, and the notes neither state the departure nor ask.

**Breaks:** 8z96g9, 8ja28f

### V18 (gap)

**Where:** 612, 600-603, 522-576, 626-638

An entry's dates are not judged. `signing_in_future` exists for an edition; an entry dated 2099, or before its edition was published, is placed for good. `received` and `outcome.on` have no stated form at all, and the type probe admits "whenever". `EntryMalformed` does not say that a day must be a real one.

**Breaks:** 8z96g9 ("dated"; checks on form), xh1y8s

### V19 (gap)

**Where:** 581-589, 686-691

A grant of standing can be taken back by `take_back`, since `entry_final` covers only withdrawals, orders and other takings back. The canon makes a grant permanent for what its holder has submitted and gives its own way to end it, `standing_withdrawn`. What becomes of `from: {who: "holder", grant}` entries, and of a later one, when the grant was taken back is not said.

**Breaks:** ta9082

### V20 (gap)

**Where:** 1059-1068, 728-732

No read gives one docket entry. Stamps, `OrderRef`, `takenBack.by`, `Move` and `FilePlace.docket` all point to an entry by number, and `66req8` wants the stamp linked to the notice, but `docketOf` pages from the start by an opaque position. The public page of a withdrawn edition, and whoever acts on a move, must read the docket through to find it.

**Breaks:** 66req8; task ("the reads … the packages above need")

## Crossing, links and recovery

### V21 (gap)

**Where:** 187-198, 204-207

Only findings of the case have a signature of their own. A question deeper in the chain, cited as evidence, crosses under the case's signature alone; the finding above it signs only that question's id (`writeFinding`: "each leg's target"), not its claim or legs. A document or observation has none either. The canon says such material is "signed and delivered as that finding is" and that "each finding and each piece of evidence it rests on … stays its own signature, so a reader can still check any one finding on its own". The contract cites both entries. If the case's signature is meant to be enough for them, the notes should say so and ask.

**Breaks:** vby91z, 28se92, g3tgmx

### V22 (gap)

**Where:** 409-414, 426-446; docs/engineering/slices/contracts/publication.md:14, 64

The notes say a parent or a sibling is "the one thing the signed text can say is not published". The document says it in another place too: a disclosed contradiction's second side may be `{ notCarried: true }`, "perhaps a document's that it does not" carry. When that document is published, `eehfxf` and `zmshqf` make the reference a link, and `LinkAs` has no form for it (type probe). `dj60qc` may be read to keep it out for good; then that is the reason to give. The proposed fold would write the mistaken "only a parent or a sibling" into the canon. Also, `linkPublished` writes no `Move`, so a reader of the feed never learns of a link.

**Breaks:** eehfxf, zmshqf

### V23 (defect)

**Where:** 401-405

"One never armed is still found at the next start or request of the instance." The scheduler reconciles at a start and at a firing only; an ordinary request to a running instance asks no consumer's wake (`packages/kernel/scheduler/contract.ts`, `start` and `arm`). An edition published by a run that stops before `armCaseFiles` waits for a restart or another alarm. This package cannot keep the promise about a request.

**Breaks:** 9pt351; the contract of `kernel/scheduler`

## The notes

### V24 (standard)

**Where:** docs/engineering/slices/contracts/publication.md:27-41

The list of what a member would meet leaves out refusals the canon does not state: a docket entry overtaken by another must be written and signed again (`entry_stale`); an order cannot name a file or a sentence in all editions at once, and one that names a part the case lacks is refused (`order_unmatched`); an entry quoting a new edition must match it to the letter (`quote_differs`); withdrawing what is wholly withdrawn is refused (`already_withdrawn`); a holder of standing cannot have a public statement listed, only a response (`statement` admits the subject alone, though a grant "gives exactly the subject's rights", `ta9082`); a signed text naming another team is refused (`team_differs`).

**Breaks:** the task ("every refusal or limit"), RULES.md 4
