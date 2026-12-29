# `intake/sources`: blind check of the contract

22 December 2026, on commit `36a5b85`, against the canon, the contracts it depends on, `RULES.md` and the task. The package has no `src/` and no tests, so nothing could be run: every finding is from reading the contract against its sources, and none has been seen to fail in code. A script compared every citation's title with the canon, and all match. `biome check` on the package is clean. No old id, `TODO` or SQL was found.

`defect`: breaks a source or cannot be kept. `gap`: missing or unstated. `standard`: a departure from the standards. Lines are of `packages/intake/sources/contract.ts` unless another file is named.

## Defects

**V1. defect. A consent recorded late overrides a newer withdrawal.** `:918-934`, `:949-973`
A consent a member records is dated "when it was recorded", and `recordConsent` takes no date and refuses for no withdrawal. Day 1: the source agrees by telephone. Day 2: they withdraw by secret. Day 3: a member records the call. The consent is `given` on day 3, later than the withdrawal, so it stands, and recording the withdrawal afterwards does not help, since that is dated day 2. The hold then lifts and the detail may be published. `sources.md` choice 6 says this cannot happen. A tie of instants is not settled either; a withdrawal should win it.
*Breaks:* `f5684r`, `jp8djv`, `yt47r5`.

**V2. defect. A stranger's flood stops every withdrawal.** `:161-165`, `:904`
Answers are bounded at 10 in all in 10 minutes, counted "recognized or not". Ten made-up secrets from two or more addresses every 10 minutes keep every source from withdrawing for as long as they last. The comment guards only against a flood of knocks. A refused withdrawal leaves nothing in the inbox, so nothing holds publication.
*Breaks:* `jp8djv` ("withdrawal is never lost to a queue"), `e7sb3z`.

**V3. defect. A confidential source's history opens to the whole team when the source knocks again, or when a member links them to an open document.** `:566-572`, `:600-641`, `:698`
Sight is judged for the source, and an entry has none of its own (links excepted). A knock is pulled for project P, and P's members record what they learn. The source knocks again with the same secret: every member sees the new knock, its `source`, and so the whole history, with what kind of thing is known, how, when, by whom, and who may read it. `recordGiver` naming that source for an open document does the same. Neither act warns anyone, and the details themselves stay withheld.
*Breaks:* `72kdx3`; the package's own rule that a source known only by such an item "exists for nobody else".

**V4. defect. One document can have several arrivals, and the contract keeps one giver.** `:680-727`, `:1021-1048`
A second upload of the same open bytes is a second sighting of one document (`AlreadyHeld`, `d69vjg`). `recordGiver` takes a document and not an arrival. The second member is refused `not_the_bringer`, or, if let in, "a later statement governs" and the first source is dropped. A document both fetched and given is refused `not_given`, so its human giver can't be recorded. `Attribution.rests` has no answer for one fetched publicly and also handed in: `no_source` ("the record fetched it") and `withheld` are both true. Read as withheld, a pulled knock holding a public file lowers that file's grade, and its sender's withdrawal holds every case that cites it. `markPaidResult` already names an arrival.
*Breaks:* `d5fzkw`, `877fx6`, `gd690k`.

**V5. defect. A file given by a person and also said to be published can never have a source stated.** `:682-684`, `:1021-1029`
Capture's `given` arrival may carry an address (`where: { address }`), with `from` saying who gave it. `NotGiven` refuses such a document, though a person gave it. `rests` then fits none of its words: the record did not fetch it, no member made it, and nobody has "still to say", since they may not. The same hole takes a file fetched in the member's own browser, one from another team's case, and a citation with no bytes (`recordUncaptured`). If `undetermined`, each is treated as withheld for good and graded lower.
*Breaks:* `d5fzkw`, `qbvmsv`'s premise; and what `slice/basis` must be told.

**V6. defect. "Already public" rests on one member's word and shows what only readers may be told.** `:990-1018`
Any held document cited by an entry marked `knownTo: "public"` opens the detail, so a citation of the source's own unpublished knock passes. `mayBeShown` then gives the value, and `where`, which is the entry's evidence, to every member who sees the source, unlogged, although evidence is "told only to its readers". It does not say what happens when the caller may not see the cited document. The rule needs an address, or a document the record fetched publicly and the call may see. A hostile exposure recorded again as `third_party`, citing the article that repeats it, also passes, and nothing warns of it.
*Breaks:* `yt47r5`, `zy2aav`, `gdav1q`, `m3nb22`.

**V7. defect. Consents and withdrawals enter the history and no read answers them.** `:613-655`, `:832`, `:915-951`
`ConsentEntry` is answered once, by the act that records it. `source` gives only the audiences standing now. No op answers who recorded a consent, when it was given, whether by secret, or that one was withdrawn. "Its evidence is told to whoever may read the entry, and for a pseudonym to whoever recorded it" is a promise no op keeps: `readDetail` answers the entry's own evidence and takes no pseudonym.
*Breaks:* `vh5cnx`, `f5684r`, `gd690k`, `6yvt2d` ("what they agreed to publish").

**V8. defect. What an expunging leaves behind is answered nowhere.** `:357-407`, `:1126-1172`
`expungeItem` leaves "that this was done, on what ground, by whom and when", but `InboxItem` has no field for it, `status` has no such word and `ItemHandled.act` no such act. An expunged new item reads as a new, empty knock, which can still be pulled or discarded. `SourceEntry.detail` says `expunged` with no ground, member or instant. The list of what is removed leaves out the file's name, which can name a person.
*Breaks:* `d5kpaf` ("the fact and authority of a removal must stay visible"), `2tmbhk`.

**V9. defect. A withdrawal can hold publication with nobody able to record it.** `:376-381`, `:566-572`, `:938-948`, `:1049-1054`
An answer is seen only by those who see its source; a source is seen through what it gave; a pulled item through its document. If the document is expunged, or destroyed once its redacted copy is approved, the item and the source are out of everyone's sight but the readers' and recorders'. The redacted copy still has that source (`sourcesOf`), so a waiting withdrawal holds every case that cites it, is absent from the inbox, and can be neither recorded nor discarded. Whether sight of a derived copy gives sight of its source is not said. Handled knocks also vanish.
*Breaks:* `jp8djv` ("until a member records it"), `84qp3v` ("handled knocks stay visible").

**V10. defect. What `attributionOf` and `sourcesOf` answer when a source is hidden from the call is unstated, and the natural answer is false.** `:717-727`, `:1021-1048`
A redacted copy opened to the team "has the sources of" its limited original. If a caller who sees only the copy does not see the source, `sourcesOf` answers no source and `unstated: false`, which reads as "no person gave it". `attributionOf` takes a context, refuses only `document_unknown`, and does not say that `rests` is judged whatever the call sees. A publisher could be told `no_source`, keep the higher grade and ask for no consent.
*Breaks:* `877fx6`, `nwmb6j`, `0ntazy`.

**V11. defect. A hidden link is told by a refusal, a mark or a rung.** `:580-592`, `:600-626`, `:774-776`
An entry linking to a source the call can't see "is absent, and nothing refers to it". But: superseding an entry that the hidden link replaced is refused `entry_unknown` while the caller sees that entry as standing; a `mistaken` entry against the hidden link stays visible with `supersedes: null`, though such an entry must name one; and the rung is taken "from its standing entries", not from those the call sees, so it may read `partly_known` with an empty `rests`.
*Breaks:* `aqdamk`, `m3nb22`.

**V12. defect. A link between two sources is shown to every member who sees both, and is no reading.** `:600-613`, `:736-746`
`22hhnv` lists "a link between pseudonyms" first among what a disclosure reveals. The contract makes the member name its readers, then answers the link itself in `source` to everyone who sees both sources, unlogged. Only its evidence is protected. `Shown` treats a link as no detail, so its confidentiality is stated nowhere.
*Breaks:* `zy2aav`, `22hhnv`.

**V13. defect. `until` cannot be delivered with a refusal.** `:174-180`, `:255`, `:310`, `:911`
`BoundReached` promises "`until` is the first instant at which one more would be let in". An op's refusal carries a code and ids alone (`packages/kernel/ops/contract.ts:494-502`), and `receiveItem`'s outcome declares no detail. Only `doorbell` can give the instant, and only for knocks.
*Breaks:* the contract's own promise; `3w96wr`.

**V14. defect. Dropping one item's file can destroy another's.** `:200-268`, `:503-507`, `:1136-1160`
Waiting files are kept by digest (`WaitingFiles.put`, `drop`), and two knocks may hold the same bytes. The contract does not say that a file is dropped only when no other item holds it. As written, clearing or expunging one empties the other, which then answers `file_not_waiting`: a real source's file is lost because a copy was discarded.
*Breaks:* `zefg95`, `84qp3v`.

**V15. defect. An administrator's new power against a closed list.** `:545-556`
`setGatekeeper` admits an administrator alone. `y830vm` ends "Nothing else is an administrator's". `sources.md` Q1 asks Bob, and the contract acts on the recommended answer without marking the item provisional.
*Breaks:* `y830vm`.

## Gaps

**V16. gap. Expunging says nothing of the same bytes held elsewhere.** `:1126-1160`
After an expunging as unlawful to hold, another item, or the document a pulled one became, may hold the same bytes. `SourceExpunged` tells none of it, where capture's `DocumentExpunged.stillHeld` and `expungedStillHeld` do. Capture is not told that a waiting file matched either.
*Source:* `etn4a5` ("silent retention is never the answer"), `25dvvb`.

**V17. gap. A file with no item, or whose drop failed, is nobody's to clean up.** `:109-124`, `:239-268`, `:1149`
`put` is awaited before the commit that counts the bound. Stopped between them, or refused in the commit, the bytes stay with no item, though "nothing of it is kept". `drop` can answer `files_unavailable`, which neither `expungeItem` nor `sources-clear` mentions. No consumer is said to find such files again.
*Source:* `p5p0rd`, `t6kyg6`, `18rb1g`.

**V18. gap. How long a sender's fingerprint is kept, and beside what, is not stated.** `:146-157`, `:239-247`
The bound counts by the caller's opaque source. The contract never says that the value is dropped when its window ends, nor that it is not kept on the item. Kept there, it links knocks sent with no secret, and whoever holds the key can test a suspect's address against a knock.
*Source:* `hd7czd`, `by3gze`, `xvmk0h`'s purpose.

**V19. gap. The gatekeeper dismisses what is not obvious spam, and its reason can tell of a hidden item.** `:350-356`, `:534-540`
`same_again` compares bytes only, so a second person sending the same file with a new note loses the note in a week. `only_addresses` dismisses a tip that is a link to a document. "The same bytes already wait" is not limited to knocks: where another package's item, seen only as its owner says, holds the same bytes, the reason tells every member so.
*Source:* `xs06z7` ("obvious spam"), `m3nb22`.

**V20. gap. The bounds on answers are not published.** `:161-165`, `:182-198`
`doorbell` answers `KNOCK_BOUNDS` and the knock bound in effect. A source about to answer is told neither the figures nor whether a limit is in effect.
*Source:* `wphg6m`, `3w96wr`.

**V21. gap. Acts on another package's kind of item.** `:273-341`, `:464-501`
`pullItem` takes any "item with a file". A docket submission pulled so is filed as from an unnamed knocker, its `source` is `null`, and what `sourcesOf` answers is unstated. If the owner's act is committed and the item is pulled or discarded before `itemRecorded`, that refuses `item_standing` for good: the recovery it describes ("the item still waits … and calls again") fails, and the item reads as discarded though it was recorded.
*Source:* `9e8382`, `tdqc2j`, `rmtktn`.

**V22. gap. A withdrawal's hold lifts when a member restates who gave the document.** `:687-711`, `:1049-1054`
"A later statement governs." With a source's withdrawal waiting, `recordGiver` with `someone_new` or `no_one` takes the document from behind that source: the hold ends with the withdrawal unrecorded, and with `no_one` the document rests on `no_source`. Neither is refused or flagged. No read answers the earlier statements, their reasons, who made them or when.
*Source:* `jp8djv`, `gd690k`.

**V23. gap. Stating that a known source gave a document flags nothing.** `:586-589`, `:698`
Findings are flagged "where a member's act changes how far a source is known". Attaching a document to a source already known to the team leaves the source's rung as it was, yet makes that document's source firmer.
*Source:* `vgf406`.

**V24. gap. Confirming a hostile claim is outside the consent machinery.** `:777-818`, `:870-890`
The consent to a confirmation is evidence in a member's words. `askConsent` refuses a claim, so a source with only a secret can't give that consent by it. It is no `ConsentEntry`, so a later withdrawal of everything leaves the claim confirmed.
*Source:* `gdav1q`, `e7sb3z`.

**V25. gap. Evidence that cites an inbox item is lost when the item is cleared.** `:756-762`, `:503-507`
A disclosure or a consent may rest on an item. Discarded, it is cleared in seven days with its words, and the entry's evidence then points at nothing. Neither act is refused or warned.
*Source:* `22hhnv` ("evidence is required").

**V26. gap. A later name does not supersede an earlier one.** `:787`, `:1003-1018`
Only an entry that names another replaces it, against `gd690k`'s "a later entry supersedes an earlier one on reading". `sources.md` choice 4 gives reasons but raises no canon question. Two names can stand at once. `mayBeShown` does not say that a replaced or mistaken entry, whose consent was never withdrawn, is left out.
*Source:* `gd690k`.

**V27. gap. The functions other packages call do not say which callers they answer.** `:437-450`, `:1032-1048`
The file's head says that nothing here admits the assistant. `sourceReader` refuses every class but a session. `waitingFile` and `attributionOf` take any context and state no class; `attributionOf` gives sources' ids and details that consent opened, and `slice/inquiry`, whose reads the assistant uses, is told to call it.
*Source:* the contract's own rule; `CLAUDE.md`.

**V28. gap. The packages that publish lack three things.** `:1019-1048`
(a) A case shows "'an unnamed source' with the receipt's fingerprint and time" (`bas156`); the contract says "an unnamed source" and no more, and does not raise the conflict. (b) A withheld identity is labelled "with the reason" (`wf89sa`); `withheld` has none. (c) `dd0nv6` needs independent sources; two sources recorded as one person come back as two, with nothing said.
*Source:* `bas156`, `wf89sa`, `dd0nv6`.

**V29. gap. `paidReader` answers `false` for an unmarked arrival made signed in.** `:1118-1123`
Capture then lowers nothing, so filling the slot raises such a capture above its cap. Capture's reader type has `null` for "cannot be told", which would keep it lowered. `sources.md` asks capture to change, but the promise is written here as final.
*Source:* `pv4be6`, `eamk94`.

## Standards

**V30. standard. Refusals missing from the notes.** `docs/engineering/slices/contracts/sources.md:7-54`
Not listed for Bob: a document said to be published at an address, or pulled from the inbox, refuses a stated giver (`not_given`); a service's name is 200 characters at most; evidence is 2,000 characters at most; an act's reason is required and held to the same length.
*Source:* the task; `RULES.md` 4.

**V31. standard. Comments not as the rest.** `:768`, `:991`, `:1095`
Two doc comments run past the 120-column wrap (149 and 155). `markPaidResult` lists `capability_missing`, and its comment names only "the member who captured it", where every other op says that contribute is needed.
*Source:* `xh1y8s`, `vg78jc`.

## Not findings

No tests exist, so weak tests can't be judged; `RULES.md` 6 allows none in a contract round. No promise needs state between requests, and the clock and randomness are passed in. The three undecided matters other than `qbvmsv` are not touched, and the contract does not cite it.
