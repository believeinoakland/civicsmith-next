# Findings of the fifth reading (pages: 27f2184af, 125bdb55c, caad8b4ef), before left.md and body.md were read

1. SERIOUS. `ceremony-sign.ts`: `whatToSign` gives `awaits` with `ready: false`, `faults: []`, `wants: []` (case-signing acts.ts:173, contract "agreements alone are awaited"). The page looks at `awaits` only where `ready` is true, so neither "decide first" nor "awaited" is ever shown: the owner reads "can't be signed now" over an empty list. The new test gives `ready: true` with `awaits`, which never comes, and would have passed.
2. SERIOUS. A "No" (or "Yes") pressed by mistake can't be taken back: `instead` is sent by no page, though the act's words say "You can say the opposite later" and `said_otherwise` says "say it again". The act exists beneath (`sayWhetherAgainst` `instead`), and `versionsOf` tells who said what (`suggested.said`).
3. `against-seen.ts` `againstHere`: a claim is found by its question alone. Where a case holds two versions of one question (two findings beneath), the second answer is taken for the first's claim, and the owner's word goes to the wrong version. The answers come in the order asked.
4. `askAgainst`: `known` is true where a finding moved since the evidence was drawn (`drawn.moved`), so "Nothing waits for your decision" is said of claims that the case no longer makes.
5. `besideIt` with a prepared text names its findings by the keys of the draft's present copy, which may have changed since.
6. A suggestion that comes in after `whatToSign` was read: the signing panel stays though the section above shows it as undecided; the act would be refused `owners_not_agreed`.
7. The reason for setting an AI's suggestion aside is a member's word, but stands within the box marked "AI" (`ui/published`, `ui/case` left-out).
8. `FAULT_AT` has no step for `conclusion_contradicted`, so it is met at "what".
9. ceremony.test.ts: `refusal` of the first test has no `awaits`, which the contract always gives.
Clean: 27f2184af. Nobody but an owner is asked or told of what waits (only `projectStanding` is read for others); why another agreement is awaited isn't told; no count or empty place tells of anything unseen.
