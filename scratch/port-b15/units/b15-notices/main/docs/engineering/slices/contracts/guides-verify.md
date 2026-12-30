# Blind check of the contract of `slice/guides`

22 December 2026, on `a9e2180`. Read against the canon, the contracts below, the four standards and `RULES.md`. The package has no `src/` and no tests (a contract round), so nothing was run in it; the probes ran `found/jurisdictions`' `combine` and measured file sizes.

20 findings: 5 defects, 11 gaps, 4 standards.

## V1 (defect)

- **Where:** `packages/slice/guides/contract.ts:494-504 (and 455-463)`
- **What:** A reading draft can be accepted 'edited' as a procedure guide, which gets round the own-words rule. `Edited<GuideProposal>` carries a whole new body, so its purpose may differ from the proposal's. The contract does not say which of the two kinds `judgeUptake` is asked with, nor refuse a change of purpose. Judged by the proposal's kind (`reading_guide_draft`, not vouching), a machine-begun procedure guide is written with uptake `edited`; notes limit 12 says this cannot happen. Fix: judge by the purpose of what would be written, and refuse a change of purpose except in the member's own words.
- **Breaks:** eg4sh8; kernel/work `judgeUptake`; notes limit 12

## V2 (defect)

- **Where:** `packages/slice/guides/contract.ts:171, 297, 528-535, 27-29`
- **What:** The assistant's class learns of guides it may not be told of. `Guide.basedOn` carries the id of the guide written from; when that is another member's own guide, `readGuide`, `guidesInForce` and `procedureGuides` hand the assistant an id that `readGuide` then answers `guide_unknown`. That code is meant to hide the guide. The id kind's comment ('the number tells no one of a guide they may not see') is also untrue for that class, since ids are sequential. Fix: answer `basedOn` as `null` to that class when it is not told of the guide, and correct the comment.
- **Breaks:** contract promise of `readGuide`/`GuideUnknown`; RULES.md 5 (Sight)

## V3 (defect)

- **Where:** `packages/slice/guides/contract.ts:511-523 (own), 617-628`
- **What:** 'It never reads by another guide than the member does' cannot be kept. `own` is an argument the assistant itself sets: with `own: false` it is given the team's guide while the member it works for uses their own by hand, and is not told so. Fix: for the assistant's class, always count the member's own guides, or say in the answer that one was left out.
- **Breaks:** pzzd1f; gaj5pq (the AI's reading and the by-hand checklist are the same); the contract's own promise

## V4 (defect)

- **Where:** `packages/slice/guides/contract.ts:59-66, 81-95, 418-420, 434-447`
- **What:** `after` has no limit: neither how many outcomes a route holds nor how long each is, nor that none repeats (`found/jurisdictions` refuses a repeat). So a guide `writeGuide` accepts can make a file past `GUIDE_LIMITS.file`, which `takeInGuide` then refuses as unreadable. Probe: 50 short routes with 300 outcomes each give 207,161 characters. Text of lone surrogates, not excluded by 'plain text', gives 362,511 within the stated limits. Fix: bound `after`, refuse repeats and ill-formed Unicode, and promise that every guide accepted fits the file.
- **Breaks:** contract promises of `shareGuide`/`takeInGuide`; probe

## V5 (defect)

- **Where:** `docs/engineering/slices/contracts/guides.md:42 (weights); packages/slice/guides/contract.ts:372-377, 427-432`
- **What:** The notes give `reviewGuide` and `shareGuide` the reasoned rung, but neither op takes a reason. The canon's reasoned rung means 'a reason is required and never prefilled'. The notes also say 'No op takes a reason its rung does not need', but not that two ops lack one theirs needs. Fix: add the reason, or state another rung or ground and why.
- **Breaks:** 21ce86; bw2r6f; fxwaxk

## V6 (gap)

- **Where:** `packages/slice/guides/contract.ts:379-393`
- **What:** `withdrawGuide` promises the guide 'may be adopted again', which fails when the author has left the team: it returns to `own`, which only its author may adopt, so any member's withdrawal then ends it for good. Nobody can retire it either, nor a copy whose bringer left. Notes limit 7 covers only an author who leaves before adopting. State what happens, and list it for Bob.
- **Breaks:** contract promise; t27grc; RULES.md 4

## V7 (gap)

- **Where:** `packages/slice/guides/contract.ts:146-155, 511-516`
- **What:** Whether an author keeps the use of their own guide after adopting it is unclear. 'The caller's own written last' reads as standing `own`; once adopted, the standing is `team`. If a teammate then adopts another for that kind, the author asking with `own: true` gets the teammate's, so adopting costs them their own guide. Notes limit 4 ('Yours, if you ask for your own') suggests otherwise. Say that the caller's own means any guide they wrote that is not retired, or list the loss for Bob.
- **Breaks:** t27grc (usable by that member at once); notes limit 4

## V8 (gap)

- **Where:** `packages/slice/guides/contract.ts:379-393`
- **What:** Any contributing member may take a teammate's guide out of the team's. Under the canon the author's adoption is what makes it the team's, and no person may reject a member's work. The notes ask Bob (question 2), but the contract already builds the permissive answer and its doc comment does not mark it provisional or cite an entry. The analogy to `vg80ra` is to a legal rule. Keep the question; mark the item provisional until he answers.
- **Breaks:** t27grc; kd939c (guarded by Bob)

## V9 (gap)

- **Where:** `packages/slice/guides/contract.ts:187-203, 270-276`
- **What:** A fault in the assistant's rules check would stop members using guides by hand. `withheldFromAssistant` is worked out on every read, members' reads included, and a check that throws is a defect; the contract says only that 'the act that asked it throws', nothing about reads. So a list or checklist read could fail for a team that uses no AI. Fix: on a member's read, a check that throws answers the guide as withheld from the assistant and never fails the read.
- **Breaks:** wfft93; ex610y

## V10 (gap)

- **Where:** `packages/slice/guides/contract.ts:414-432, 210-219`
- **What:** A procedure guide can be shared for Civicsmith's library, which can never hold one: `shareGuide` takes any guide of the team's with `for: "civicsmith"`, while `LibraryGuide.body` is a reading guide only. No refusal says so, and the member is given a file with nowhere to go. Refuse it, or let the library hold procedure guides.
- **Breaks:** gaj5pq; the contract against itself

## V11 (gap)

- **Where:** `packages/slice/guides/contract.ts:164-174, 197-203, 588-599`
- **What:** A profile's procedure guide has no id or version, so nothing can name it. A team's guide written from a profile's, the natural way to 'add their own', records `basedOn: null` and loses where it came from; a run cannot log which profile guide it read, though the header promises that an id a run names always reads the same. Give it a reference, such as the profile, the kind and a digest.
- **Breaks:** vh1bas; gaj5pq; what slice/assistant and slice/action need

## V12 (gap)

- **Where:** `packages/slice/guides/contract.ts:302-304, 364-377`
- **What:** Whether the member who brought a copy may review it is not said. `NotItsAuthor` covers the bringer explicitly; `OwnGuide` says only 'the caller's own'. Two builders would differ, and so would the answer after another member adopts the copy. State it, and add it to notes limit 8.
- **Breaks:** t27grc (a review of the copy)

## V13 (gap)

- **Where:** `packages/slice/guides/contract.ts:125-140, 418-420, 434-447`
- **What:** The contract cites `bdshj6`, which says authorship comes from a detached standard signature, but offers no signature on the file and no check of one; the origin is 'which nothing proves'. The notes say 'Nothing is put off' and do not raise it. Cover it, or put it to Bob as a question.
- **Breaks:** bdshj6; RULES.md 1

## V14 (gap)

- **Where:** `packages/slice/guides/contract.ts:187-195, 554-562`
- **What:** Reviews are answered newest first only. `28aawv`, which `GuideReview` cites, says review notes are 'never summarized or reordered'. Answer them in the order written, or say why the order shown is not a reordering.
- **Breaks:** 28aawv

## V15 (gap)

- **Where:** `packages/slice/guides/contract.ts:341-362, 316-328, 398-447`
- **What:** No act says whether it has a dry run or a target whose needs are published. Refusals of adopt, withdraw, retire and review turn on state (`guide_retired`, `not_its_author`, `guide_is_teams`), and `adoptGuide` tells whose guide it displaces only afterwards. `withdrawGuide` never says which guide comes back into force. `checkGuide` covers the text alone. State the dry runs and what they foresee.
- **Breaks:** 26aehp; d4my3b

## V16 (gap)

- **Where:** `docs/engineering/slices/contracts/guides.md:9-27`
- **What:** The list of refusals and limits for Bob is incomplete. Missing: an author must take their guide out of the team's before retiring it (`guide_is_teams`); Civicsmith's guides cannot be adopted, withdrawn, retired or shared (`guide_is_civicsmiths`); the form of an `after` outcome; at most 20 kinds of document at once.
- **Breaks:** RULES.md 4

## V17 (standard)

- **Where:** `packages/slice/guides/contract.ts:99-109`
- **What:** A blank citation meets two codes: `guide_malformed` ('a text is blank') and `route_unsourced` ('cites no source'). Except the citation from the first, so each fault has one code.
- **Breaks:** 19f91f; xh1y8s

## V18 (standard)

- **Where:** `packages/slice/guides/contract.ts:118-123, 270-276`
- **What:** `GuidePlace.field` is any string. The fields are a closed set (`label`, `lookFor`, `where`, `route`, `expect`, `citation`, `after`, and the kind's name), so the edge cannot be made to have words for each, and a rules check may return a field that does not exist. Type it as a union.
- **Breaks:** 19f91f; z4kz1j

## V19 (standard)

- **Where:** `packages/slice/guides/contract.ts:379-410, 537-552, 582-628`
- **What:** Citations are missing where a change to the entry would change the code: `withdrawGuide` and `retireGuide` cite nothing; `procedureGuides` cites `vh1bas` but not `0g18m6` (the label) or `0qst79` (the disagreement it answers).
- **Breaks:** jjnbmj; xh1y8s

## V20 (standard)

- **Where:** `packages/slice/guides/contract.ts:5; packages/slice/guides/CLAUDE.md:3`
- **What:** 'Contract only: no item has an implementation yet' in the contract is a note on process that goes stale at the build. `CLAUDE.md` already says it; drop it from the contract.
- **Breaks:** 253mer

## Checked, nothing found

- No reviewer's approval is asked for or counted (`t27grc`); the assistant's class reaches only ops that look or propose.
- Every guide shown carries its origin. The library is empty, and an entry without an approver or a measured use does not load.
- Profiles that disagree: `combine` reports each profile's whole guide with its basis (probed), so `undetermined` can be answered as promised.
- Proposals from a run over a project out of sight are neither listed nor counted, and answer as unknown.
- Workers safety: the clock is passed in, readers are asked at each call, and no state is kept between requests.
- No old ids, old comments, TODOs or foreign SQL.
- The scaffold's `node --test` with no test file exits 0.
