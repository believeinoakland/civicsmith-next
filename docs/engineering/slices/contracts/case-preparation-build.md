# `slice/case-preparation`, written anew: the design before the code

24 December 2026, for the building session and its workers (harvest map §6 items 482, 496, 497, 517). Read: the contract whole, the main canon entries it cites, `case-preparation.md` and its check, its rows of `OWED.md`, the design of determinations, those of inquiry, projects and understanding in part, and the items used beneath, on their open branches where they have one. The thrown-out code was not opened; nothing was run.

**In short.** One package. Fifteen facts need one holder (§1), nine things a table (§2). Of twelve points of contracts (§5), nine must be settled before the code that rests on them; one may be Bob's (C10). The worst: a court order is met only after the owner has signed; a new conflict with a hidden project leaves a case reading `held`; a case set to publish later may be refused every source, since nobody is signed in; and no act can tell what another team's finding under a determination comes to.

## 1. Facts asked for in more than one place

Everything else asks the function named, once a call. *Eyes* are the call's, or the preparer's in a look made for them.

**F1. May this call act on this draft, prepared case or request?** `doorFor(ctx, named) -> it | unknown`.
- *Asked by:* every op, `preparedFor`, `recheck`, `lastLook`, `readOwedFile`, `heldFindings`, `preparedCaseSeen`.
- *Form:* joined, asked of authority at each call; an administrator who hasn't joined is told "unknown". `NotAnOwner` only to who has joined. A request (`CreditAskId`) is a random id, looked up in each project's scope by `EveryProjectReader`; it opens that contribution and nothing else.
- *Never:* a code, count or position that differs because something hidden exists.

**F2. What does this draft's case reach, and what of it may this call see?** `reachOf(ctx, draft) -> { findings, legs, materials, contributions, calculations, entities, withheld }`.
- *Asked by:* `credits`, `askForCredits`, `NotInTheCase` in all six acts, `readyEvidence`, `homeDetails`, `checkCase`, `concerns`, `weeksToOpen`, `PreparedShown.unseen` and its findings, `method_note`.
- *Form:* over `chainOf` with the project's stances. A document carries what stands behind it: the archive it was cut from, the original of a copy, the file a register's rows came from (capture's `Arrived.from`). Orders, withdrawals and expungings are asked of all of these.
- *Never:* how many are withheld; a finding left out in silence (`in_your_sight`).

**F3. Which document is this, and how is it stated?** `materialOf(document)`, one row: id; own digest; digest of the copy that travels; sealed fingerprint (`originalSeal`); how it travels (`carry`).
- *Asked by:* all that states a document or something made from it, the order of the list, `copy_outdated`, `readOwedFile`, orders, `thinkingOf` (which takes the record's own digest, never the sealed one).
- *Never:* an original's own digest or size, wherever a copy travels or something of a person is in it, stated by fingerprint alone included; nor either of a register's answer that lost a cell.

**F4. What may be told of who gave it?** `sourceOf(document)`, over `attributionOf`: withheld or not, what is shown, who has said that they know them (`said`), what shows it genuine, which timestamps may be shown. Judged before anything else is stated.
- *Never:* `knowsSource` for one who hasn't said (C9); who said it is genuine, in a case; why a timestamp is lacking.

**F5. When, as a case may say it?** `momentOf(instant)`: the day alone, by UTC, where the hour would tell of an unnamed source. The one way an instant enters the document, `StatedInCase.moment` included. The team's own days are by its zone, in another function.

**F6. How is this contribution credited, and by whom?** `creditOf(contribution, eyes) -> { level, name, kept, asked }`, over T2.
- *Asked by:* every place the case names a member, thinking opened included; `chainOf`'s `credits`; `StatedInCase.credit`; the wants; `CreditShown`.
- *Never:* a member's name, or that two contributions are one member's, to anybody else; an edition before, to who hasn't joined.

**F7. What is covered in this document for this case?** `coverOf(document) -> { places, visible, checked } | nobody looked`. `carry`'s `covers`, the notices, `home_details_unchecked`, `home_detail_told` and the case's own words on it come from here. Whether another text tells what is covered is `tellsCovered`, asked of every place that check lists.

**F8. What confirms its capture?** `confirmedBy(document) -> { timestamp, archive, lacking, askedAgain, waits }`: the lacking of `readyEvidence`, `DocumentShown`, the want, `selfAttested` and `acknowledgeForCase`. After F3, F4 and what was left out.

**F9. What does the case say of a conflict?** `conflictsOf(finding)`, over `conflictsToDisclose`, all pages. A page not `whole` is a want. `stated`, `unseen` and `shown` are made here alone.

**F10. What does it say of another team's work?** `acceptedOf(finding)`, over `acceptedWork`: for legs, determinations and late disclosures. `shownTheirs` and `unconfirmed` from `shown` and `caveats`; that the publisher's identity or stake was expunged is said.

**F11. May it go out at all: an order, or unlawful to hold?** `slice/publication` alone (C2). Nothing here keeps an answer.

**F12. Which case and edition is it?** The draft's `stands`, and for a new case `caseIdOf(draft)`: drawn once, kept with the draft in a commit of its own before anything is attested (T3). Whether it is published, and as what: `slice/publication`, by the text's digest.

**F13. Does this check hold, and who may be told?** One table, `CHECKED`: each `RecordCheck` and each want, with its function, `told`, whether it is judged as of now or as of preparing, whether it waits, and its cause. `judge(composed, eyes, asOf)` runs it for `checkCase`, the composer, `prepareCase` and `recheck`; the rows that don't wait are `lastLook`'s. A check or want without a row doesn't compile. What throws or can't be read is that row's fault or want.

**F14. Where does a prepared case stand?** `stateOf(preparation)`, T1, waiting for nothing. Asked by every read, `preparedFor`, `lastLook`, `readOwedFile`, `heldFindings`, `heldStateOf`, the consumer.

**F15. Whose words are these, and are they gone?** `written(act)`: one table for every reason and name. Nothing else keeps a copy: not an item, a feed, a pin or a prepared case's row. *Never* "none was given" for words removed.

Judged beneath, never here: a document's own checks (`slice/case-document`), letters and independence (`slice/inquiry`), a withdrawal (`intake/sources`).

## 2. What goes through several states

**T1. A prepared case.** The first row that fits is the answer.

| Reads | When | Leaves it |
|---|---|---|
| `published` | an edition with this text's digest is in the published record, closed here or not, marked void since or not | nothing; the edition's own life is `slice/publication`'s |
| `void` | a void is written; or T9 finds a cause | nothing. A cause found later is added |
| `undetermined` | a feed or a pin can't be read; or a change is known whose bearing needs a wait (C3) | read again: held or void |
| `held` | otherwise | any of the above; it has no end of time |

- *With void:* T8's clearing; the feed (`heldMovedAfter`) once; a Status, but for `replaced` and `ended`. *With published:* the feed once; credits fixed; outcomes told; text cleared.
- `determination_changed` never comes of a determination that waits (C4). So `stateOf` asks `movedAfter`, which goes by its own feed and never asks `heldStateOf` back: else two held cases would ask each other without end.

**T2. A contribution's credit,** for one edition of one case.

| State | Moved by | To |
|---|---|---|
| none | `chooseCredit` | chosen |
| none | the last published edition showed the very same one | kept: that level, under that name |
| kept, not asked | `askForCredits` | kept, asked: the want ends |
| kept, chosen | `chooseCredit` | chosen; a held case that shows it is void |
| chosen, kept | `expungeMyCredit`, or an owner's expunging | none, and barred from being kept until chosen again |
| chosen, kept | the edition published | permanent; the next edition begins at "kept" |

"Kept" is worked out from the closed prepared case, never written into the new edition. An edition since deleted shows nothing, so nothing is kept of it. `publishing` is never kept; `everything_else` is never wanted. A draft moved to another case (`setDraftCase`) begins again.

**T3. Preparing.** Composed and judged (waits) → nothing wanted, `over` equal → the case's id drawn, if new, and kept → ties attested → *one transaction:* judged again without waiting from the positions pinned (T9), `nameDraft`, the case before replaced, this one recorded.
- Stopped before the transaction: the id and the attestation are taken up by the next; nothing else changed. `DraftMoved`, `DraftStandsElsewhere` and any difference answer `check_moved`.
- The positions of all feeds are read *before* composing, so that nothing slips between.

**T4. A request to be credited.** Put; answered (open still); closed when the edition is published. For an outsider nothing else closes it, and nothing says that the case dropped it. The item goes by the answer, by publishing, and for who has joined also when the case no longer carries it.

**T5. What confirms a document, in one draft.** Not asked; asked, with what came; waits for a day's end; held. A document that comes to travel as a copy, or whose timestamp is left out, goes back to "not asked" for the timestamp alone. `acknowledgeForCase` takes "asked" and "waits". Asked and failed is asked, never held.

**T6. A look for home details, in one draft and document.** Nobody looked; looked (by whom, over which reading, with what was said of each finding); looked, but the document reads otherwise now, which counts as nobody. What was left visible survives a new look and ends by `null` or by expunging: then covered again. Every change voids a case that states the document.

**T7. An acknowledgment.** Over how the thing stood (`AsShown`); ended by any move of that thing; replaced by a later one; its reason expunged, it counts as none.

**T8. The text.** Kept while held or undetermined. Given to nobody from the instant T1 leaves these, or something it quotes was expunged; cleared by the consumer; under a litigation hold kept, unless the expunging went on (C8). Cleared is for good.

**T9. What tells of a change.** A prepared case pins, for each cause, one of three things. The consumer carries a mark, "all dealt with up to here"; a read goes on from that mark, so it is short.

| Kind | For | A change undone |
|---|---|---|
| Feed | findings and bar (`projectChangedAfter`, `questionsChangedAfter`), conflicts, acceptances, sources (`attributionsChanged`), files in use, rows, bias, editions and orders (`movesAfter`), determinations, outward acts (C5) | void |
| Identity: the act, never the value | copies and marks (`carriageLapsed` with `since`), all kept here (credits, covers, words, acknowledgments), method note and checks of a calculation, attestation | void |
| As it stands now | stakes, a tie, a standard, a person's basis, the counsel mark, the preparer's standing, a withdrawal that waits, a calculation's staleness | seen only if it stands at a look |

- An entry that names something the case states voids it, without comparing whether it reads the same again. *Exception:* a feed that says only "may have moved" (`attributionsChanged`): it voids only where the document's source is shown or withheld in the case, or the answer differs. *Cost:* some needless voids.
- The third kind is what `HeldState` already admits. A look that finds such a cause writes nothing, so the case may read held again later; the consumer looks at all of the third kind at each run and writes. `case-preparation.md` lists the feeds asked for; nothing waits for them.

**What a copy put back knows.** Kept: checks and pins, levels, covers, acknowledgments, tombstones. Lost: every text, the consumer's marks, requests, items, salts, and with some packages the feeds' own positions. So a case that was held can't be held any more (C7).

## 3. One spelling

- **A document:** its id. By digest only at three doors (`thinkingOf`, an owed file, the published record), and there F3 turns it.
- **A contribution:** `{ arm, id }`; a word for a document is its attestation's id, never the document's. "The very same" means the same id, or for a word the same member and document.
- **A finding:** question and version, name **and** digest. **An imported finding:** letter for letter.
- **An entity:** the live id after a merge, resolved at each comparison.
- **An address or number found:** the key `slice/content` gives. **A place marked:** its canonical form.
- **`over`, `AsShown`:** a salted digest over canonical JSON of everything told *and* everything composed, withheld things included, the case it replaces too. Something withheld that moves refuses the act and says no more.
- **A late disclosure's key:** the code and the ids of finding, leg and thing; never words, a position or an instant.
- **A bias statement's subject:** by name.

## 4. Where two acts meet

| Pair | Must come of it |
|---|---|
| two owners prepare from one `over`, or one act sent twice | the second `check_moved`; the first stays held |
| preparing, and anything beneath moving | before the transaction: `check_moved`; after: T9 |
| preparing, and a credit chosen, a cover changed, an acknowledgment ended | the same commit order decides; never recorded over the older choice |
| a level chosen, and the edition published | chosen first: `lastLook` refuses the edition; second: `draft_published` |
| `endHold`, and the case being published | in one turn with `publishEdition` either the end stands and signing stops, or `not_held` |
| the edition published, and the consumer before `preparedWasPublished` | published is asked first (T1) |
| expunging, and any act or a composing under way | nobody writes back a text read before; what was composed over it is `check_moved` |
| a hold placed, and the consumer clearing | the hold is asked in the turn that clears |
| a withdrawal arriving, and `lastLook` | `lastLook` waits for nothing and stands in the turn that publishes |

## 5. What the contracts contradict

**Settle first:** C1 to C9. All technical, but C10. *Users* are from `canon uses`: `slice/case-signing` takes `CaseFault`, `CaseWant` and `VoidCause` whole.

- **C1. Handles and slots that have moved.** "`slice/docket` what a case signed today would have to disclose (`registerLateDisclosures`…)" is `slice/docket-signing`'s now, so the start takes `docketSigning: DocketSigning` in place of `docket: Docket`, which nothing else here needs. `OpenedTo`, `LookAgain` and the stances, bar and thinking come from `slice/project-stances` (`projects-build.md`). `understanding` becomes reevaluation's handle, and goes if a research worker finds no use beside `LookAgain`.
- **C2. An owner isn't told of a court order until they have signed.** "Every check before a signature has its one home here, so what an owner is told beforehand is what signing asks again"; `k69p2v`: all "before the first step of signing". But `clearEdition`, which needs a signed edition, refuses `material_under_order`, `material_unlawful`, `words_under_order` and `finding_edition_differs`, and no fault or cause here says so; `order_moved` speaks only of what is *stated* of an edition. *Add* to `slice/publication`, as `foreseeEntry` is for entries: `foreseeEdition(publication, document) -> readonly { refused: EditionRefusal, detail: RefusalDetail }[]`: "What `clearEdition` would refuse this case for but for its signature, all of it, by the same functions; waits for nothing." *Add* here a fourth arm of `CaseFault`, `{ check: "not_publishable", why: EditionRefusal, name: null, hour: null } & FaultPlace`, told to owners, and its row in `CHECK_VOIDS` (`order_moved`, `edition_overtaken`). The order is named only as `slice/publication` lets an owner be told. `lastLook` asks it too. `orderOver` and `unlawfulOver` are asked of what the case reaches and doesn't state (F2: an archive, the file behind a row). For a review copy, `MissingCheck` of `slice/case-drafts` gains the code.
- **C3. Some reads that "answer at once" can't know.** `heldStateOf`, `heldFindings` and `lastLook` wait for nothing, and "Every check a second judging could refuse has [a cause], so no case that signing would refuse is told as held". But a conflict's bearing needs `conflictsToDisclose`, a promise under "the publishing member's call", and `contradictionsChangedAfter` leaves out one "that is a hidden project's still". So a new conflict with a hidden project leaves the case held until `recheck` refuses it. *Should stand,* on `HeldState`: "`undetermined`, … or a change has been told whose bearing on it isn't worked out yet". In `slice/contradiction`, the feed *adds* `{ position, candidate, hidden: true, at }`: "one of a hidden project's, of which nothing else is told; internal". The consumer works out the bearing under the preparer's own context made while they are away (C6), and writes it.
- **C4. A determination that waits voids nothing.** `determinations-build.md` C2, as it stands there: in `movedAfter` and at `determination_changed`, "One that waits (`waiting`) isn't told: a case that states nothing of it is not changed by it." *Add:* "It is told once it waits no more", since then a case that leaves it out is refused. And "nor does it ask how a held case stands" (T1).
- **C5. The two slots can't do what they promise.** (a) `StatedInCase.accepted` answers at once, but `acceptedWork` is a promise, and which findings a determination rests on is known only inside `read`. *Should stand:* `accepted` and `read` answer promises; `movedAfter` doesn't. With C1 of determinations, `determinationsForCases` gives all three. (b) `OutwardActsReader` tells what stands, never that something moved, though `actions_changed` is a cause and a void is for good. *Should stand:* `registerOutwardActs` takes `{ read, movedAfter }`, the second as in `DeterminationsForCases`. *Users:* determinations, action.
- **C6. Nobody is signed in when a case publishes later.** `recheck` and `lastLook` take the context "for them while they are away" (`rab5ae`). `attributionOf` takes "the context of a member's session … for every other class of caller the document is unknown"; `conflictsToDisclose` "the publishing member's call"; `carry` tells what an archive holds "only to a member's session"; `weeksToOpen` a call of "a member's own". By `kernel/ops` a member away has the interface's class and no session. *Should stand* in the first three: "a member's session, or the context made for them while they are away". `weeksToOpen` may stay: it is only a notice, which `recheck` doesn't judge. Otherwise every scheduled case with a source stops.
- **C7. A held case put back from a copy.** Its text "never is [exported]: it is made again from the record", and `HeldState` would still say `held`, though nothing can be signed, and what moved meanwhile is not known. *Should stand:* a `VoidCause` `put_back`: "The team's copy was put back since: its text is gone, and what changed can't be told." It has an item. *Add* `casePreparationRebuild(preparing) -> OwnerRebuild`, which writes that void, unless the edition is published, starts the feeds past the last position given, and draws new salts. Determinations on it read undetermined, as `4v8k5m` has it. *Users:* the root, case-signing.
- **C8. Texts are cleared under a litigation hold.** The consumer "clears the text of every case that was replaced, ended …", with no word of a hold, while `preparedCaseSeen` lets a case be held by its id. `6v3f9w`: "Nothing named in a litigation hold is purged"; `slice/case-drafts` keeps versions for that. *Should stand:* "Under a litigation hold on the project or the case the text is kept until the release, and no read gives it; what an expunging removes that goes on under a hold, goes." *Add* `registerPreparationHolds(preparing, holds: DraftHolds)`, with the default that a hold stands. *Users:* action.
- **C9. Wants and causes that are missing.** (a) `OWED.md`: a vouching member "who hasn't said whether they know the source". *Add* `{ want: "knows_source", for: { attested } }`, told to owners, "Whose it is is not said", met by `sayKnowsSource`; in `WANTED_AS` it is `withheld_source_misstated`. (b) `CHECK_VOIDS.finding_moved` is `["finding_moved"]`, but the check is "a version, **bar or grade** moved since"; `bar_changed` stands under no check. *Should stand:* `["finding_moved", "bar_changed"]`, and the cause `finding_moved` gains "or its strength reads otherwise".
- **C10. Possibly Bob's: parts of a page that an earlier copy stood in for** (`PagePart.reused`; `OWED.md`). No contract has the check before signing, `slice/looks` lacks the authority `ratification`, `slice/case-document` has no place for the answer, and the canon has no entry on reuse. *Recommend:* `readyEvidence` fetches each such part once a draft and keeps what came (same, changed, not to be had, not tried and why); nothing is refused (`y120j7`); the owner gets a notice `part_checked`, and the case says of a page how many parts were reused and what the check came to. *Cost:* requests to the source, which learns that somebody looks and a field more in a published case. What readers are told, and that the source is asked again, seem Bob's. It is an addition of its own; nothing waits for it.
- **C11. Weeks of preparing aren't counted.** `slice/network` counts steps and drafts (`NetworkStart.worked`). *Add* `preparationsWorkedAfter(preparing, project, after, limit)`, in the form of `draftsWorkedAfter`, telling of each authored act and never whose. *Users:* network. It can follow.
- **C12. Small, technical.** (a) `readOwedFile` takes "the context as `recheck` does" but has neither `NotAnOwner` nor `PreparedByAnother`: add both. (b) `endHold` refuses `not_held` though the state is `undetermined`: an owner should be able to end that too. (c) `preparedWasPublished` should refuse `edition_unknown` for an edition of another text. (d) `CreditShown`: say that an edition since deleted keeps nothing. (e) `case-preparation.md` says that a request's id is sealed: it is random (F1). (f) *Add* `preparationsResting`, as `draftsResting` of `slice/case-drafts`: capture asks what rests on a document before it is limited, and a held case does.

**`OWED.md`, row by row.** Taken in: the withheld source's fields (F4, C9); `thinkingOf` (F3); `carry` awaited, with `register_extract` and `list_withheld` (F3); a register's row by `extractOf`, its names weighed, `rowsMovedAfter` (T9); home details and seals (F3, F7, T6); late disclosures (F10, §3; `null` where untold); another team's work (F10); the composer (F13, §6); reused parts (C10, apart); weeks (C11, may follow). *Met by the contract as it is:* the warning that a publisher's words may name a hidden record (`conflict_stated`). *Not here:* the row of `slice/case-signing`, which passes ours on; the docket's look for home details, since ours belongs to a draft (`HomeDetailsShown` can be its pattern). Folding the reuse of parts into the canon goes with C10.

**Known faults.** `faults-on-main.md` and `contract-findings.md` have none of this package. Of the old code's 26 defects (16 within one part, 4 in shared code, 6 across parts) only the classes are known here. Sight and names: F1, F2, F6. The hold: F14, T1, T9. Acts that meet: T3, §4. Words that outlive an expunging: F15, T8.

## 6. How it is divided for building

**One package.** The best line there is runs beneath: what members and owners *decided* for a draft (credits, home details, what is left out, how a source knows, acknowledgments, their expunging: some 36 KB of contract), and above it composing, checks and the hold (some 90). It isn't clean: nearly every decision asks what the case reaches and how a thing stood when shown, which only composing knows, so the lower would need a slot of about four questions, the upper some ten reads and a feed. The facts most at risk (F2, F3, F6) would stand on the line. *I recommend against it.* But the contract is 116 KB, about 125 after §5, which is what the docket had when it was divided, so the coordinator decides. If a builder is compacted, that is the line.

| Section | Holds | Of the contract, KB | Source, KB |
|---|---|---|---|
| 0. Spine | tables, F1, F2, F12, F15, `over` and `AsShown`, the wrap of an act, positions, items' shape | 8 | 55 |
| 1. Material | F3, F4, F5, F7, F8; T5, T6; `readyEvidence`, `leaveOutOfCase`, `sayHowTheyKnow`, home details | 15 | 80 |
| 2. Credits | F6, T2, T4; `credits`, asking, choosing | 11 | 40 |
| 3. Composing | findings, chain, calculations, searched, timeline, actions, determinations, people, lens, thinking; F9, F10; both slots | 7 | 95 |
| 4. Checks | `CHECKED`, wants, notices, `checkCase`, acknowledgments (T7), the composer | 33 | 75 |
| 5. The hold | F14, T1, T3, T8, T9; preparing, reads, `endHold`, consumer, feeds, rebuild | 20 | 60 |
| 6. For others | signing's five, determinations' three, holds, late disclosures, expunging | 18 | 35 |
| 7. Joining | `edge/words`, `app/plane` | | small |

**Shared, changed only by the lead:** section 0, the type of what is composed (each part beside what it rested on, so that pins come of composing and nobody writes them by hand), the shape of `CHECKED`, and the signatures of F3, F4 and F6.

**Order:** §5 written and read against the whole contract by somebody who didn't write it (rule 13); 0; 1 and 2 side by side; 3; 4; 5; 6; 7. Section 3 is two workers' if in doubt: chain and calculations; the rest.

**Size:** about 440 KB of source (the first build had some 430) and 280 KB of tests (an estimate). Each whole reading (rule 14) in three parts: 0, 1 and 2; 3 and 4; 5 and 6, whoever reads the last also holding `CHECKED`.

**Beneath it first,** with code: inquiry, project-stances, publication with C2, sources and content with C6, contradiction with C3, docket-signing, registers. Determinations and action give only a slot: tests stand in for them.

**For the research workers first:** as what work a tie is attested, since "a later attestation for the same work product takes the place" and one case has many editions and owners, and how one package calls `attestTies`, an op; what each provider answers once a document is expunged, so that F2 can tell gone from withheld; what a kept file's `Arrived.from` asks of `withdrawalsWaiting`; which reads of a person's basis cover every place a case names someone (`0pq0q9`).

## 7. The tests worth writing first

1. **`CHECKED` walked:** each check and want made to fail alone, on a case that passes; `checkCase`, the composer, `prepareCase`, `recheck` and the state must agree, and each held case refused by `recheck` must read other than `held`.
2. **T9 walked:** each cause done, then done and undone between two looks; state, feed, item and text after each.
3. **T1 walked,** with a stop at every step of T3 and between publishing and `preparedWasPublished`.
4. **Orders and unlawful material (C2),** by the original, the sealed form, the copy, the archive and the file behind a row: told before signing, never first by `clearEdition`.
5. **Two owners, one who sees less, a member outside, an absent project:** every op, refusal, count, item and notice; the outsider learns nothing of an edition before.
6. **T2 walked over three editions,** with a member who left, a cover changed, an expunging, and an edition deleted.
7. **One document in every form** (whole, cleaned, covered, photo, extract, fingerprint alone): the whole text and every owed file searched for the original's digest, a covered address in each place `home_detail_told` lists, and an hour.
8. **A scheduled case (C6):** the same case judged in a session and away gives the same answer.
9. **Two held cases of one project,** a determination on each: neither voids the other.
10. **Expunging:** one word in every place, one act, then every table, item, feed and text searched, with a hold and without.
11. **The pairs of §4,** each begun before the other's transaction; and a copy put back (C7).

## Decided by the coordinator (Port #11, 24 December 2026, under items 208 and 243)

- **One package.** Its only line runs through the facts that are easiest to get wrong. *Tradeoff:* 125 KB is what the docket had when it was divided; if a builder is compacted, the line in §6 is taken.
- **C6 waits with publishing at a set time,** which comes after the beta (item 82): the contracts say so, and nothing beneath is changed for it now. A large case carried on while its signer is away waits for them. *Tradeoff:* that case takes longer.
- **C10 waits** until this package stands; it is asked of Bob then.
