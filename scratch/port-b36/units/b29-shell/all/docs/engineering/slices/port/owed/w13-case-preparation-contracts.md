# `w13-case-preparation-contracts`: the contracts of `slice/case-evidence`, `slice/case-checks` and `slice/case-preparation`, on paper

The papers have left `splits/contracts/` and are the contracts of [`slice/case-evidence`](../../../../../packages/slice/case-evidence/contract.ts), [`slice/case-checks`](../../../../../packages/slice/case-checks/contract.ts) and [`slice/case-preparation`](../../../../../packages/slice/case-preparation/contract.ts); what was worded anew then is in [`w13-names.md`](w13-names.md). They were made from the contract of `slice/case-preparation` as `main` had it at `b63c016a9`. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-case-evidence.ts` | 73,759 | 74,982 |
| `slice-case-checks.ts` | 88,611 | 89,557 |
| `slice-case-preparation.ts` | 47,472 | 48,712 |

**Three pieces, as drawn.** `slice/case-checks` came to 88,955 bytes at first, some 90,100 bound. It was brought down by writing the table of checks a line a check, and has 440 to spare under 90,000: whoever adds more than that cuts it first, at its composing half. It has two checkers, who part before `OnlyAReader` (about 45 and 44 KB). The others have one each; `slice/case-evidence` is at the very bound, 75,000, from which it has two.

`main` has the 114 items of the drawing's list, none more and none fewer. By script each stands in exactly one paper, where the drawing has it, but for `RegistrationRefused`, which each start has, and four that are divided: `startCasePreparation`, `expungeFromPreparation`, `CASE_PREPARATION_ITEMS` and `VoidCause`. 67 read as they did, word for word, but for where lines break and how a constant is declared; 47 are changed as said under "Met", among them those that only name the package of an item that stands elsewhere now. No paper passes an item on. The papers were type-checked together with every paper on `main`, with those of wave 12, and with the slots that `slice/determinations` and `intake/withholding` have for them.

## Met

On paper, for the units that write the code to make true. The notices are closed by the pull request of the piece named, not by this one.

In all three, a litigation hold on any case of a project stops a confidential expunging there as one on the project does, and is recorded on one that goes on, as in `slice/review-copies`; `over` is the project.

**`slice/case-evidence`**

- `reachOf` (`ORDER.md`, "Contract first"). Settled: a calculation's inputs, a standard's text, an occurrence and a derived connection do bring in documents that the findings' chain doesn't name; a register's row brings in none but the kept file its leg names. So the piece takes the handles of `substrate/analysis`, `standards`, `obligations` and `ties`. It is asked by a draft's findings or by those a prepared case pins, since a draft's words may change while its case is held. It says of each thing whether the call may see it. What stands behind a document (`behind`) is asked for orders, deletions and withdrawals, and told to nobody.
- `materialOf`: one answer for a document, in a member's own session alone. What is hidden and what can't be told apart from it read alike (`unseen`); `gone` is said only where the removal tells that the call could have seen it. `bytesOf` gives an owed file, and never another copy in its place.
- `momentOf`, `creditOf`, `evidenceStill`, `evidenceMovedAfter`, `creditsPublished`: as drawn. With no context `evidenceStill` says nothing of what may be told of a source: the feed of `intake/sources` tells that, from the position `whatMoved` keeps, so what was once settled isn't untold again. What each edition showed of a credit is kept here, so nobody asks a closed case.
- `chooseCredit` is never refused as `not_in_the_case` for everything else (the drawing's second upward place).
- C9 (a): `askForCredits`, `creditAsked` and `SourceHere.unsaid`. The word whether a member knows a source is asked of that member. Whether they may see the source their own call alone can tell: `chooseCredit` notes it of every source of the document, named or withheld, and until it has, the word is `unsaid` and the case waits, so that "does not know them" is never stated of somebody nobody asked. The owner's want is in `slice/case-checks`.
- `nhg82s7ke` (`k8jkfx`): one cleaned copy of a member's document, in a case and on its docket. `nqety7pt7` (`vkn739`, item 596): a street in the lists of what an agenda names is no ground here, and one printed in a document a case carries is covered until a member says that it is no person's home. Closed by this piece.
- `nf6xb9f2p` (`7jqj2r`, item 606): `expungeFromEvidence`, with the notice `taken_from_the_last` and the fault `not_publishable` of `slice/case-checks`. Closed by that one, the later of the two.
- C12 (d); the timestamp's token over a sealed fingerprint is kept here, since `timestampMade` keeps nothing, which no design had said.

**`slice/case-checks`**

- `composeCase` with its pins; `judgeCase`, `judgeCaseNow`, `whatMoved`, `seenOfCase`. The names are not `judge` and `judgeNow`, since `kernel/record` has the first.
- **One table,** `CHECKED`: each check's wants, causes, what tells of it, as of when it is judged, and whether the last look asks it. Its lists are exact. Tried on the types: a check without a row, a cause in none and a want in none don't compile; nor does a value whose line lacks a cause or a want, or has one too many. `WANTED_AS` and `CHECK_VOIDS` are read from it; `UNREAD_AS` stands, since it goes by the parts of a case.
- `nrqwadcb6` (C2): the fault `not_publishable`, by `foreseeEdition` and `unlawfulOver`, told to owners before the first step of signing, with its rows in the table. A deletion as unlawful to hold of anything the case reaches is told though something is still wanted; `foreseen` says when the published record couldn't be asked the rest, there being no text yet. `FORESEEN_VOIDS` gives the cause of each of its reasons, and `whatMoved` asks it too. A next edition is judged by its own documents.
- `n1psj4xka` (C4): `DeterminationsForCases` and `determination_changed`. `npg7vb2t8` (C5): `read` and `accepted` are promises; `registerOutwardActs` takes `{ read, movedAfter }` (`OutwardActsForCases`). `nq3g8n7s6` (C9 (b)): `finding_moved` has the cause `bar_changed`.
- `nxvmjcb0z`: `composeCase`: an address the record no longer tells is stated as `null`, and one it tells never is.
- The four places that pointed upward end as the drawing has it. `MovedCause` is what moved; `VoidCause`, with `replaced`, `ended` and `put_back`, is `slice/case-preparation`'s, **against the drawing's table of users,** which gives the name to this piece: `slice/case-signing` says by it why a prepared case is void, for any of the causes, so its line doesn't change.
- "Withheld first, consent last" is a rule in both contracts, word for word.
- `caseWasPublished` and `tellOutcomes`: `slice/determinations` lives in the meaning scope and can't join a project's transaction, so what it is to be told is written in the closing commit and told after it, again until it is.
- `OWED.md`: `knows_source`, `genuine_stated` and the notice `shown_genuine_by` (a member who hasn't said whether they know the source; `GenuineKept`; who said that a document is genuine); `thinkingOf` given the record's own digests; a register's row by `extractOf`; the docket's `registerLateDisclosures`, `null` where untold; `acceptedWork` awaited, and `publisherRemoved`; the composer with `sees`, `stands` and `mayShow`. That a publisher's words may name a hidden record is told by `conflict_stated`, as before, with `readInPart` now (`w9-contradiction-contracts`).

**`slice/case-preparation`**

- `n6h98r47s` (C3), as wave 9 left it: `HeldState`. `contradictionsChangedAfter` tells the sides, so whether a conflict bears on a case is known at once in all but one case, a side elsewhere in a document that a leg cites; that, and a document whose source may be told otherwise though the case shows none, read `undetermined` until the preparer settles it by an act of their own, `settlePrepared` (new), or signs. `readPrepared` is a look and changes nothing. A conflict that only a hidden project's run has judged is in no feed, and signing refuses no case for it.
- `n1ns85q53` (C8): the rule on the text, `registerPreparationHolds`, `preparationHoldReleased`. `nd8qpwt1t` (`zvg7vw`): what prompted a hold and the notices about it are not kept here; `registerPreparationHolds` says so.
- `ncq1cdkmv` (C6): met by promising nothing without the signer signed in: `preparedFor`, `recheck` and the section "for the package that signs". It closes with this piece. What waits is publishing at a set time (item 82), which needs `attributionOf`, `conflictsToDisclose` and `carry` to answer for a member who is away.
- C7: `put_back`, and a rebuild in each piece. C11: `preparationsWorkedAfter`; `evidenceMovedAfter` and `acknowledgedAfter` tell the acts of the other two. C12 (a), (b), (c) and (f): `readOwedFile`, `endHold`, `preparedWasPublished`, `preparationsResting`, the last by `caseStates` of `slice/case-checks` (new), which alone reads the pins.
- T3 stands before `CaseNotReady`. **As what work a tie is attested:** under the prepared case's own id, drawn and kept with the draft before, called through `kernel/ops`' `call`.
- `checkCase` is here, and says which prepared case a new one replaces.

**All three**

- `n87qzr6va` (`j69h1r`, item 556): each piece says by its own declaration and readings which tables travel. None is a source's, and none is sorted into the class of a complete copy alone. Closed by the last of them.
- Every expunging asks for the password and is terminal (`21ce86`, items 462, 463 and 539): `expungeFromEvidence`, `expungeMyCredit`, `expungeFromChecks`, `expungeFromPreparation`. Three feeds tell what was removed under a hold, with `over`, always the project. Of what a member removed of their own no name is told.
- Every refusal that names something tells it as a fact, and passes on what was told beneath (rule "what a refusal tells").
- "To be settled before code": the first above. The second: `documentsGone` tells by `remains.limitedTo` who could see a document; where it tells nothing, the document reads `unseen`. The third: `withdrawalsWaiting` is asked of a document and of all that stands behind it. The fourth: the recorded basis of a person is the draft's own (`DraftPerson`), with its cites, compared at each look with the one the case was prepared with (`draftHeld`), since `4v8k5m` voids by it though it doesn't by the draft's words; the places a case names someone are the document's own fields. Whether whoever prepared still sees all of it is asked at each look too, by `JoinedReader` and `HiddenReader` of the projects that open what isn't open to all.
- C10 is not promised, nor built for. C1: the starts. Neither `Understanding` nor `Reevaluating` has any use left beside `LookAgain`, which comes from `slice/project-stances`.

**Added since,** by [`six-case-signing-contracts.md`](six-case-signing-contracts.md), which says why: `preparedWithheld` with `PreparedWithheld`, `CaseComposed.withheld`, and what `RecheckDetail`, `PreparedShown`, `CaseAsked` and `CASE_PREPARATION_PACKAGE` say.

## Owed by others

**One job beneath, before this family's code.** The papers count on each: without them a case could be told as held which signing would refuse. Each is a read at once, without a caller, that applies no sight and is shown to nobody.

- `substrate/organisations`, new `tiesMark`: "Takes the handle and a project, and answers a mark of the ties disclosed to it, opaque: another once one was disclosed, or a disclosed tie was corrected, withdrawn or expunged, and the same while none was." For `tie_undisclosed`; `disclosedTies` answers a member's call alone.
- `substrate/analysis`, new `standingMark`: "Takes the handle and a calculation, and answers a mark of how it stands, opaque: another once its method note, a check of it or a binding changed, or an input was found to read otherwise, and the same while none did; `null` for one not held." For `calculation_misstated`; `staleSince` takes a call, and tells of the inputs alone.
- `slice/question-reading`, new `originsMark`: "Takes the handle, a question and a version, and answers a mark of which of its legs share an origin, opaque; `null` where that can't be told." For `independence_misstated`; `chainOf` is a promise.

The rest, by package. None of them has code that uses this family but `edge/words`.

| Package | Uses today | What changes |
|---|---|---|
| `slice/case-signing`, contract | `CaseFault`, `CaseWant`, `CaseNotReady`, `NotHeld`, `PreparationId`, `PreparationUnknown`, `PreparedByAnother`, `Preparing`, `ProjectUnknown`, `VoidCause` | `CaseFault` and `CaseWant` from `slice/case-checks`, `ProjectUnknown` from `slice/case-evidence`; the rest stays, `preparing` in its start too. It passes on `not_publishable` and the new wants as they are. Its comments on `CreditShown` name `slice/case-evidence` |
| `slice/determinations`, contract | no import; `HeldCases`, made by the root | nothing in `HeldCases`. It gives `determinationsForCases` (its C1), of the type `DeterminationsForCases` of `slice/case-checks`; its comment on `outcomesPublished` names that package |
| `slice/action-dates` (wave 14) | `outwardActs` of `slice/action` | answers `OutwardActsForCases` of `slice/case-checks`: `read` as today, `movedAfter` new. That is a type alone |
| `slice/litigation-holds` (wave 14) | `CaseReader`, by the root | `registerPreparationHolds` and `preparationHoldReleased` of `slice/case-preparation`, with `Preparing` in its start or by the root as for `slice/case-drafts`; what it answers `askHold` for a project counts a hold on any case of it, one only prepared included; three feeds of removals in place of one, with `over`, `by` being `null` in that of `slice/case-evidence` where a member removed their own |
| `edge/words`, source | the codes, by one package | the codes under three; new: `not_publishable` with the reasons of `EditionRefusal`, `knows_source`, `genuine_stated`, `shown_genuine_by`, `taken_from_the_last`, `put_back`, `preparation_holds_registered`; what `creditAsked` says by `sayKnows`; the acts `expunge_from_evidence`, `expunge_from_checks` and `settle_prepared`; `foreseen` where it is `false` |
| `app/plane` | nothing yet | below, "Owes" |
| `slice/case-drafts`, tests' world | a comment names `slice/case-preparation` for the composer | names `slice/case-checks`, when next opened |

- `slice/network`: `NetworkStart.worked` takes `preparations`, a reader for a project as `drafts` is, once `slice/case-preparation` has its code. It is given three: `preparationsWorkedAfter`, `evidenceMovedAfter` and `acknowledgedAfter`.
- `intake/withholding` needs no change: the root lists `slice/case-preparation` in `resting`.
- `slice/project-stances`: `thinkingOf` and `OpenedReader.tellsOfSource` take what a case withholds by digest; `slice/case-signing`'s design (C4) asks for ids. The papers here are written to the digests. If its owner changes that, one sentence of `composeCase` follows.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 13: 1 + 3 + 2, the two being the job beneath and the one of names, both before the code; one job more in "In short". "Contract first": as it is, and written. The likeliest to be compacted: `case-checks` 190 of source, 90 of contract.
  - `splits/README.md`, the row of case-preparation: `case-evidence` 74 (75 bound), `case-checks` 89 (90 bound, two checkers), `case-preparation` 47 (49 bound), measured on the contracts.
  - `splits/case-preparation.md`, at its head: "The contracts are in `contracts/`. `VoidCause` stays with `slice/case-preparation`, and what moved is `MovedCause` of `slice/case-checks`; `judge` and `judgeNow` are `judgeCase` and `judgeCaseNow`; `slice/determinations` is told after the commit, by `tellOutcomes`: see [`w13-case-preparation-contracts.md`](../port/owed/w13-case-preparation-contracts.md)."

## Owes

For whoever writes the code, by piece. There is none of today's, and none to look for.

- **Written to.** The papers of wave 12 as `claude/w12-projects-contracts` had them at `ea48f1691`, on `main` since by pull request 637, unchanged: `LookAgain`, `OpenedTo`, `stanceOf`, `stancesTaken`, `barOf`, `thinkingOf`, `projectChangedAfter`. Those of waves 4 to 11 as `main` had them. `registerEvaluations` of `slice/projects` is not filled: readiness needs recorded runs that no check here is.
- `slice/case-evidence`: *its writing parts in two:* what is reached, the material, its confirmation and its covers, with `bytesOf`; and credits, asking, removing, the feeds and the item. The three tables (a credit, what confirms a document, a look through one) are the code's shape. The signatures of `reachOf`, `materialOf` and `creditOf` come first.
- `slice/case-checks`: *its writing parts in three:* composing, with both slots; `CHECKED` and `judgeCase`, with the notices and the acknowledgments; and `whatMoved`, `judgeCaseNow`, the composer's `stands`, `sees` and `mayShow`, late disclosures and removing. `CHECKED` and the type of the pins come first: a pin is made where its part is composed.
- `slice/case-preparation`: one writer. The two rules at its head and the order of preparing are its shape. The consumer's mark goes on only as `CaseMoved.untold` allows.
- `app/plane`: `startCaseEvidence`, `startCaseChecks`, `startCasePreparation`, in that order, after `slice/project-stances`, `slice/docket-signing`, `slice/review-copies` and `slice/network`. It gives `slice/case-checks` `JoinedReader` and `HiddenReader`, and it and `slice/case-evidence` the drafts' handle. In `src/own.ts` the three packages, readings and rebuilds. Beneath it gives: `preparationsResting` to `intake/withholding`, with the package in `resting`; the three readers of weeks to `slice/network`; `heldFindings`, `heldStateOf` and `heldMovedAfter` as `HeldCases`; `preparedCaseSeen` in `CaseReader`. In a build without `slice/action-dates` or `slice/determinations` it gives each slot one that answers nothing and that nothing moved; till a slot is filled no case is prepared.
- *The tests' worlds.* No world of another package starts any of the three today. That of `slice/case-evidence` starts what it rests on; that of `slice/case-checks` adds the first piece, that of `slice/case-preparation` both, for real. Later those of `slice/case-signing` and `slice/litigation-holds` start all three. The two slots are filled by hand until their owners have code. The case "withheld first, consent last" is tested over the real three.
- *A starter* for `slice/case-drafts` and `slice/review-copies` **is worth it now:** `tools/world-drafts`, a package beside `tools/world-published`, taken by the worlds of the three pieces, `slice/case-signing` and `slice/litigation-holds`. It can't stand in `tools/world`, which rests on `slice/inquiry`, whose family it rests on; the two packages' own worlds start by hand, since Turborepo refuses the circle. One for the three pieces themselves is not: two packages above would take it, and the pieces couldn't.

**In what order, and in how many pull requests:** five, `main` whole after each. The family needs the code of waves 4 to 10 and 12, and of `slice/case-drafts` and `slice/review-copies`.

1. *What is owed beneath, one job:* the three marks. `substrate/organisations`, `substrate/analysis`, `slice/question-reading`. Three packages.
2. *The names, one job:* `slice/case-evidence` and `slice/case-checks` are made as contracts alone, `slice/case-preparation`'s contract becomes its paper, and `slice/case-signing` takes its three types from the new names. Four packages, and nothing passed on: nobody else has a line to change. Each `CLAUDE.md` says that the contract has no code. After the contracts of waves 9, 10 and 12 are on `main` as contracts.
3. *`slice/case-evidence`,* with `app/plane`, `edge/words` and `tools/world-drafts`. Four.
4. *`slice/case-checks`,* with `app/plane` and `edge/words`. Three. A review copy shows its evidence from then on.
5. *`slice/case-preparation`,* with `app/plane`, `edge/words` and `slice/network`. Four.

Unlike a family with code of its own, the three needn't land together, since the old package has none to go whole. No user changes after the code.

- **For Bob:** nothing new. What members see that no design had: a removal of two kinds of words takes two acts, as the drawing says; and an owner is told that somebody whose word a case carries hasn't said whether they know the source, never who, which `c9t9tb` asks.

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `4jh774`, title: "`slice/case-preparation`: a case checked and held, ready to be signed". Why: "One package keeps the prepared case, so that where it stands has one answer, and the package that signs asks it alone." Body: "Showing an owner what their draft's case would be and what stands against it; recording the case and its check, unsigned, for as long as the project chooses; where each prepared case stands, worked out at each read; and what the package that signs, and those that rest on a held case, are given of it. What a case rests on is `slice/case-evidence`'s, and composing and judging it `slice/case-checks`'."
- A new package entry beside it, in `z5e3v3`, tier slices. Title: "`slice/case-evidence`: what a draft's case rests on, and how each thing in it may be told". Why: "Which document is meant, who gave it, what of it is covered and how a member is credited have each one holder, beneath all that composes or judges a case." Body: "What the case of a draft would reach; for each document which file travels, by which fingerprint, what may be told of its source, what is covered and what confirms it; the level at which each member is credited, chosen by them; and the day alone, where the hour would tell of a source. It composes no case and knows no check."
- A new package entry beside it, in `z5e3v3`, tier slices. Title: "`slice/case-checks`: composing a case and judging it before anyone signs". Why: "Every check has one home, so what a member is told beforehand is what signing asks again." Body: "The case composed from a draft and the record; every check that must hold before a signature, in one table, with what makes each void and what tells of it; what an owner acknowledged; and the slots by which outward acts and determinations enter a case. It keeps no case."
- The keys that `slice/case-preparation` implements today, divided by script, by which paper cites them or an entry under each:
  - `slice/case-evidence`: `d9hd76`, `gmhdxy`, `51xhbz`, `8vyyc6`, `5fgybq`, `enk06k`, `nh5h20`, `hj6zp1`, `5mwm51`, `qf5gjf`.
  - `slice/case-checks`: `h3n85m`, `gmhdxy`, `mha29n`, `8vyyc6`, `da63c0`, `5fgybq`, `nh5h20`, `5mwm51`, `76b65q`, `e38jqt`. `da63c0` is cited by no item, on `main` neither; it goes where `person_without_basis` is judged.
  - `slice/case-preparation`: `4jh774`, `d9hd76`, `gmhdxy`, `8vyyc6`, `5fgybq`, `enk06k`, `nh5h20`, `hj6zp1`, `5mwm51`, `76b65q`, `e38jqt`.
- `k69p2v`, `4v8k5m`, `rab5ae`, `6v3f9w`, `zvg7vw`, `zx7qjw`, `pqeqn9`, `vby91z`, `k8jkfx`, `vkn739`, `7jqj2r`, `y120j7`, `0pq0q9`, `72kdx3`, `21ce86` and `j69h1r` hold as they are.

## Must act

- `slice/case-preparation` * -> none: no contract on `main` changes; the papers are documents.
