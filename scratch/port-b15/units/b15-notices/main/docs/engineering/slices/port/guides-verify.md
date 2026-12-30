# `slice/guides`: blind verification

Judged against the canon entries the package cites, `contract.ts`, its dependencies' contracts and the four standards groups. The package's own tests were read, not run. "Probed" means a case of the verifier's own, run in workerd over the package's test helpers; everything else was found by reading. Paths are under `packages/slice/guides/`.

No guide was found in force out of its order, no unseen project's proposal showed through a list, page or refusal, and every citation's title matches the canon.

## Defects

**V1. An invisible citation passes as a source.** `src/shapes.ts:28` (`shows`), used at `src/judge.ts:62`.
`shows` treats only white space, `Cc` and `Cf` as nothing. A route whose citation is U+3164 (Hangul filler) alone has no fault; by the same test U+2800 (blank Braille) passes as a label. *Probed:* `checkGuide` answers no fault for either. Such a procedure guide can be adopted and shown with no visible source.
*Breaks:* `0g18m6` (a sourced guide); `RouteUnsourced` ("its citation is blank").

**V2. The assistant's own position is refused once the guide it names leaves the team's.** `src/procedures.ts:147`.
Another member's guide ends the assistant's page of `procedureGuides`, is then withdrawn, and the next page answers `position_malformed`. A member with the same position goes on. *Probed:* position `GUD-2026-0001:2`: assistant `position_malformed`, member accepted. The existing paging case tests a member only.
*Breaks:* `PositionMalformed` ("not one this read made"). A fix must not let the assistant tell another member's guide from none.

**V3. A position tells the assistant how many acts a guide has had.** `src/procedures.ts:131-135`.
The position is `id:n`, with `n` the adopting act's number in the guide's history. *Probed:* a team guide shared three times, withdrawn and adopted again gives the assistant `GUD-2026-0001:7`. `guideHistory` is closed to that class.
*Breaks:* `guideHistory`'s promise ("Admitted to a member's session"), by a count.

**V4. One act is recorded at two instants.** `src/acts.ts:76` and `:96` (`move`); `:117` and `:76` (`hold`).
`record` and its caller each read the clock. *Probed* with a clock that moves at each read: `adoptedAt` ends `.253Z` and the history's adoption `.252Z`; `Guide.at` ends `.250Z` and the history's writing `.251Z`. The tests' clock stands still, so none sees it.
*Breaks:* `GuideStanding` ("by whose act and when") against `GuideAct.at`, two answers for one act.

**V5. A kind's name in capitals can be another kind.** `src/judge.ts:137`.
The name is composed (NFC) before its letter case is folded and not after. *Probed:* a guide for a name written U+0390 is not found by its capitals U+0399 U+0308 U+0301. Nor is `İstanbul` found by `istanbul`; whether those two should match is a choice to state.
*Breaks:* `DocumentKind` ("the same kind when they differ only in letter case or spacing").

## Gaps

**V6. A refused `runOf` is read as a run for the team.** `src/held.ts:74`.
`run.ok && … : null` turns any refusal into "no member". The assistant would then be given the team's guide in place of its member's, and nothing would say so. Read, not probed. `run_absent` for the call's own run is not expected, so it should throw. No case covers a refused `runOf`, or an assistant whose `run` is `null` (`:72`).
*Source:* `guidesInForce` ("by the guide its member's checklist shows … or by none"); `19f91f` (an exception means a defect).

**V7. The machine's words pass as the member's own with one space added or the routes reordered.** `src/proposals.ts:159`.
Only the whole body, compared exactly, is refused. *Probed* with `own_words` on a procedure draft: routes reordered, one route dropped, a trailing space, a zero-width space, and another kind of action were each accepted. In the reordered, dropped and other-action forms every remaining route is the machine's to the letter.
*Source:* `eg4sh8`; `acceptGuideProposal` ("words that are the proposal's to the letter are not the member's own"). How far to go is a choice; comparing the routes' texts as a set, without spacing and invisible marks, would close these five.

**V8. `standing` is exported as if it could not be rebuilt.** `src/tables.ts:25`, `:60`; `test/declared.test.ts:11` holds it so.
Each column can be worked out from `guide` and `act`: kind and purpose from the body, state, member, instant and order from the acts. The table's header says it is kept only to save reading the history.
*Source:* `j69h1r` ("A table that can be rebuilt travels as its rule, not its rows"); `declareTable`'s `derivedFrom`. If it is to stay exported, for instance because nothing rebuilds it on arrival, that needs saying.

**V9. `listGuides` takes a position it did not make.** `src/reads.ts:120`.
Any guide's id is a position, whatever the filter. *Probed:* `purpose: "procedure"` after a reading guide's id is accepted. It tells a member nothing hidden.
*Source:* `PositionMalformed`.

**V10. The limit on a reason does not hold for setting a proposal aside, and the contract does not say so.** `contract.ts:137-156`, `:629-637`.
`GUIDE_LIMITS.reason` is 500, "characters in a reason". *Probed:* `setAsideGuideProposal` takes 2,000. The longer limit is `kernel/work`'s (`parseSettingAside`); the two doc comments should tell them apart.
*Source:* `xh1y8s`.

**V11. No test shows that a member's own guide in force is the one written last, not adopted last.** `src/reads.ts:60`; `test/workers/reads.cases.ts:52`.
Ordering by `placed` instead of `written` would pass every case, since none adopts a member's older guide while a newer one stands. *Probed:* the code is right today.
*Source:* `guidesInForce` ("the caller's own written last"); `253k7z`.

**V12. `startGuides` is run by no test.** `src/start.ts:112`; `test/workers/support.ts:206` starts through `startOver`.
Neither its binding to the release's library nor any of its refusals (`op_not_owned`, `op_name_taken`) is shown.
*Source:* `2nzkzj` (a promise of the contract).

**V13. A missing profile guide is never said to be missing.** `src/procedures.ts:92`; `contract.ts:741-748`.
`not_given` covers both a kind that needs no guide and one whose guide is owed, as the contract says openly. The canon asks for the difference, and `found/jurisdictions` has no field for it, so this is the coordinator's, not a fix here.
*Source:* `vh1bas` ("the profile says that the guide is missing").

## Standards

**V14. A comment tells the old code's history.** `test/workers/text.cases.ts:102`: "The old word lists refused ordinary public words and any language but English."
*Breaks:* `253mer`, `pz5jfw`.

**V15. A test's name says what it does not show.** `test/workers/acts.cases.ts:326`: "two members who adopt one copy at once leave one adoption" has one member, Ann, adopt her own guide twice. Two members adopting another team's copy at once is not tested.
*Breaks:* `c5whws`.

## Found sound

- **Workers safety:** no state between requests beyond the handle and its one slot, nothing awaited between judging and writing, no promise left, and the clock and randomness passed in.
- **Nothing foreign brought in:** no old ids, `TODO`s or SQL outside the store's handle.
- **Words as codes:** every refusal is a code; the only prose is what the ops tell a model.
