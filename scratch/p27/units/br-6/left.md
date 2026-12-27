# br-6: units 6a and 6b, on paper

Branch claude/br-6 (worktree /home/user/br-6), on claude/br-4b at 03264f46. No pull request, no code, no test, nothing compiled.

- `packages/slice/publication/contract.ts`: changed in place (6a). `ruleFiles` stands as `declare const` until it is built; `edge/words` lacks the word for `rule_files_outdated` until then, so the branch isn't meant to pass `ci`.
- `docs/engineering/slices/contracts/case-held-answers.md`: all the rest, against sm-b6-checks 620014fa, sm-b6-effects ec538cd9, br-4b 03264f46.

## To carry over by whoever owns those pages
- `determinations-answers.md` §8 (claude/br-3b): 6a is `slice/publication`, `edge/words`; 6b is 6b-1 (`slice/case-evidence`), 6b-2, 6c. `case-form-answers.md` §6 (claude/br-4b) says otherwise of 6a and of `checkAnswerWords`; the new page governs.
- Asks of 3b-1 and 3b-3: §12 of the page (what the marks hold).
- Three canon wordings that need a fold: end of §11 (`fp4kz9`, `vby91z`, `4v8k5m`).

## For Bob (not raised; the coordinator raises it), on `kjhgd2`
**When a new edition of a case says something else about a rule than the last one did, should the page itself say so?**

*Context.* Every edition after the first opens with the team's own words on what changed and why. Civicsmith states whether a rule was followed. *Example:* edition 1 says "The rule was not followed." Then the council's minutes turn up, and edition 2 says "The rule was followed." The team writes: "We added new documents." Whoever read edition 1 isn't told that the main point turned round.

1. **Civicsmith says it (recommended), where both editions state an outcome:** beside the rule, "In edition 1 this read: not followed." *Cost:* one more field and one fixed sentence in the form of a case; a team can't leave it to its own words.
2. **Only the owner is told, before signing.** *Cost:* a reader learns it only by comparing the two editions.
3. **Civicsmith says it also where the new edition states no outcome.** *Cost:* the city learns that something came which can't be published, and that may point to a source.

*Meanwhile built:* option 2 (`rule_reads_otherwise`). *To add option 1:* a field of `CaseRule` and a fixed word in `slice/case-document`, one check in `slice/case-judging`, before a first case is signed. Recommended because the change is Civicsmith's own statement, so it shouldn't depend on what the team chooses to mention.

## Not looked at
- Whether `nbaa98nsp` is met by `readyEvidence` already: read in its contract alone.
- `slice/case-evidence` on pull request 1014: its newest text wasn't compared.
