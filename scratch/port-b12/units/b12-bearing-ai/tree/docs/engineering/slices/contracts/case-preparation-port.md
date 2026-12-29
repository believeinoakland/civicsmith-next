# `slice/case-preparation`: report on the contract

22 December 2026, branch `claude/contract-case-preparation`. Mode: contract only; no implementation, nothing bound.

**Done.** The package did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` declares: how members are credited and asked; making evidence ready; what an owner acknowledges; the whole check, in faults, wants and notices; a case prepared, checked and held, and what voids it; expunging; five functions for `slice/case-signing`; three for determinations; one slot, for the team's outward acts; three kinds of item; one consumer. The notes are `case-preparation.md`.

**The brief.** Its steps 3 and 4 (implement, port tests) don't apply in this mode. The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist. "It is pure" isn't so: it has rows, ops and a consumer; the brief's other lines ask for them. The canon has its entry (`4jh774`), so none was made. Nothing was folded or raised. `claude/s-case-format` has merged, so the form read is `main`'s.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). `test/contract-types.ts` holds what the types must refuse and that faults and wants fit the review copy's list; the type-check runs it. For the build, from the old tests' names (`case-check`, `case-authoring`, `case-disclosures`, `case-tensions`, `case-carriage`):
- carry over: a failed check leaves nothing written, a throw half way included; no expiry, years later; void for good though the cause is undone, for each cause; `undetermined` when any read fails, never `held`; the check that a severed leg is no hunch and no capture; every hunch listed by leg; a chain followed to the depth bound and stopped at another team's finding; an unread conflict refuses; a late confirmation counts, a failed late one doesn't; a photo whose only mark is withdrawn is unchecked; a copy for every code that can't be made, relied on and supporting; one person under two ids is one; a missing basis named to the publisher alone; a contributor without a tie attested never named to another; the same draft of a new case keeping its case id over a reload; the handle printed for "by name"; an outsider told nothing;
- change: a check that lists its first refusal, now all; preparing apart from holding; blocks of text compared by bytes; the level of credit carried to later editions, now asked for each; an unknown source's receipt with its time, now its day; one acknowledgment list given with the act;
- drop: refusal numbers and sentences, front-matter splicing, re-writing a prepared document in place, copies made inside the act, the approvals, `publish_at` offers (signing's);
- new: every `RecordCheck` by a fault made in the record; each notice; a source withheld whose document is also under a case where they are named; the hour told, for each way listed under `hour_told`; an owner who sees less than the case rests on; `askForCredits` read field by field by an author outside a hidden project; `lastLook` with a withdrawal that arrives after `recheck`; an expunged document's words gone from a prepared text at every read before the consumer runs; `readOwedFile` asked for an original.

**Checked.** `turbo run typecheck` on the package passes and `biome check` is clean on the folder. Every cited title was written from the canon by script. Four are provisional there (`vkf4bz`, `f37tfh`, `62dj9f`, `e21jw9`).

**Contract changes elsewhere.** None made. Asked for in `case-preparation.md`:

| Package | Item | Users to tell |
|---|---|---|
| `slice/case-document` | `DisclosedContradiction`, `AcceptedWork`, `Material` (self-attested, and T5's release) | `tool/case-checker`, `slice/publication`, `slice/public-read`, `slice/import`, `slice/case-drafts`, `edge/words` |
| `intake/fetch` | `day_end` among attestations, and a call that owes one | `intake/capture`, `intake/sources`, here |
| `intake/sources` | `attributionOf` for a member who is away | `slice/case-signing`, here |
| `slice/contradiction` | the last clause of `Disclosures`' doc comment (T1) | here |
| `slice/case-drafts` | `MissingCheck` takes the composer's codes | here |

`slice/inquiry`'s notes say that exclusions are kept here; `slice/case-drafts` keeps them.

**Notices.** The package has none open, so none was taken.

**Decisions.** Points 12 to 31 and structure 1 to 9 of `case-preparation.md`, each with its tradeoff. Those that most deserve a second look: one act to prepare and to hold (12); asking an author outside a hidden project (15); a member who left without choosing (16); what voids a check beyond the canon's list (23); rows and no bundle (structure 1).

**Questions.** For Bob: none. To tell him in a line: 15, 16, and the limit in 28. Technical: T1 to T6, each recommendation followed meanwhile. T1 is a place where two contracts disagree.

**Not read.** The old code, but for the head of `case-check`, its table, and the attribution act of `case-tensions`; the old tests by name only; the requirements of these modules were not found under `requirements/`. Harvest map items 310, 316, 318, 328, 343, 356, 358 and 363 in whole or large part, the rest of 309 to 361 by title. `BELOW.md` and the integration files by search for this package. `steps.md` by search. Of the contracts it rests on, the parts used here: the substrate's by their lists of items, `organisations`, `analysis` and `time` by the items named. The four standards by the entries that bear on a contract; the test standard by title.

**For the blind check, where a fault is likeliest:** what `credits` and `readPrepared` together tell a joined member of who vouched for a document; whether `askForCredits`' item and the project's opaque id tell more than is said; `prepareCase` cut short between the tie's attestation, the draft's naming and the record; `heldFindings` for a team-wide determination whose reader hasn't joined; the text of a prepared case between an expunging and the consumer's run; `lastLook` answering at once from other scopes; and whether each entry, many read by title alone where they are other packages', says what it is cited for.

## Fixes

22 December 2026, from `case-preparation-verify.md`. 28 findings: 28 fixed, none rejected; V22 as the second of the two ways it gives. There is no code, so what would have caught each is in the type test where a type can say it (marked *t*), and in the list of tests owed below where only a run can.

| Id | | Why |
|---|---|---|
| V1 | fixed *t* | `VoidCause` covers every check; `CHECK_VOIDS` maps each, and doesn't compile with one missing |
| V2 | fixed *t* | `askForCredits` asks and counts only what the owner may see, and counts contributions; `withheld` says there is more |
| V3 | fixed *t* | `readyEvidence` keeps to the caller's sight, with `withheld`; `dayEndDue` is now `waits`, with no reason |
| V4 | fixed *t* | `canChoose` and `cannotBeAsked` are gone; nothing tells that an author left |
| V5 | fixed *t* | A credit's words are removed by the contribution, never refused for being empty; `expungeMyCredit` is the member's own |
| V6 | fixed *t* | A `withdrawal_waiting` fault has `null` for every place |
| V7 | fixed *t* | A private party named in a member's own matter refuses, and its owner must state the rest (`own_matter_stated`). The notice is gone |
| V8 | fixed | `CheckedOver` covers `replaces`: the second is refused by `check_moved` |
| V9 | fixed | The held case is void (`replaced`) once another naming stands, read by `statementFacts`; one commit is asked of `nameDraft` |
| V10 | fixed | `readPrepared` judges every notice at the read |
| V11 | fixed | The promise is only for owners with a feed; the feeds missing are asked for, bias and registers before the code |
| V12 | fixed *t* | `CaseWant.told`; `UNREAD_AS` by part. The type test now assigns a whole want |
| V13 | fixed | `unseen`; the text and the notices go only to who may see all it rests on |
| V14 | fixed | `ConflictStated`, the four sentences, on the want and on `conflict_stated`, which also gives who acknowledged |
| V15 | fixed *t* | `askedAgain` on the want; `not_asked_again` refuses the acknowledgment |
| V16 | fixed *t* | `HourToldBy` says which and what to do; `leaveOutOfCase`; new timestamps wait while such material came in today |
| V17 | fixed | `Lacking` is what the case can't show, so such a document is asked for, wanted and marked like any other |
| V18 | fixed | A photo stops the signing whatever rests on it (`wzpvt6`); `not_included` is never one |
| V19 | fixed *t* | `prepared_by_another` and `not_an_owner` in `preparedFor`, `recheck` and `lastLook`; cause `preparer_changed` |
| V20 | fixed *t* | `readOwedFile` refuses by `not_held`, judged at every call |
| V21 | fixed *t* | `heldFindings` answers `untold` |
| V22 | fixed *t* | First narrowed to the very thing already published; since removed, as the finding asked: no level is carried (5a, corrected below) |
| V23 | fixed *t* | A request names no project, its item's leaving tells only of publication, and the decision (15) says what is still given away |
| V24 | fixed *t* | `CaseChecked.documents`: grade, co-attested, acknowledged, and the signed accounts, without whose |
| V25 | fixed *t* | Notice `bias_debt`, from `debtOf`; the reader's part is asked of the format |
| V26 | fixed | The author is told wherever they stand, as item 356 (c) has it |
| V27 | fixed | `order_moved` stands apart from `edition_overtaken` |
| V28 | fixed | The start says what the zone is for, and that such days are by UTC |

**Contract changes.** All in this package, each for the finding in the table. `grep` over `packages/*/*/contract.ts` finds no contract that imports it, so none is affected and no notice is owed. New: `MyContribution`, `LeavesOut`, `TellsNoHour`, `leaveOutOfCase`, `NotAskedAgain`, `Acknowledged`, `HourToldBy`, `ConflictStated`, `UNREAD_AS`, `DocumentShown`, `PreparedByAnother`, `CHECK_VOIDS`, `expungeMyCredit`. Changed: `CreditShown`, `askForCredits`, `creditAsked`, `chooseCredit`, `Lacking`, `MadeReady`, `readyEvidence`, `acknowledgeForCase`, `CaseFault`, `CaseWant`, `WANTED_AS`, `CaseNotice`, `CheckedOver`, `CaseChecked`, `VoidCause`, `PreparedShown`, `readPrepared`, `ExpungedPlace`, `NothingThere`, `PreparedCase`, `preparedFor`, `recheck`, `lastLook`, `readOwedFile`, `heldFindings`, `CASE_PREPARATION_ITEMS`.

**Corrections to what stands above.** That no level is carried to a later edition is tested as 5a has it. The items asked of other packages are now those of `case-preparation.md`: three more, of `slice/case-document` (a finding's bias debt; which clause of `hour_told`), `slice/bias` with `slice/registers` (feeds), and `slice/case-drafts` (`nameDraft` in a transaction, which blocks nothing).

**Tests the build owes for these:** each `RecordCheck` made to fail after a case is prepared, `heldStateOf` never `held` where `recheck` refuses; a letter sent, a tie declared and an owner removed under a held case; `askForCredits`, `credits` and `expungeFromPreparation` read side by side with an author away and one unseen; two owners preparing over one `over`, and one call sent twice; a preparation stopped after `nameDraft`; `readPrepared` a season later; a reader who sees less than the preparer; a photo of an uncoverable format under a supporting finding; `readyEvidence` on a day such material came in, and on a document that also came with no giver; `readOwedFile` between two files with a mark added; a held case whose state can't be read, asked of by `heldFindings`; a member asked from outside whose words the case then drops; a private party named in a member's own matter.

**Run.** `turbo run typecheck --filter=@civicsmith/slice-case-preparation` passes and `biome check` is clean. No test was run: the package has none, and no other changed.

**For the coordinator.** To tell Bob in a line, no question: 5a (every edition asks again, so a correction may drop what a departed member wrote), 11a (what a member's own matter must state), 15 and 30 (an author outside learns that some case exists). One change he may meet early: a letter sent by the team voids a held case (23).

## Landing

22 December 2026. `origin/main` merged in without a conflict; the lockfile needed nothing new. The whole tree type-checks, and `biome check` is clean on the three packages changed. No test was run: no package was changed on both sides, and what was changed below are contracts with no code.

- **Made here for others,** each in a contract with no code and no user but this package: `slice/case-drafts`' `nameDraft` takes the open transaction, so a stopped preparation no longer voids the case held before (34); `slice/contradiction`'s `Disclosures` no longer lets a case go out saying that some conflicts could not be read (T1). They replace those two rows of the table above.
- **From harvest map §6 item 367 (a),** Bob's answer on a confidential source, which merged meanwhile (`c9t9tb`): `sayHowTheyKnow`, `HowTheyKnow`, `SourceNotWithheld`, the want `how_they_know`, its place among what only a reader can judge and among what can be expunged (35). This part had no blind check. The build owes: a source withheld with nothing said; the words changed under a held case; the words expunged; a document whose source comes to be named after they were written.
- **Item 366** (an order and a deleted edition) moves nothing here: the statement of the edition before is `slice/case-document`'s form, and what deleting takes is the docket's.
- **Left listed, with why:** the rest of the tables in `case-preparation.md`. The format's changes are code with checks and tests in finished packages and go together in one unit, before this package's code: conflicts, accepted work, self-attested documents, a finding's bias debt, the clause of `hour_told`, and now what is said of a withheld source, with `slice/basis`' new letter. `intake/fetch`'s `day_end`, and `attributionOf` for a member away, belong to branches now being written. The feeds of `slice/bias` and `slice/registers` go with their next rounds.
- **Canon folds:** T3 and T4, folded with harvest map §6 item 368.
- **Notices:** none was open on this package.
- **For Bob:** no question, so there is no `FOR-BOB-case-preparation.md`. To tell him in a line: 5a, 11a, 15, 16, 30, and that a letter sent by the team voids a held case (23).

## Corrected after landing

22 December 2026, with harvest map §6 item 368. The discussion session found two points that went against DEC-102 (Bob, 1 October 2026); each was checked in the old `DECISIONS.md`.

- **By name is by handle** (5b, once 19). `CreditChosen` takes the level alone. The handle is published, never a legal name nor a typed one, so two members can't give one name. `31kwke` now says it. What the published form, its checker and the export of a review copy must change is listed in `case-preparation.md`.
- **No level is carried to a later edition** (5a). `CreditShown.carried` is gone; `last` tells the member alone what they chose last time. `creditAsked` no longer tells a member outside the project that the case has an earlier edition, which `carried` did. That nothing is carried is the discussion session's reading: DEC-102 speaks of an edition whose member has not chosen, and not of one who chose for an earlier edition.

No package uses either item, so no notice is owed. The package type-checks. The build owes: a level chosen for one edition not in force in the next; a correction refused while it rests on a departed member's observation; a member shown their last level, and nobody else; the handle printed for "by name".

## Technical decisions, as recorded in harvest map §6 item 368

> **The contract of preparing a case: credits, checks, and a case checked and held** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/case-preparation.md`, points 5a, 5b and 12 to 35, which holds every other point with its tradeoff). (a) *One act prepares and holds a case, by the owner who would sign it* (`v3y5jf`, `ebenw9`). *Tradeoff:* a second owner who signs prepares it again. (b) *Every edition asks each member again how they are credited; no level is carried from one edition to the next, and what has no answer isn't used, a departed member's included* (`9xr2xx`; read by the discussion session from Bob's "A" to DEC-102, 1 October 2026, not his words). A screen may show a member what they chose last time. *Tradeoff:* a correction may have to drop what a departed member wrote. By name is by handle, never a legal name and never a name typed in the act: that is settled by the same "A", and the contract first had it otherwise. (c) *An owner may ask an author outside a hidden project how they would be named. The author learns that some project has a case not yet published that would carry their words, and never which* (`g7jv8z`, `yw3b6b`); a calculation's author is told the same of their method note (item 356 (c)). *Tradeoff:* they learn that such a case exists. (d) *An observation whose author left without choosing for this edition can't be used, and the owner isn't told that this is why* (`g7jv8z`, `2s39kf`). *Tradeoff:* good testimony is lost, and an owner may wait for nothing. (e) *Each conflict, and each document confirmed by nobody outside, is acknowledged by itself, over how it was shown; a conflict that can't be read stops the case* (`1a89rd`, `mxjzg3`). *Tradeoff:* many conflicts take many acts, and a fault of ours can hold back a sound case for a time. (f) *Whatever would make signing refuse voids a held check, beyond the canon's list; a changed draft doesn't* (`4v8k5m`). *Tradeoff:* one letter sent, or one member's change of credit, voids a held case. (g) *An owner can't prepare a case that rests on what they may not see, and a member who sees less than it rests on isn't given its text.* *Tradeoff:* a case may wait for one person. (h) *In a member's own matter a person named as a private party refuses the case, and the owner states that nothing in it is about one* (`10edsg`). *Tradeoff:* no check can read the words, so it rests on the owner's word. (i) *With an unnamed source, new timestamps wait for the day to end, and what would tell the hour is left out by an owner's act, which the case doesn't say* (`tk2hrm`, `trshaz`). *Tradeoff:* up to a day lost, and a document may read as less confirmed than it is. (j) *An owner says how a source the case withholds knows, or that it isn't safe to say, before it can be signed* (`c9t9tb`, item 367 (a)). *Tradeoff:* no check can tell whether the words give the source away. What carries this out (`sayHowTheyKnow`, the want `how_they_know`) had no blind check, and is to be checked with the code. (k) *A prepared case is rows and not a bundle, and its text is cleared once void or published* (`2tmbhk`). *Tradeoff:* nobody can compare it with the next, and the record's gate doesn't judge it. (l) *Making evidence ready asks for ten documents an act,* a protective limit, told to Bob as done (K1881). *Tradeoff:* arbitrary until measured.
