# `slice/inquiry`: blind verification

23 December 2026, on `0843ced5`. Judged against the canon entries the package implements and cites, `contract.ts`, the contracts of its dependencies where used, and the four standards groups. The package's own tests were not run: the probes are new cases over its test world, in workerd, kept outside the repository. Paths are under `packages/slice/inquiry/`. A finding says so where it was read in the code and not probed.

32 findings: 24 defects, 7 gaps, 1 on the standards.

## Findings

### V1 — defect — `src/earned.ts:143-148`
A letter a member stated on connection goes on counting after the record earns none. The stated letter is added to an empty list of the record's bounds, so it becomes the only bound, and counts. Capture is guarded against this; connection is not.
- Evidence: Probe: a leg cited at connection C, earned by a mention of the question's subject; the subject untied. `through` is empty, yet the axis is graded C, with the one bound `stated C`.
- Breaks: dsw1m7; x1cjnm; 1v4qxp; contract `LettersStated` (only a D stands where the record earns nothing).

### V2 — defect — `src/earned.ts:143-148,196`
A D stated on connection keeps a leg counting after what it names was withdrawn. The same line lets it count for a passage that is gone, an obligation withdrawn and a connection that no longer derives. The contract makes the D exception for `out_of_use` alone.
- Evidence: Probe: a leg on an observation with D stated and a note; its author withdraws it. The condition `account_withdrawn` is shown, testimony is unrated, and connection is still graded D. The other three were read in the code, not probed. The case in moving.cases.ts looks only at the condition.
- Breaks: contract `LegConditionCode` (`account_withdrawn`: counts for nothing; `gone`; `obligation_withdrawn` and `underived`: undetermined); 55n1ah.

### V3 — defect — `src/life.ts:364,378`
A division copies a leg with the bias statements applied to it, and drops the record of them. The statement goes on lowering the leg or setting it aside in the new question; `LegShown.applied` shows none; and nobody can take it off, since `applyStatement` with no effect finds nothing.
- Evidence: Probe: a statement that excludes a leg, then a division: the new question's leg reads `inert, set_aside` with `applied: []`; taking it off answers accepted and changes nothing.
- Breaks: e0bzrd; contract `divideQuestion`, `applyStatement`.

### V4 — defect — `src/asking.ts:476-492`
Opening a question to the team takes the project's statements off the live legs only. Those on the legs of its versions, and on withdrawn legs in `question.json`, stay with the hidden project's id, and every member can read them.
- Evidence: Probe: a question in ann's hidden project, a statement of that project's lens on a leg, a version written, then `makeTeamQuestion`. bo's `readVersion` answers `applied[0].project` as the hidden project's id.
- Breaks: yw3b6b; m3nb22; 3ez2qf; contract `makeTeamQuestion` (a statement under the project's lens comes off), `AppliedHere`.

### V5 — defect — `src/asking.ts:457-460 (used at :447, :546)`
`makeTeamQuestion` opens a question the machine surfaced and nobody has asked. With no asker, `mayRelease` lets any member who sees it through. The question stays `surfaced`, is shown to the whole team for good, and the member is never warned of a person it names.
- Evidence: Probe: `Did Jane Doe take it?`, surfaced over a hidden project; `makeTeamQuestion` accepted with no warning; bo reads it at `surfaced`, asker null. `takeUpForTeam` is the act that warns.
- Breaks: contract `makeTeamQuestion` (admitted to its asker), `NotTheAsker`; q7x94s; m9mq7p.

### V6 — defect — `src/reads.ts:42-45`
A question made by a division tells of questions the caller may not see: its parent's id always, and every sibling once the parent can be read.
- Evidence: Probe: a private question divided, one part opened to the team: bo is told the parent's id, which bo cannot read. The parent opened too: bo is given the id of the other part, still private.
- Breaks: contract `QuestionOrigin` (a question the call may not see is left out); m3nb22; yw3b6b. The type has no way to leave the parent out, so the contract needs a `null` there.

### V7 — defect — `src/chain.ts:64-67`
Where the version a project stands on can no longer be read, the chain silently reads the question's own conclusion or live basis in its place. The strength given for the project's reading is then of another account, and `whole` is true. The comment at :76 says the opposite.
- Evidence: Probe: `chainOf` with `stands` naming a version, which is then expunged: the finding is read at `version: null`, from a leg at B in place of the one at C, `whole: true`.
- Breaks: contract `ChainAsked.stands`, `expungeFromQuestion` (a project that stood on one stands on nothing it can read); gqpn6w; t5sg25.

### V8 — defect — `src/life.ts:133 and src/expunge.ts:123-164`
Expunging leaves the content in the live document. Concluding writes the claim, and other acts their reasons, into `state_history`, up to 500 characters; `expungeFromQuestion` never clears it.
- Evidence: Probe: concluded on a claim `zebra took a bribe`, reopened with `giraffe said so`, the version expunged as unlawful to hold: `readBundle` still answers both in `state_history`. No case in leaving.cases.ts concludes or reopens first.
- Breaks: 9vk4q9; 2tmbhk; d5kpaf; contract `expungeFromQuestion`.

### V9 — defect — `src/expunge.ts:266,275-298; src/versions.ts:137-147`
The name of an expunged version stays where it was. The feed's rows keep it and are exported, and a suggestion derived from it still shows it, and can never be taken up as proposed.
- Evidence: Probe: a version `zebra took it`, a suggestion derived from it, the version expunged: `versionsOf` answers `derivedFrom: zebra took it`; `questionsChangedAfter` has the name twice; `acceptSuggestedVersion` refuses `version_unknown`.
- Breaks: contract `VersionListed` (`derivedFrom` is null where that one was expunged), `expungeFromQuestion` (where the name may not be held, it goes too); 9vk4q9.

### V10 — defect — `src/expunge.ts:87-91,103-106`
A member can expunge what they may not see: why a run over a hidden project surfaced a question, and the statement of a set of reasons whose every leg is withheld. The accepted act also tells them it was there.
- Evidence: Probe: a question surfaced over a hidden project and opened to the team; bo reads `why: null`, yet expunges `surfaced_why`, and ann has lost it. The set of reasons was read in the code, not probed.
- Breaks: contract `NothingThere` (or the call may not see it); 2x4bv8.

### V11 — defect — `src/suggestions.ts:211,235`
Taking a suggestion up as proposed cites a document limited since it was suggested, and tells the member nothing. Every leg is marked as cited knowingly, not only those the proposal marked, and the check inside the transaction is always told the same.
- Evidence: Probe: a suggestion on an open document, marked `limited: false`; the document limited to a project. `citeLeg` refuses `target_limited`; `acceptSuggestedVersion` accepts.
- Breaks: contract `VersionProposal` (`limited` marks the leg for the member), `TargetLimited`; wtjztg.

### V12 — defect — `src/citing.ts:409-444`
A leg changed while another member groups the legs is written with the set of reasons it had before. The leg's instant does not move with a grouping, so `leg_moved` misses it. The act throws where the old set is gone; by the code, where the old set still stands the leg moves back into it, under nobody's name.
- Evidence: Probe: `groupLegs` by bo, set `a` to `b`, with `changeLeg` by ann begun a few microtasks later: it throws `the record refused a question (checks_failed question_unreadable)`.
- Breaks: 343836; 7t05mf; 19f91f; contract `groupLegs` (an act that takes a leg out of its set is a grouping too).

### V13 — defect — `src/suggestions.ts:223`
Whether a suggested leg is a hunch is judged on the question as it was before the act's transaction. A hunch cited meanwhile is missed, and the accepted version holds the same thing as an ordinary leg that counts.
- Evidence: Probe: bo cites a document as a hunch while ann takes up a suggestion on it. The history has the hunch first; the live leg is a hunch and the version's is not.
- Breaks: contract `acceptSuggestedVersion`; crekvg; trfjmv.

### V14 — defect — `src/narrowing.ts:192-205`
Narrowing a leg, or adopting a newer copy, in a version loses the marks of a machine's drafts: the moved leg's, since marks are carried under the old key, and the version's own, whose claim is carried word for word.
- Evidence: Probe: a note and a claim both marked as the assistant's drafts; `narrowLeg` in the version: the new leg's `drafted` is null with the same note, and the version's `drafted` is null with the same claim. In the live basis the mark is kept.
- Breaks: 0xnnfv; 711200; contract `LegShown.drafted`, `VersionListed.drafted`.

### V15 — defect — `src/asking.ts:373-377; src/life.ts:216-218; src/reads.ts:96`
A surfaced question that was dismissed is no longer known as one nobody took up. Reopened, it is open and asked by the member, but `takenUp` stays null, so `personTied` is false for good and `restingReader` passes it over. In a private matter, dismissing it already names an asker.
- Evidence: Probe: surfaced, dismissed, reopened by ann: `askedBy: ann`, `takenUp: null`, `personTied: false`. A second, in ann's hidden project: `askedBy` goes from null to ann as it is dismissed.
- Breaks: contract `QuestionOrigin`, `QuestionListed` (the asker is null until then), `personTied`; h4q6j7.

### V16 — defect — `src/waits.ts:18-22,123`
A wait answered before its day never comes due. An early look marks it `looked` for good, so the member who set it is not told when the day comes.
- Evidence: Probe: a wait for 26 December, answered on 22 December with a note and `then: null`; on 27 December it is `looked` and ann has no item.
- Breaks: contract `setWait` (told once, when the day comes), `WaitState`; fa7ast; m9b3rh.

### V17 — defect — `src/life.ts:163-165`
A reminder outlives its wait where the question is concluded, set aside or divided: `endWaits` ends the wait and leaves the reminder, which is still shown.
- Evidence: Probe: a reminder for 29 December, the question deferred: `state: ended, reminder: 2026-12-29`.
- Breaks: contract `remindMeOfWait` (it goes when the wait ends); sfza3r.

### V18 — defect — `src/consumers.ts:182-199; src/items.ts:201-203`
One member is told several times of one pairing. A pairing is kept for each version that holds the leg, though a leg is the same leg in all of them.
- Evidence: Probe: a leg live and in version `v1`, then one changed newer copy: ann gets two items, both `changed`. A question with ten accepted versions would give eleven.
- Breaks: 07z04q; contract `INQUIRY_ITEMS` (to one member, once), `LegKey`.

### V19 — defect — `src/consumers.ts:192,271-280`
A newer copy that came while a version was hidden or rejected is never told of once the version is shown or accepted again. A hidden one is kept as not affected, a rejected one is never paired, and nothing pairs it anew.
- Evidence: Probe: `v2` hidden and `v3` rejected as a changed copy arrives; `v2` shown and `v3` accepted: no item for either, and `newerCopiesNoticed` is empty for both.
- Breaks: rmtb4v; 07z04q; contract `INQUIRY_ITEMS`.

### V20 — defect — `src/consumers.ts:278-279`
Where the comparison is refused, as while the cited document is held out of use, the pairing is kept as one that affects nobody. It is not told as undetermined, and is never compared again.
- Evidence: Probe: the cited copy held by the scanner, a newer copy with none of its words: no item. That it stays silent after the document is released is read in the code: only a pairing still waiting is taken up.
- Breaks: 0tm14p; rmtb4v; contract `INQUIRY_ITEMS` (changed, not found or undetermined).

### V21 — defect — `src/chain.ts:196; src/citing.ts:614`
A set of reasons named `constructor` breaks the question. Marks are looked up in a plain object, so the name finds `Object`'s own.
- Evidence: Probe: the grouping is accepted; `readQuestion` then gives `drafted` as a function; grouping again with the set unchanged throws `question_unreadable`. The word is a likely label in a contracts inquiry.
- Breaks: contract `GroundShown.drafted`; 19f91f.

### V22 — defect — `src/sight.ts:54 without `stood`: src/reads.ts:240,344; src/citing.ts:246,629; src/narrowing.ts:49; src/judge.ts:144; src/find.ts:169; src/lensing.ts:204`
A leg on an occurrence whose starting event the caller may not see is withheld by `readQuestion`, but told of elsewhere: in the history, `restingOn`, the leg count of `versionStanding`, `compareVersionsOf`, and `withdrawLeg`, which lets them withdraw it.
- Evidence: Read in the code: only `shown.ts`, `handle.ts` (`basesHeld`), `find.ts` (`searched`) and `versions.ts` (`seesSuggestion`) pass what the leg stood as. Not probed; no test cites an occurrence.
- Breaks: aqdamk; m3nb22; contract `BasisShown.withheld`, `RestingLeg`.

### V23 — defect — `src/handle.ts:183-198`
`basesHeld` takes a statement recorded with the conclusion's claim for an act on the live basis, and answers its member and instant as those of the basis.
- Evidence: Probe: concluded by ann; a day later bo records a statement with the claim: the live basis is answered as bo's, at that day.
- Breaks: contract `BasisHeld` (the newest act on it).

### V24 — defect — `src/asking.ts:433-436`
A question taken up in other words is not told of as reworded: the feed says only `state`.
- Evidence: Probe: `takeUpQuestion` with new words adds one change, `state`.
- Breaks: contract `QuestionChanged` (its words); z5zsfd.

### V25 — gap — `src/lensing.ts:48-58`
`applyStatement` takes a lowering that would raise the letter of a leg on a question or an edition: only the leg's own bounds are looked at, and such a leg has none. The strength is unharmed, since the arithmetic takes only what is weaker, but the record says a statement lowered it.
- Evidence: Probe: a leg inheriting C, `lowered` to A: accepted. On a passage the same is `effect_malformed`.
- Breaks: contract `EffectMalformed`; cr56x4.

### V26 — gap — `src/asking.ts:208-220`
The portion of a requirement is judged trimmed and stored as sent, so one requirement written with a space around its portion can become two questions.
- Evidence: Read in the code: `parsePortionPath` trims, `portionOf` is asked with the trimmed path, and both the search for a held question and the row use `asked.portion`. Not probed.
- Breaks: 3k3wbp; contract `RequirementHeld`.

### V27 — gap — `src/earned.ts:350-353`
A question cited while it is already deferred shows `set_aside` at once, dated before the leg, though nothing became of it since the leg was written.
- Evidence: Probe: deferred on 22 December, cited on 23 December: `set_aside`, since 22 December.
- Breaks: contract `LegCondition` (since the leg was written).

### V28 — gap — `src/versions.ts:463-464`
A leg taken from the machine's version becomes the member's with the machine's note, and nothing says the note was the machine's.
- Evidence: Probe: a suggestion with a note taken up as proposed, a version written from it: `by: ann`, the machine's note, `drafted: null`. The contract speaks of the leg and its role, not its note, so this may need a line there.
- Breaks: 0xnnfv; 711200.

### V29 — gap — `src/consumers.ts:319,357`
The letters a search reads are worked out newest question first, by neither how long each has waited nor what it serves. With a steady flow of changes, old questions can wait without end.
- Evidence: Read in the code: `ORDER BY q.seq DESC`; `LETTER` keeps no instant since when a row is stale, and `inOrder` is not used.
- Breaks: n8zqgv; pnt2q9; contract `startInquiry`, Consumers.

### V30 — gap — `test/workers/`
Most kinds of leg and most conditions have no test. No case cites a calculation, an occurrence or a derived connection with success. `edition_deleted`, `edition_withheld`, `edition_withdrawn`, `acceptance_ended`, `obligation_revised`, `obligation_withdrawn`, `occurrence_moved`, `stale`, `underived` and `read_again` are asserted nowhere. The rule for a deleted edition (q990ap), which this package implements, is among them.
- Evidence: A search of the case files for each code and kind.
- Breaks: 2nzkzj; gjgwft; q990ap; t5w5rx.

### V31 — gap — `test/workers/`
Refusals and acts tested weakly: `registration_refused` and `lens_untold` never; no case has two members act at once inside one call (V12, V13); none puts a project's statement on a private question (V4), or expunges after a conclusion (V8).
- Evidence: A search of the tests for each code the contract declares.
- Breaks: 2nzkzj.

### V32 — standard — `src/values.ts:10,28,38; src/earned.ts:567-569`
Code nothing uses: `isTextOrNull`, `isDay`, `jsonOrNull` and `Reading.limitedTo`.
- Evidence: A search of `src/` and `contract.ts`.
- Breaks: vg78jc in spirit; no entry forbids it by name.

## Looked at and found sound

- Two members citing at once, a circle through live legs and versions, and an act on a stale `seen`: by the code; not probed.
- A division that only a hidden question rests on goes on and flags that question (probed).
- A search by a document the caller may not see finds nothing (probed).
- A leg withdrawn as a newer copy came, then put back, is told of (probed).
- No state between requests; the clock and randomness are given; no `any`, no `TODO`, no old id, no SQL naming a table by text. `canon stale` finds no stale citation.
