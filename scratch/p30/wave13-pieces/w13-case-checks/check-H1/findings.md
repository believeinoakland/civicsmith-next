# H1, slice/case-checks: head, "starting", "what an owner acknowledges", "the checks" to OnlyAReader; and the two extra diffs of slice/case-evidence

All paths under packages/slice/case-checks. By reading; no probe run.

## H1-1 defect: src/late.ts:118
`gap_found` is told with `missing: String(is)`. `is` of `AcceptedWorkFacts.missing` and `.caveats` (slice/import) is an object (`Gap["is"]`: `{ code, ... }`), never a word, so it is "[object Object]". The key is "gap_found <finding> <leg> [object Object]" for every gap of a leg: two gaps of one leg have one key, and a gap found later has the key of one already disclosed on the docket.
Breaks: `startCaseChecks` ("a key that is the same each time, the code with the ids of the finding, the leg and the thing"); `LateDisclosure` of slice/docket-signing (its own key for it). Mend: canonicalJson(is), or a digest of it.

## H1-2 defect: src/late.ts:44-63
Only calculations stated `recomputed: "agrees"` are asked, and of these one whose status is "differs" answers null for the whole edition, since `staleSince` tells of stale ones alone. "differs" is a state that lasts (a workbook's recompute sets it). (a) A workbook whose bindings agree is stated `recomputed: "agrees"` though its recompute differs, and is disclosed so at signing (src/calculations.ts:180-199, `disclosed`): such an edition's late disclosures are untold for ever, other calculations, issues and gaps included. (b) One recomputed after publication and found to differ is never told as `calculation_differs`, though the recompute has its instant (`workbook.recompute.at` of `calculationForCase`).
Breaks: `LateDisclosureCode` and `startCaseChecks` ("a calculation it relies on comes to something else now"; what it "does not" disclose). Mend: leave out what the case disclosed (`disclosed !== null`), and take the recompute's instant.

## H1-3 defect: src/acknowledge.ts:75, src/own-matter.ts:9-26
A new case prepared once can't be prepared again in a member's own matter if anybody read its statement of what was left out. `acknowledgeRun` composes with `as: editionOf(draft)`, null for every new case. After the first preparation the draft is named for its edition (`nameDraft`), and slice/case-preparation composes with that `as`. `statementFacts` then answers otherwise: named, `read` lists each reader and `leftOut` counts the writer's or publisher's own; unnamed, all is `leftOut.undetermined`. `saidBy` drops `acknowledgments.draft` alone, so the two digests differ (one reading by the owner is enough). What checkCase shows is refused as `shown_moved`, always, and what `acknowledgeForCase` would take reads `moved` as the case is prepared.
Breaks: `acknowledgeForCase` ("as checkCase ... showed it"; "holds for this draft while the thing stands as it was shown"). Mend: compose with the draft's naming (`draftNaming`) where it has one.

## H1-4 defect: src/moved.ts:184-190 with src/feeds.ts:73 (`lens`)
`lensMovedAfter` answers from the start again "from a position no longer known, as after a purge ... so its reader goes by when each was". `TOLD.lens` ignores `at`. Once a set whose act is the pinned position is purged whole, every adoption ever made for the team or the project is read as new, and each held case is void by `lens_changed`, for good, with nothing moved; `judgeCaseNow` gives `lens_misstated`.
Breaks: `MovedCause.lens_changed` ("the declared bias in force changed"), the promise of `lensMovedAfter`, 4v8k5m. Mend: pass over an entry not later than the case (`CaseKept.at`), or than the last look.

## H1-5 defect: src/persons.ts:15-25
Words quoted from a document are taken for the case's own. `NOT_ITS_WORDS` leaves out `passages`, and not the sides of a conflict (`contradictions.sides.says`) nor a standard's quoted text (`chain.legs.standard.text`). A side that quotes a document naming a registered person gives `person_without_basis`, so the disclosure of a conflict refuses the case, while the same words quoted by a leg don't.
Breaks: vsa5rk and vdyj3p (the filter is on Civicsmith's own voice, not on the record), 1a89rd (never blocks), and the file's own head. Claims among the sides are the team's words and stay judged where they stand in the chain.

## H1-6 gap: src/moved.ts:356-385, src/seen.ts:37-50
Things that `judgeCase` refuses and of which `whatMoved` tells nothing, so a case is told as held that signing would refuse:
- the project comes to be a member's own matter (made hidden by its one member): `own_matter_stated` is wanted, no cause;
- a person whom the case's words name is registered, or gets such a name, after it was prepared: `person_without_basis`, found by `judgeCase` and by `judgeCaseNow`, no cause;
- whoever prepared it may see a calculation or a standard no more (one made in a project they left, a norm restricted to it): `maySeeAll` asks findings and materials alone, while `seenOfCase` asks norms and calculations too.
Breaks: `CHECK_VOIDS` ("no case that signing would refuse is told as held"), `MoveTold.now` ("whether whoever prepared the case ... may see what it states"), `preparer_changed` ("may no longer see all that it rests on").

## H1-7 defect: src/now.ts:88-92 with src/moved.ts:398-402
What the published record refuses for `file_being_destroyed`, `numbers_unsure` or `signing_misdated` (`FORESEEN_VOIDS` null) is no fault of the last look, only `untold`. `judgeCase` gives each as `not_publishable`, whose line has `last: true`.
Breaks: the `last` of `not_publishable` in `CHECKED`; `judgeCaseNow` ("every fault of the checks that the last look asks"; "asks the published record as judgeCase does").

## H1-8 gap: src/accepted.ts:60-63, src/slots.ts:86
For a determination (`at: null`) another team's finding with a gap that has no words yet answers `null` and wants nothing. `null` says there that no acceptance is in force, which isn't so. The comment above says such a gap "is wanted of whoever accepted it".
Breaks: the head's rule "What can't be read is a fault or a want, never a pass"; `StatedInCase.accepted`; `acceptance_words`. At least `unread("determinations")`; `acceptance_words` has no form without a leg.

## H1-9 gap: src/moved.ts:197-199
A document deleted from an edition the case states, its last one included, is `edition_overtaken` and, in the last look, `edition_misstated`. No edition moved on, `previous` reads the same, and `judgeCase` finds nothing: it gives the notice `taken_from_the_last`.
Breaks: `MovedCause` (`material_deleted` "says nothing of an edition"; `edition_overtaken`: "another edition it states moved on"), `taken_from_the_last` ("This edition is judged by its own documents").

## H1-10 gap: src/declare.ts:88-92
`acknowledge_for_case` is declared `reasoned` whatever is acknowledged; the contract says "reasoned for the document, reversible for the others". `kernel/ops` gives an op one weight, so either the contract's sentence or the act must change.
Breaks: `acknowledgeForCase`.

## H1-11 gap: packages/edge/words/src/words/acts.ts (`acknowledge_for_case`)
"The case says that you know of this". In a member's own matter the case says nothing of the kind, nor may it hint that it is one.
Breaks: 10edsg as `acknowledgeForCase` has it; the task's (c).

## H1-12 standard: src/chain.ts:138; src/state.ts:148-150
A comment sends the reader to "the unit's page, "Owed by others"", a page of the work's process. `nextAct` has two doc comments one after the other.
Breaks: 253mer.

## The extra diffs
`0cdfbf774..5e59ae48f` (daysGiven, observationFile, readings, word_alone) and `5e59ae48f -- packages/slice/case-evidence` (attests, earlier, asOf by the second, string): no fault found.

## From the account and the unit's page

## H1-A1 defect: src/materials.ts:400, src/acknowledge.ts:91
A document that has its timestamp and lacks only an archive's copy nobody had asked for is refused as `not_asked_again`: `asked` is `askedAgain !== null || waits`, and `askedAgain` is null there. The page has it so ("until readyEvidence was asked for the document or its timestamp waits, whichever is lacking").
Breaks: `acknowledgeForCase` ("a timestamp that waits for a day to end counts as asked, and so does an archive's copy nobody had asked for"). `ConfirmedHere` doesn't tell whether one was asked for; it has to, or `readyEvidence` stays the one way and the contract says so.

## H1-A2 gap: src/moved.ts:267-273 (`markStands`), the decision on shared origins over an occurrence
Where `originsMark` can never tell (an occurrence among the legs), the case is `untold` until judged once and never again. A later change of that alone (a document said to have another issuer, a line between bodies) is in none of the feeds read here (`originsMark` names `intake/sources` and `slice/inquiry` for other changes), so the case is told as held though `judgeCase` gives `independence_misstated`; the last look isn't asked that check. The decision doesn't hold: a mark that can't be told stays undetermined.
Breaks: 4v8k5m ("Where the state cannot be read, it is undetermined, never held"), `CHECK_VOIDS`. "Dealt with" covers what moved up to the mark, not after it. The mend is beneath: a mark in slice/question-reading over what it can tell at once, null for the occurrence part alone; until then `untold` stays after each judging of an older mark.

## H1-A3 gap: src/chain.ts:166, src/calculations.ts:163, src/quoted.ts
What a member can mend is wanted as `readable`, whose words are "This part can't be read just now": a finding whose falsifier nobody stated, a workbook nobody had recomputed, a passage to be cited again at a paragraph. The owner isn't told what holds the case, and waiting changes nothing.
Breaks: `Wanted.readable` ("could not be read from the record"), 8ghvb1 (stated with its reason), k69p2v (an owner learns of a blocker beforehand).

## H1-A4 gap: contract.ts:1306 (`SlotMoved`), src/moved.ts:327-346
Words expunged in an outward act, a determination or an outcome that the case states leave `CaseMoved.expunged` false, as the page says, so the text goes on being given.
Breaks: `CaseMoved.expunged` ("whether something the case states or quotes was removed for good ... so that its text is given to nobody"), 2tmbhk; the flaw n9fr7r48z, which this pull request would close, is half met. `SlotMoved` has to say it.

## H1-A5 gap: src/conflicts.ts:61-95
`conflictsToDisclose` reaches one level "and no deeper, which whoever publishes says". Neither the case nor a notice says it; the page leaves it as "Nobody's".
Breaks: that promise of slice/contradiction, 1a89rd (publication discloses). At least a notice on slice/case-document, or a `CaseNotice` to the owner.
