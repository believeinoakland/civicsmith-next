# The contract of `slice/publication`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311; survey E §1, §2.3, §3-§5, §7). A contract only, type-checked; no code and no test. "Old" is the read-only repository.

## Choices, with tradeoffs

1. **Publishing is one commit.** The case, every finding, their signatures, the files' list and the case file's manifest land together, after all signatures were made in one confirmation (`28se92`). The survey had a commit for the case and one for each finding, so a case could be public with findings missing. *Cost:* one larger write.
2. **Verify, carry, commit.** Only `verifyEdition` and `verifyDocketEntry` make the values the other three take, so not even a file's bytes enter without a verified signature. The key's standing and the signer's ownership are asked here too. *Cost:* a run that is resumed verifies again.
3. **Files are carried before the commit.** They are never public until it. *Cost:* if signing stops for good in between, its files stay in the published store, named by nothing and beyond expunging (see "What others must change", `kernel/store`).
4. **The case file is fixed at the commit**, manifest and all, and only its ZIP archives are written later, by the consumer `case-files`. So a leg on an edition can name its manifest at once, and every file is served by digest from the first moment. *Cost:* the complete edition is written during the publishing call.
5. **No member's name is stored**, the store's own record of each commit included, which is attributed to the signing key. The record says whether the signer's own session delivered the act (`2dg6xp`); both names are `slice/case-signing`'s and `slice/docket`'s, in their scopes.
6. **An edition is not a bundle of `kernel/record`.** A purge clears bundles and their history names members. *Cost:* checks registered for bundles in the published scope never run (see `kernel/provenance`).
7. **Stamps are written by the entry that causes them**, never by a call of their own, so an entry and its stamp cannot disagree. This replaces the survey's `appendStamp`.
8. **Held references** (`eehfxf`): signing holds them; `linkPublished` adds only a parent or a sibling, the one thing the signed text can say is not published. A document published later is found by its digest, with nothing held. No new signature covers a link, and it changes neither text.
9. **A finding keeps one edition number for one version**, whichever case names it.
10. **A court order names parts by where they are, never by their words**, which would publish them. One function returns published bytes, and it alone withholds.
11. **An unsealing entry names the order it ends**, and may end any effect. Otherwise an order set aside on appeal could never be undone.
12. **The docket entry's format is here**, not in `slice/case-document`: publication verifies it, and import may read it here. *Cost:* a stranger's checker cannot read a docket until the format moves down.
13. **No op and no caller in any read.** Everything held is public; `slice/public-read` is the one door, for members and the assistant as well.
14. **Publication does not fill time's timeline slot**, as survey E §2.3 proposed. The timeline is read over entities, and a published document names people and bodies in words, not by the record's ids. Whoever knows what a question concerns fills it, from `editionsOfFinding` and `movesAfter`.
15. **Not carried from the old surface:** criteria rows, the published-work-of-a-member read, readers of the unsigned document, the review seams, `published_held_references`, court orders that withhold nothing when they redact.

## What a caller who may not see something is told

Nothing private is held, so there is nothing to hide. A case prepared, hidden, half signed or never made answers `edition_unknown` or `case_unknown` alike; a hidden project that published nothing gives the same empty page as an id that names none; a photo's original is `file_unknown`, like a file never seen.

## Refusals and limits a member would meet that the canon does not state

For the coordinator, in plain words.

1. **Someone else published first.** If another edition of the case came out after yours was prepared, or another case published a version of one of its findings, yours is refused. Prepare and sign it again.
2. **A finding must be signed with the same key as its case.** Two owners cannot share the signing of one edition.
3. **A document under a court order cannot be published again** in any case, or placed on a docket, until an entry ends that order.
4. **An order against one case hides that document in every case that carries it.** Its owner need not own the other cases. Readers are told which order it is.
5. **An order hides every file that holds what it names.** Sealing one sentence takes away the signed text, its signature, the complete edition and the archives; the page shows the rest, marked.
6. **The bytes are hidden, not destroyed.** Nothing in Civicsmith can destroy what was published.
7. **A court order's entry can't be taken back,** nor can an entry that takes another back. Only a later order's entry ends an order. (The canon says this of withdrawals alone.)
8. **A docket entry has a longest length** (`DOCKET_ENTRY_MAX`). *Recommend* 64 KB, set at the build. A reply itself is a captured copy and isn't bounded by it.
9. **An archive of a case can take a while to appear,** and never appears if one of its files is lost from the store. The case and its other files can still be read.
10. **An edition whose signing date is later than now is refused.**
11. **Every response on the docket carries a name.** One from somebody who gives none can't be listed publicly.

## What other packages must change or offer

| Package | What |
|---|---|
| `kernel/store` | A way to remove a published file that no edition or entry names, so a signing that failed leaves nothing behind. Today `deleteFile` answers `files_stand` for every one. Publication would call it, being the one that knows |
| `kernel/authority` | The reader of a project's owners (`BELOW.md`, survey D). Until it is given, every signature is refused `signer_not_owner` |
| `kernel/provenance` | `published_capture_stated` judges bundles in the published scope, and there will be none. Offer the same judgment to `slice/case-preparation`, or register it for the unsigned case in a project's scope |
| `intake/file-safety` | The same: survey A's check in the published scope would never run. `material_not_in_use`, in preparation, is the check |
| `slice/case-document` | `PreviousEdition` has no way to say that a claim or a title is withheld by a court order, so the next edition would print it again. The path form of `CaseMalformed`'s detail should be promised, since orders name fields by it. The archive's form (a ZIP with nothing compressed) belongs in the open specification |
| `slice/basis` | Nothing |
| `slice/case-signing` | Holds references, the signer and the deliverer; verifies and re-judges before carrying the first file; reads consent last, in the turn of the commit; arms the case files; links from `movesAfter` |
| `slice/case-preparation` | Asks `drawCaseId`, `nextEdition`, `findingEdition`; judges `edition_misstated` by `findingAt` and `unpublished_reference` by `editionsNaming`; never repeats what `nextEdition` says is withheld |
| `slice/docket` | Private names in replies, whether a grant was live, the required core, the warning, and that a reaction has an archived copy worth linking. A member files an outcome at once; it becomes public when an owner signs it (`x05w58`) |
| `slice/public-read` | Every public op, open to every class of caller; the feed and its fixed address; asks `standing` before it shows a role or a strength |
| `slice/inquiry`, `slice/understanding`, `slice/projects`, `slice/determinations` | Read `movesAfter` and raise re-evaluation in their own scopes, with the case as the source and `upstream_retraction` as the cause. One of them fills time's timeline slot |
| `slice/operations` | Its resting-sources slot is filled from `restingDocuments` |
| composition root | Gives the published files to publication alone, and organisations' `published` from `hasPublished` |

## Canon

- Cited while provisional: `3a0xv6`, `ddhejm`, `d6fmy1`. Of the undecided matters named in the task, the contract touches none: files no scanner can clear and a withheld source at grade D are judged before publication, and the grade is stored as given.
- Folds to make: `jc4gqp`, that a link is the one row no signature covers; `eehfxf` and `zmshqf`, that what can be held is a parent or a sibling, and evidence is found by its digest; a new entry for an order's reach (questions 1 to 3).

## Questions

1. **Does a redaction order hide the old edition's words?** (`0dzqr5`; what readers see.) An old ruling (K1493) left past editions as they were and redacted only the next. The canon now says an order "is complied with", and an edition still showing the words does not comply. *Recommend:* hide them, as written here. If the coordinator finds K1493 still governs, only the redact effect changes.
2. **Does an order reach the same document in other cases?** (`0dzqr5`; what readers see.) *Recommend:* yes. Serving the bytes from another page would defeat the order, and the reader is told why.
3. **How is an order that is later set aside undone?** (`0dzqr5`; what an owner can do.) The canon names only unsealing. *Recommend:* choice 11.
4. **Must one key sign the case and its findings?** (`g3tgmx`, `28se92`; technical.) *Recommend:* yes; one confirmation signs all.
5. **Should the docket entry's format move to `slice/case-document`?** (Technical.) *Recommend:* leave it until the checker is to read dockets.

Questions 1 to 3 change what is seen or done, so the coordinator should judge whether Bob's rulings settle them. The canon had no text on any of them that I found.
