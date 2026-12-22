# The contract of `slice/publication`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311; survey E §1, §2.3, §3-§5, §7). A contract only, type-checked; no code and no test. "Old" is the read-only repository.

## Choices, with tradeoffs

1. **Publishing is one commit.** The case, every finding, their signatures, the files' list and the case file's manifest land together, after all signatures were made in one confirmation (`28se92`). The survey had a commit for the case and one for each finding, so a case could be public with findings missing. *Cost:* one larger write.
2. **Verify, clear, carry, ready, commit.** Each step takes only what the one before made, so not even a file's bytes enter without a verified signature, nor for an act that would be refused as things stand. The last step before the commit asks the store for every file and its size, and asks the key's standing again; ownership is asked at the commit itself. *Cost:* a run that is resumed verifies again, and a key revoked in the moment between the last two steps still publishes, because the commit waits for nothing.
3. **Files are carried before the commit.** They are never public until it. *Cost:* if signing stops for good in between, or another act is published meanwhile and refuses this one, its files stay in the published store, named by nothing and beyond expunging (see "What others must change", `kernel/store`).
4. **The case file is fixed at the commit**, manifest and all, and only its ZIP archives are written later, by the consumer `case-files`. So a leg on an edition can name its manifest at once, and every file is served by digest from the first moment. *Cost:* the complete edition is written during the publishing call.
5. **No member's name is stored**, the store's own record of each commit included, which is attributed to the signing key. The record says whether the signer's own session delivered the act (`2dg6xp`); both names are `slice/case-signing`'s and `slice/docket`'s, in their scopes.
6. **An edition is not a bundle of `kernel/record`.** A purge clears bundles and their history names members. *Cost:* checks registered for bundles in the published scope never run (see `kernel/provenance`).
7. **Stamps are written by the entry that causes them**, never by a call of their own, so an entry and its stamp cannot disagree. This replaces the survey's `appendStamp`.
8. **Held references** (`eehfxf`): signing holds them; `linkPublished` adds only a parent or a sibling. The text can also say that a disclosed contradiction's second side is not carried. That side is never linked, though its document is published later: it is a disclosure and stays out (`dj60qc`). Each link gives a move in the feed. A document published later is found by its digest, with nothing held. No new signature covers a link, and it changes neither text.
9. **A finding keeps one edition number for one version**, whichever case names it.
10. **A court order names parts by where they are, never by their words**, which would publish them. What each part reaches is said once, on `OrderedPart`, and every read, file and refusal follows it. An order on a document reaches the words quoted from it. An order on a sentence reaches the same words wherever they are the whole of a field, in any edition, case or docket entry, so one entry is enough. *Cost:* the same thing in other words, or inside a longer sentence, is not found, and must be named as another part.
11. **An unsealing entry names the order it ends**, and may end any effect. Otherwise an order set aside on appeal could never be undone.
12. **The docket entry's format is here**, not in `slice/case-document`: publication verifies it, and import may read it here. *Cost:* a stranger's checker cannot read a docket until the format moves down.
13. **No op and no caller in any read.** Everything held is public; `slice/public-read` is the one door, for members and the assistant as well.
14. **Publication does not fill time's timeline slot**, as survey E §2.3 proposed. The timeline is read over entities, and a published document names people and bodies in words, not by the record's ids. Whoever knows what a question concerns fills it, from `editionsOfFinding` and `movesAfter`.
15. **A case under an order can still be revised.** Where the next edition must state the last one's title or claim and an order withholds it, it states `orderedWords` instead: fixed words saying that an order withholds them, and which. They belong in `slice/case-document` once it has a form for them.
16. **An entry on every edition says through which one.** So a signer never withdraws an edition they did not see, and a stranger can tell which are meant.
17. **Every finding of the chain, document and observation has its own signature** (`28se92`, `vby91z`), all made in the one confirmation. *Cost:* a large case has some hundreds of small signatures. The case file has no place yet for those of documents and of questions deeper in the chain, so `signaturesOf` gives them.
18. **Digests are given whatever an order withholds.** The next edition and the next docket entry state them inside signed texts, and by them a holder learns that an order withholds the file. *Cost:* someone who guesses the withheld words exactly can confirm the guess.
19. **When an act was signed and whether its signer's session delivered it are the caller's word**, under no signature. An act may be committed in a later run than the one that delivered it, so this package cannot settle it from the call. The signing instant is held between the preparation, the last edition and the present.
20. **Two departures in what a docket entry captures** (`8z96g9`, `8ja28f`; question 6). An entry that brings nothing from outside (a new edition, a withdrawal, standing, a taking back) has no other captured copy: its own signed text is what is captured. A receipt for a reply that names a private person gives neither digest nor origin, since either may point to the person. A response with no public archive copy is still listed, and says that there is none.
21. **Not carried from the old surface:** criteria rows, the published-work-of-a-member read, readers of the unsigned document, the review seams, `published_held_references`, court orders that withhold nothing when they redact.

## What a caller who may not see something is told

Nothing private is held, so there is nothing to hide. A case prepared, hidden, half signed or never made answers `edition_unknown` or `case_unknown` alike; a hidden project that published nothing gives the same empty page as an id that names none; a photo's original is `file_unknown`, like a file never seen.

## Refusals and limits a member would meet that the canon does not state

For the coordinator, in plain words.

1. **Someone else published first.** If another edition of the case came out, or a court order began or ended, after yours was prepared, or another case published a version of one of its findings, yours is refused. Prepare and sign it again.
2. **A finding must be signed with the same key as its case.** Two owners cannot share the signing of one edition.
3. **A document under a court order cannot be published again** in any case, or placed on a docket, until an entry ends that order.
4. **An order against one case hides that document, or that sentence, in every case that has it.** The one who enters it need not own the other cases. Each edition reached is stamped, and readers are told which order it is.
5. **An order hides every file that holds what it names.** Sealing one sentence takes away the signed text, the complete edition and the archives; the page shows the rest, marked.
6. **The bytes are hidden, not destroyed.** Nothing in Civicsmith can destroy what was published.
7. **A court order's entry can't be taken back,** nor can an entry that takes another back, or a grant of standing or its end. Only a later order's entry ends an order, and only withdrawing standing ends a grant. (The canon says this of withdrawals alone.)
8. **A docket entry has a longest length** (`DOCKET_ENTRY_MAX`). *Recommend* 64 KB, set at the build. A reply itself is a captured copy and isn't bounded by it.
9. **An archive of a case can take a while to appear,** and never appears if one of its files is lost from the store. The case and its other files can still be read.
10. **An edition whose signing date can't be right is refused:** later than now, before it was prepared, or before the last edition came out.
11. **Every response on the docket carries a name.** One from somebody who gives none can't be listed publicly.
12. **Words a court order withholds can't be published again,** in a new edition or on a docket, in the entry that names the order too. The refusal says where they are.
13. **Someone else placed a docket entry first.** Yours is written and signed again. The same holds when yours is about every edition and a new one has come out.
14. **An order that names something the case doesn't have is refused,** and so is one that ends a hold the earlier order never had.
15. **An entry that announces a new edition must quote its statement of what changed to the letter.**
16. **Withdrawing what is already withdrawn is refused.**
17. **A docket entry's date must be possible:** not later than today, and not before the edition it is about.
18. **A text signed for another team, or while the instance has no team recorded, is refused.**
19. **A case's first edition must have an id this instance drew.** A member would meet this only through a fault or a tampered text.

## What other packages must change or offer

| Package | What |
|---|---|
| `kernel/store` | A way to remove a published file that no edition or entry names, so a signing that failed leaves nothing behind. Today `deleteFile` answers `files_stand` for every one. Publication would call it, being the one that knows |
| `kernel/authority` | The reader of a project's owners (`BELOW.md`, survey D). Until it is given, every signature is refused `signer_not_owner` |
| `kernel/provenance` | `published_capture_stated` judges bundles in the published scope, and there will be none. Offer the same judgment to `slice/case-preparation`, or register it for the unsigned case in a project's scope |
| `intake/file-safety` | The same: survey A's check in the published scope would never run. `material_not_in_use`, in preparation, is the check |
| `slice/case-document` | `PreviousEdition` has no way to say that a claim or a title is withheld by a court order, so the next edition states `orderedWords` in its place; a finding's role and strength have no such place and are stated again, even where the last edition is withheld whole. `CaseFileEntry` needs the signature of a document or observation, and the text and signature of a chain's question that is not a member. The path form of `CaseMalformed`'s detail should be promised, since orders name fields by it. The archive's form (a ZIP with nothing compressed) belongs in the open specification |
| `slice/basis` | Nothing |
| `slice/case-signing` | Has the browser sign every chain finding, document and observation as well; holds references, the signer and the deliverer; verifies and clears before carrying the first file; reads consent last, in the turn of the commit; arms the case files; links from `movesAfter` |
| `slice/case-preparation` | Asks `drawCaseId`, `nextEdition`, `findingEdition`; states the last edition exactly as `nextEdition` gives it; judges `edition_misstated` by `findingAt` and `unpublished_reference` by `editionsNaming`; never repeats what `nextEdition` says is withheld |
| `slice/docket` | Private names in replies, whether a grant was live, the required core, the warning, and that a reaction has an archived copy worth linking. A member files an outcome at once; it becomes public when an owner signs it (`x05w58`) |
| `slice/public-read` | Every public op, open to every class of caller; the feed and its fixed address; shows a role or a strength only from `publishedEdition` |
| `slice/inquiry`, `slice/understanding`, `slice/projects`, `slice/determinations` | Read `movesAfter` and raise re-evaluation in their own scopes, with the case as the source and `upstream_retraction` as the cause. One of them fills time's timeline slot |
| `slice/operations` | Its resting-sources slot is filled from `restingDocuments` |
| composition root | Gives the published files to publication alone, and organisations' `published` from `hasPublished` |

## Canon

- Cited while provisional: `3a0xv6`, `ddhejm`, `d6fmy1`. Of the undecided matters named in the task, the contract touches none: files no scanner can clear and a withheld source at grade D are judged before publication, and the grade is stored as given.
- Folds to make: `jc4gqp`, that no signature covers a link, the signing instant or who delivered the act; `eehfxf` and `zmshqf`, that what can be held and linked is a parent or a sibling, a contradiction's side not carried stays out (`dj60qc`), and evidence is found by its digest; a new entry for an order's reach (questions 1 to 3).

## Questions

1. **Does an order to redact hide the words in an edition already published?** (What readers see.) Three settled entries bear on it.
   - `7jqj2r` carries Bob's ruling K1493: "Past published editions stand and a later edition states the correction." It is about expunging, and a court order is one ground for that. The old code read it so: a redaction hid nothing in the old edition.
   - `0dzqr5` says an order "is complied with", and that the edition is stamped.
   - `rrece3`, a step of the journey for court orders, says "the owner publishes the edition stamped with what was removed or sealed, and why". It can be read as the old edition stamped, or as a new one published.

   *Recommend:* hide the words, as written here. The edition still stands: its number, its text in the store, its digest and its stamps are unchanged, and nothing is expunged. Only what is served changes, as it already does for a sealing. *Tradeoff:* readers lose the full signed text of that edition. If K1493 is held to cover this, only the redact effect changes: it would stamp the old edition and hide nothing in it.
2. **Does an order reach the same document, or the same sentence, in other cases?** (`0dzqr5`; what readers see.) *Recommend:* yes. Serving the bytes from another page would defeat the order, and the reader is told why.
3. **How is an order that is later set aside undone?** (`0dzqr5`; what an owner can do.) The canon names only unsealing. *Recommend:* choice 11.
4. **Must one key sign the case and its findings?** (`g3tgmx`, `28se92`; technical.) *Recommend:* yes; one confirmation signs all.
5. **Should the docket entry's format move to `slice/case-document`?** (Technical.) *Recommend:* leave it until the checker is to read dockets.

6. **May the docket list a response that has no public archive copy?** (`8ja28f`; what is listed.) The canon asks for an independent archive copy of every outside response. A letter or an email often can't have one, and the canon also requires every response the subject sends to be listed. *Recommend:* yes, saying that there is none, as written here.

Questions 1 to 3 and 6 change what is seen or done, so the coordinator should judge whether Bob's rulings settle them. The canon has no text on questions 2 and 3 that I found.
