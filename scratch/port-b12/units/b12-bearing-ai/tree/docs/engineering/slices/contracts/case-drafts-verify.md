# Blind check of the contract of `slice/case-drafts`

22 December 2026, commits `65b56bb4` and `9ca3825c` on `claude/contract-case-drafts`. Read: `contract.ts`, `CLAUDE.md`, the notes, every canon entry cited and the entries under the groups the package implements, the standards, and the contracts it rests on where it uses them. There is no `src/` and no test, so nothing was run but one type probe (since removed) and a comparison of citation titles with the canon.

Clean: every citation's title matches the canon; no old id, `TODO` or SQL; proposals fit `JsonValue`; no package notice is open. That no item has a test is expected of a contract without code, and is not a finding.

## V1 (defect)

**Where.** packages/slice/case-drafts/contract.ts:536 (setDraftCase), 1103 (recordReading), 1477 (statementFacts)

**What.** Acknowledgments survive a move of the draft to another case and then count for it. setDraftCase ends every grant but says nothing of the acknowledgments. The statement's stamp does not change, so they stay in StatementReadings, and statementFacts lists 'every acknowledgment of these words made through the named draft' for whichever case the draft is named for. recordReading's only reason for `counts: false` is changed words, so a reader's acknowledgment sent through a grant for case A and recorded after the move counts for case B.

**Evidence.** Trace: draft stands for CASE-A; member M acknowledges; setDraftCase to CASE-B; nameDraft as CASE-B; statementFacts.read contains M.

**Breaks.** canon f70rm2 ('binds to one case. It never counts for another case whose statement has the same words'); n55d14

## V2 (defect)

**Where.** packages/slice/case-drafts/contract.ts:1405 (nameDraft), 1398 (DraftNamedElsewhere)

**What.** nameDraft takes any EditionRef and has no refusal where it disagrees with how the draft stands. A draft standing as the next edition of CASE-A can be named for CASE-B, or for another edition number, so readings and grants scoped to A bind to B. A second hole: 'one draft produces one case', yet DraftNamedElsewhere is defined only for 'another case already, which was published from it'. Naming a published draft for a later edition of the SAME case has no refusal code, though DraftPublished says a next edition needs a new draft.

**Evidence.** Refusals are DraftUnknown | NotAnOwner | DraftMoved | DraftAside | DraftNamedElsewhere; DraftSeen only proves that the draft did not move since it was read, not that `as` matches `stands`.

**Breaks.** canon cs1yvh, f70rm2, nehpw2; the contract's own DraftPublished (line 190)

## V3 (defect)

**Where.** packages/slice/case-drafts/contract.ts:294 (DraftSentenceAsked), 302 (KeepUnknown)

**What.** A cite the caller cannot see is given back as `keep: <place>` 'in that same sentence of the part as it stands', but a sentence has no key and the op is given nothing that says which old sentence a new one is. No implementation can keep the promise once a sentence is inserted, removed, moved or reworded. By position, inserting one sentence at the top either refuses every later keep or silently attaches another sentence's hidden cite. The member cannot notice, since both show as Unseen. It hits any member editing an account that cites something limited to projects they are not in, in all sentence parts.

**Evidence.** Sentences S0 [unseen A], S1 [unseen B]. 'Delete S0 and reword S1 to T' and 'delete S1 and reword S0 to T' send the same payload: [{text:T, cites:[{keep:0}]}]. People and exclusions have an EntryKey; sentences do not.

**Breaks.** the contract's promise that the cite 'stays what it was'; canon 343836 (no work lost without a person seeing it), yw3b6b

## V4 (defect)

**Where.** packages/slice/case-drafts/contract.ts:947 (CopyForReader), 969 (openReviewCopy); docs/engineering/slices/contracts/case-drafts.md:68

**What.** openReviewCopy answers how many of a reader's things 'still wait', and nothing offers that. An InboxHold gives only receiveItem and itemRecorded. sources' `inbox` and `inboxItem` are admitted to a member's session only, and the caller here has no credential. The package may not keep the count itself (its rule 4: nothing a reader sends is written in its rows but by a member's act), and could not know of a discard. The same comment says the op reads the project's scope alone but for publication and `stands`, which leaves out the inbox. The notes list no change to intake/sources and say nothing below must change.

**Evidence.** packages/intake/sources/contract.ts:337-376 (the hold's whole surface) and 474, 490 (both ops 'Admitted to a member's session'). A count that falls with no comment appearing would also tell the reader that a member discarded their words, which neither the contract nor the notes weigh.

**Breaks.** contract promise no implementation can keep; canon tdqc2j; the task ('what other packages must change')

## V5 (defect)

**Where.** packages/slice/case-drafts/contract.ts:419 (Began), 1212 (takeUpDrafting), 1322 (DraftWhole)

**What.** A member's own proposal is recorded as a machine's draft. proposeDrafting admits a member's session, and DRAFTING_WORK goes to the member first, so a proposal is often a member's work. Began says 'a held proposal a member took up' began as a machine's draft, and takeUpDrafting 'keeps that it began as a machine's draft', with no exception for a proposal whose `machine` is false. The published case would then say that the assistant drafted an account a colleague wrote.

**Evidence.** kernel/work's OpenProposal has `machine: boolean`; slice/bias's same type says 'a held proposal of machine work that a member took up' (packages/slice/bias/contract.ts:273).

**Breaks.** canon 711200 (the line is computed from the record; a case with no machine draft carries none), 0xnnfv

## V6 (defect)

**Where.** packages/slice/case-drafts/contract.ts:503 (startDraft)

**What.** A machine's words lose their mark in the next edition. startDraft copies the title, whom it is addressed to and the area from the newest edition; all three are DraftableByMachine, and that edition's machineDrafts may name them. Nothing says the copied parts carry `began`, or who their writer (`by`) is. Read as written they start with no mark, and the next edition omits the line for text that began as a machine's draft.

**Evidence.** CaseDocument.machineDrafts lists part 'title' | 'addressed' | 'area' with 'revised' | 'adopted' and is in the edition being copied. Began needs a DraftId or WorkProposalId, neither of which the published document holds, so the type cannot express a carried mark.

**Breaks.** canon 711200; the contract's rule 6 ('its mark stays with the part'); kernel/work DraftMark

## V7 (defect)

**Where.** packages/slice/case-drafts/contract.ts:1460 (StatementFacts), 1055 (StatementReadings); packages/slice/case-drafts/CLAUDE.md (rule 7)

**What.** Two rules for which acknowledgments count. StatementReadings and rule 7 bind one to the statement at one stamp: new words begin with none, 'even the old words written again'. StatementFacts.read lists 'every acknowledgment of these words made through the named draft', by the words. After words are changed and changed back, the signed case would list a reading that the draft says it no longer has.

**Evidence.** B writes W; A acknowledges; B writes W2; B writes W again. readReviewCopy shows no reading; statementFacts, as its comment is worded, lists A's.

**Breaks.** canon f70rm2 ('An edited statement starts with none'); cs1yvh

## V8 (defect)

**Where.** packages/slice/case-drafts/contract.ts:411 (PartStamp), 446 (PartShown), 725 (StatementShown), 1055 (StatementReadings)

**What.** What moves the statement's stamp is undefined, and the promises conflict. The stamp must change when only a sentence's cites, `as` or framing change, or a concurrent edit is lost unseen. But an acknowledgment names that stamp and is said to end only 'after every change of its words'. So after a cite is corrected it is undecided whether acknowledgments stand, whether one in the inbox naming the old stamp `counts`, and whether acknowledgeStatement answers DraftMoved. A write of the same words is undecided too. One opaque value serves two purposes.

**Evidence.** PartShown: 'a change of what a sentence cites ... leaves [the writer]'; notes item 25 says a cite change does not change the writer; rule 7: 'An acknowledgment is of the statement at one stamp'.

**Breaks.** canon 343836 and f70rm2, which one stamp cannot both serve as written

## V9 (defect)

**Where.** packages/slice/case-drafts/contract.ts:587 (LastChange), 760 (ReviewCopy), 947 (CopyForReader)

**What.** A reader outside is told that somebody else commented or acknowledged. ReviewCopy.changed carries `what: 'comment' | 'acknowledgment'` with its instant and is given unchanged to openReviewCopy. CopyForReader promises that it 'says nothing of other readers, of members, of their comments or of who acknowledged the statement'. A reader who has sent nothing and sees `what: 'comment'` learns that another did, and when. The date must stay (vsvryq); its kind need not.

**Evidence.** ReviewCopy is one type for both doors; only `missing` is said to differ for a reader. The exported file carries it too, though it is said to be without comments and acknowledgments.

**Breaks.** the contract's own promise (lines 13-15 and 943); canon vsvryq requires only the date

## V10 (defect)

**Where.** packages/slice/case-drafts/contract.ts:817 (exportReviewCopy), 649 (MissingToldTo), 660 (MissingShown)

**What.** The file is not said to carry only what a reader may be told is missing. It is 'the copy without its readers, their comments and their acknowledgments', and the copy's missing list is 'as the caller may be told it'. An owner's file would therefore hold the 'owners' entries, which point to a person, a source or a tie, in a file meant to leave the team; any member's would hold the 'members' entries.

**Evidence.** CopyForReader says 'with what is missing as a reader is told it'; exportReviewCopy has no such words.

**Breaks.** canon t404bk (names the person to the publisher only), yt47r5

## V11 (gap)

**Where.** packages/slice/case-drafts/contract.ts:704 (Drawn), 168 (startCaseDrafts), 1312 (CASE_DRAFTS_ITEMS)

**What.** A finding changed under a draft is told to nobody. The evidence and the missing list are frozen when drawn. The consumer watches only removals and what may be told of givers; Drawn has no state for 'the record has moved since', and no item says so. A finding reopened, reworded, regraded or no longer concluded stays in the copy, and an outside reader goes on judging it with only `drawn.at` to go by. The freeze is disclosed (notes item 14); the silence is not.

**Evidence.** slice/inquiry, already a dependency, offers questionsChangedAfter for exactly this ('which what stands on it, in another scope, must hear of', packages/slice/inquiry/contract.ts:2495). The contract and its notes never mention it.

**Breaks.** canon z5zsfd (when something a finding rests on changes, the system says which findings are affected), 872ndz

## V12 (gap)

**Where.** packages/slice/case-drafts/contract.ts:473 (DraftWritten), 524 (writeDraft), 554 (drawCopy), 1364 (DraftComposer)

**What.** No promise covers a composition overtaken by another write. `compose` is awaited after the words are written. If B writes while A's composition runs, A's result can land last: evidence of A's older words, under A's sight, beside B's words, reported as drawn. Nor is it said that the old evidence is cleared in the transaction that writes the words, so a stop between the two leaves the previous member's evidence standing. The contract should say that evidence is kept only if the draft still stands as composed, and is cleared with the write.

**Evidence.** The stated rule 'one that fails to leaves none' covers a refusal, not a stop or a race. drawCopy has no DraftMoved and takes no stamp.

**Breaks.** canon fef1ad (never anything the last editor could not see), p5p0rd, 18rb1g; the contract's 'one evidence' promise (line 749)

## V13 (gap)

**Where.** packages/slice/case-drafts/contract.ts:969 (openReviewCopy), 991 (sendReading), 1067 (OwnStatement)

**What.** The writer can acknowledge their own statement through a link. Both reader ops admit a member's session 'which it treats as the reader's'. An owner can grant a link in any name, open it signed in, and send an acknowledgment that is recorded as an outside recipient's. statementFacts never withholds a recipient's as the writer's, so the case would count it as a second reading. When a session is present the package knows who it is and could refuse, or mark the item.

**Evidence.** acknowledgeStatement refuses OwnStatement; sendReading and recordReading have no such refusal or note.

**Breaks.** canon n55d14 (other than the statement's writer), ypdwnb; q976zz rests on 'a recipient can never be the writer'

## V14 (gap)

**Where.** packages/slice/case-drafts/contract.ts:446 (PartShown), 360 (DraftWords), 1258 (expungeFromDraft)

**What.** An expunged part has no form. A part of a published draft can be expunged, but PartShown.words is then `null`, defined as 'a part nobody has written', and readDraft and the copy have nowhere to say that it was removed, on what ground, by whom and when. The same holds for a comment's words, an acknowledgment's words and a reader's name, where `null` says only that something went. The op promises to leave 'that it was done, on what ground, by whom and when', and no read answers it but the holds' feed, which lists only expungings under a hold.

**Evidence.** intake/sources answers `expunged: Removed` on the item (packages/intake/sources/contract.ts:417, 442); nothing here is like it.

**Breaks.** canon d5kpaf, 2tmbhk; the contract's own line 'null for a part nobody has written'

## V15 (gap)

**Where.** packages/slice/case-drafts/contract.ts:732 (CopyWords), 669 (EvidencePart)

**What.** The copy leaves out parts of the case and does not say so. The reviewers' comments chosen to be carried (CaseDocument.comments) are in neither CopyWords nor EvidencePart, and are missing from the list of what is 'left out'. The publisher's words on what is disclosed and the people named, which are the draft's own words, appear only inside the evidence, so when it is not drawn they vanish with no word that they were written.

**Evidence.** Probe by types: the CaseDocument keys outside EvidencePart include `comments` and `statementWriter`; the comment at 666 names only the id, the publisher, the acknowledgments, the ties and the opened thinking.

**Breaks.** canon 872ndz (as complete as a publication can be, and names what is missing), nw5e3w

## V16 (gap)

**Where.** packages/slice/case-drafts/contract.ts:503 (startDraft); docs/engineering/slices/contracts/case-drafts.md:33 (item 20)

**What.** A next edition does not begin with the scope. The contract writes every statement afresh. The canon requires that only of what was left out and of the bias acknowledgment, and says that a case's scope does not move between editions and that holding it to a difference manufactures one. The old behavior began the draft with the edition's scope. The notes state the loss of the account as a tradeoff, not this one.

**Evidence.** canon show qpfzb5; old review R39 (build/requirements/review.md:43): 'carries the findings ..., the roles they hold ... and its scope'.

**Breaks.** canon qpfzb5; 23zjx3 and r61a2m cover only the two statements

## V17 (gap)

**Where.** packages/slice/case-drafts/contract.ts:817 (exportReviewCopy), 797 (Leaves), 884 (grantReview)

**What.** The member is told that what leaves can't be called back only in the answer that already holds the file. The op is a look, and only an authored op has a Weight, so it cannot declare `effectOutside`, by which the interface opens the full dialog first. Neither the contract nor the notes say that the screen must tell them before. grantReview has the same `told` in its answer; it cites 1952m5 but does not say that its weight states the outside effect.

**Evidence.** kernel/ops: Weight.effectOutside belongs to 'an authored op' (packages/kernel/ops/contract.ts, Weight).

**Breaks.** canon v97yv2 ('At the export, and at the grant, the member is told'), 1952m5

## V18 (gap)

**Where.** packages/slice/case-drafts/contract.ts:817 (exportReviewCopy)

**What.** The file's content has no declared type. `text` is 'canonical JSON of what the file holds', with neither its shape nor a format name. The package that makes the pages must parse it, and whoever checks the stamp must read it, so both would rest on an undeclared form that can change without a contract change.

**Evidence.** The answer types `text: string` only. slice/case-document names its format (CaseFormat) and offers a reader for it.

**Breaks.** canon xh1y8s (an item says what it returns), rzqj80; z4kz1j (data from outside is checked against a declared type)

## V19 (gap)

**Where.** packages/slice/case-drafts/contract.ts:536 (setDraftCase), 565 (setDraftAside)

**What.** Any contributor can end every reader's access for good: set the draft aside and take it up, or move it and move it back. The canon gives revoking to the owner alone, and says a grant dies when the draft moves or is gone, not when it is set aside. The effect is disclosed (notes item 21), but neither the conflict with w2wh7f is weighed nor is the owner told: no item says that their readers lost their links.

**Evidence.** setDraftAside's refusals are EditRefused, with no NotAnOwner even where a grant is live.

**Breaks.** canon w2wh7f (Only the project's owner issues or revokes a grant), 9p0qcr, fef1ad

## V20 (gap)

**Where.** packages/slice/case-drafts/contract.ts:983 (READING_BOUNDS), 991 (sendReading)

**What.** A refusal tells a reader of others, and one reader can shut out all. The bound of 100 'in all' is one count for the kind, over every draft and project of the team. A reader who has sent nothing and is answered `bound_reached_all` learns that others are sending, against the file's opening promise. The bound for one sender is by network source, not by grant, so one holder of a link who changes address can block the reviewers of every other project.

**Evidence.** intake/sources counts by kind and by CallerSource (packages/intake/sources/contract.ts:175, 319); InboxKindSpec has no bound by `about`. The notes give the figures only.

**Breaks.** contract lines 13-15 ('never who else reads or comments'); canon wphg6m, 3w96wr allow telling a limit but not this scope
