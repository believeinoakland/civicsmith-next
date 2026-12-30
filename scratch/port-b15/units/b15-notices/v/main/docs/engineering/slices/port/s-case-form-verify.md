# The form of a published case, checked blind

22 December 2026, branch `claude/s-case-form` at `390d7194`. The code was judged against the canon, the contracts and the task alone. The packages' own tests were not run. Probes: two scripts, one of them in workerd, both outside the repository. "Probed" means the behavior was seen; "read" means it was found by reading.

Paths are under `packages/slice/` unless they say otherwise.

## Defects

**V1. An order to delete words is no ground to delete an edition that carries them only in what it says of the one before.** `publication/src/judge.ts:252`, `publication/contract.ts:830`.
`requiresDeletion` leaves out every reach at `previous.*`, whatever part the order names. That is right for an order naming a whole edition, or its whole text. It is wrong for one that names a field or a document. Probed: edition 2 has another title; an order with effect `delete` names edition 1's `title`; it withholds edition 2's `previous.title`; the deletion of edition 2 is refused with `order_unmatched`. The ordered words stay in edition 2's stored text, and the only ground left to the owner is `unlawful_to_hold`, which would be untrue. The new case in `test/workers/deletion.cases.ts:325` tests a `field` part (`findings[0].role`) and expects the refusal, so it holds the fault in place.
Breaks: `mtb4xp` ("or something it carries, be deleted"), `t5w5rx` ("may then delete each edition that carries it, whole"; only an order that "names a whole edition and nothing more particular" is limited).

**V2. The page says independent evidence supports a withheld source where that evidence speaks against them.** `case-document/src/content.ts:980-1000`.
`supportOf` asks that the other leg support the claim, and never looks at the role of the leg taken from the source. Probed: the letter's leg has the role `cuts_against`, and leg 1 supports the claim. The page says of the letter "Independent evidence in this case supports it: leg 1 of finding lease". The checker's specification (`packages/tool/case-checker/src/specification.ts:165`) states the same rule.
Breaks: `c9t9tb`.

**V3. A time of day in three new fields of an unnamed source's own material is not found.** `case-document/src/hour.ts:367`, `419-435`.
`ownOf` passes over unnamed material, and `toldOfItself` looks for a bare time only in what a hop did; elsewhere the day must stand beside the time. Probed, each on material that came in on 2024-03-09, and none gives `hour_told`: `selfAttested` with `day` 2024-03-09 and the reason "They came at 9:40 pm, when no authority answers"; `source.knows.words` "They told us at 9:40 pm as they handed it over"; a release's reason "It was held as it came in at 9:40 pm". The first words, on a named document dated the same day, are found.
Breaks: `tk2hrm`; the contract's own clause at `case-document/contract.ts:1798` (a time of day is enough where the thing told of is dated near).

**V4. The page claims more for a timestamp than one proves.** `case-document/src/words.ts:314`, `src/content.ts:1030`, `src/facts.ts:81`.
Any timestamp makes the page say "Something outside the team confirms how this copy was obtained." A timestamp shows that the bytes existed by then, and nothing of how they were obtained. For an unnamed source's letter, stamped the day after, the same page says the source is unnamed and nothing shows the letter genuine. The checker's specification says of that token that it proves the bytes existed by then "and not that they came in on the day stated". Probed. `capture.self_attested_only` has the matching words.
Breaks: `aws2cd` ("and no more"), `mwv4q5`, `jnt858`.

**V5. A spoken account from a withheld source counts at B on capture and connection and meets the bar.** `basis/src/method-1.ts:69-75`, `case-document/src/checks.ts` (no check).
`qbvmsv` grades a person's spoken account D, named or not; `yps7gc` makes capture a property of a document. An observation's leg may state a `document_capture` bound, and nothing refuses it. Probed: one relayed account with bounds at B, vouched for by cover, gives the relied-on finding capture B and connection B, "The bar asks B or better", with no fault for it. Before this change such letters were lowered to C. `test/hour.test.ts` asserts connection B ("nothing is lost"). A named account has the same gap; the change removes what limited it for a withheld one.
Breaks: `qbvmsv`, `6dyrxm`, `yps7gc`; the task's "a spoken account stays D".

**V6. Published words still state the rule that was replaced.** `case-document/src/words.ts:190`, `442`.
`inert.uncorroborated`: "it is anonymous, or at the lowest grade from a source who is not named, and nothing independent bears it out". The lowest grade has no such rule now; what counts is that nobody named vouches. `label.meaning_capture`: "D is a grade lowered: because the source is not named". It is lowered because nothing shows the document genuine. Both contradict rules 3 and 6 on the same page. Probed for the second.
Breaks: `qbvmsv`, `c9t9tb`.

**V7. Four changes asked for under "by name is by handle" were not made, and the report doesn't say so.** All are listed in `docs/engineering/slices/contracts/case-preparation.md:91-94`.
- `case-document/src/method-text.ts:14`, rule 6: still "credited by a name of their own or one they chose"; asked for "by their cover or by their handle". `test/edition.test.ts:851` still quotes it.
- `case-document/src/words.ts:104`, `credit.cover`: still "the name a member chose to appear under". An administrator gives the cover; the handle is what a member chooses.
- `case-document/src/checks.ts:389`, the comment on `speakersOf`: still promises "the people whose word a leg is", though a handle or a cover can't show that a member is one of the people named.
- `packages/tool/case-checker/src/specification.ts:122`: says what `name` is at `name` and not at `cover`.
Breaks: `31kwke`, `t9bwdt`; the task, points (1) and (4). The first two are signed or published text.

## Gaps

**V8. A cover may be a legal name, or typed for the case, and no check says otherwise.** `case-document/contract.ts:131-137`, `src/document-shape.ts:142`.
`Credit`'s comment says of both levels that it is never a legal name nor one typed for the case, "a name that is not of a handle's form is refused". Only `name` is held to that. Probed: the publisher `{level: "cover", name: "Ana Maria Ruiz"}` reads and has no fault. No entry of `RecordCheck` holds a credit to the member's choice, cover or handle, so nothing named here catches it either.
Breaks: the contract's promise; `31kwke`, `g7jv8z`, `e02e5x`.

**V9. A case doesn't state each document's capture grade.** `case-document/src/content.ts:1174`, `Material` in `contract.ts`.
`jnt858`, `9a6qd0` and `bas156` ask for each document's capture grade and whether it is co-attested. Only the second was added. A bound is printed with a leg on content; a document reached through a calculation, or that holds a standard, an occurrence or a connection, has none. The port's report knows this and files it under a question, not as something still lacking. Read.
Breaks: `jnt858`, `bas156`.

**V10. The mark "source withheld" is lost above the leg.** `case-document/src/content.ts:499` (`gradesAgainstBar`), `basis/contract.ts:548` (`FrozenStrength`).
`0ntazy` says the mark is always there, and is what sets the two apart where a document keeps its letter. The finding's own grade ("capture: B. The bar asks B or better.") has no mark, nor has a leg on that finding, nor a leg on it as a published or an imported finding, whose stated strength can't say it. With `shown_genuine` the letter equals a named source's and nothing there tells them apart. Probed for the finding's grade; the rest read.
Breaks: `0ntazy`, `nwmb6j`.

**V11. Blank words in a release, and in opened thinking, are no fault.** `case-document/src/checks.ts:437` (`saysWhence`), `src/content.ts:1049`.
Probed: a release with the reasons "" and " ", or with a blank engine and a blank name, gives no fault, and the page reads "One wrote:  The other wrote:". A release with an empty `found` never says that a safety check held the file. `thinking` with blank `text`, `why` and cover gives none either. The specification says of `custody_incomplete` that "a name or a reason in the evidence is blank" is a fault, so the format and its description differ.
Breaks: `f37tfh`, `a7gg5j` (each with a reason), `50fjkk`.

**V12. `selfAttested` on a document no relied-on finding rests on is no fault.** `case-document/contract.ts:744`, `src/checks.ts:810`, `packages/tool/case-checker/src/specification.ts:162`, `292`.
The contract says it is `null` there. The check faults it only beside a timestamp or an archive's attestation. Probed. The page then says "Relied on all the same by" of a document that nothing relied on.
Breaks: the contract's promise; `mxjzg3`.

**V13. A page may show an archived copy and say that nothing outside the team confirms the document.** `case-document/src/facts.ts:81`.
`isCoAttested` reads the attestations alone, and nothing ties `archivedCopy` to an `archive` attestation. Probed: `archivedCopy` set with no such attestation reads, has no fault, and prints both "Archived copy: https://archive.example/1" and "Self-attested only".
Breaks: `jnt858`, `mxjzg3`.

**V14. A document keeps its letter where the case says the source showed it genuine.** `case-document/contract.ts` (`ShownGenuine`, `withheld_source_misstated`), `src/facts.ts` (`withheldAs`).
Probed: `genuine: {by: "other", who: "the source", how: "They told us it is"}` keeps the letter with no fault. The record check asks only that the case state what the record holds, and not that what is recorded is independent of the source and the team. So no check named anywhere holds the condition. Words can't be judged by code; the promise of the record check, or `OnlyAReader`, should say who judges it.
Breaks: `qbvmsv` ("shown independently").

## Standard

**V15. A broken sentence in the checker's specification.** `packages/tool/case-checker/src/specification.ts:313`.
"Of a source not named only a member who knows them vouches, and with none the leg counts as credited to the team; and what it inherits, from the finding or the edition it rests on." The insertion cut the list in two, so "what it inherits" hangs on nothing. A stranger builds a checker from this text.
Breaks: `r1qrnb`, `qmqx5v`.

## Read and found sound
- The letters of a withheld document, one shown genuine, and D; the refusal where nobody named vouches, whatever the letter.
- The credit read from those who know the source alone, and `team` where none does.
- An edition deleted with no court order is stated (`deleted.unlawful_to_hold`).
- DEC-102 in the old `DECISIONS.md`: Bob's "A" confirms that "by name" publishes the handle, and item 368 and `31kwke` keep it. I did not search every later ruling.
- `lensMovedAfter`: order, paging, and a position no longer known. No state between requests, clock or randomness was found in the changed code.
- `sayHowTheyKnow` and `how_they_know` do stand in `slice/case-preparation`; the three points the port's report lists for the coordinator are right.
