# Left of 12a (30 December, after the third reading and the joint; findings-3.md)
Branch claude/br-12a, pushed. In it: origin/main at a632f5adb (1293; 1287 too) and origin/claude/ui-action at d13563eaa, which another worker lands and may still push to: fetch it, and merge it again before the first run. NO test was run. Whole typecheck, biome and the key lists are clean.

## Read by nobody but their writer
- 8bb4c4d10: the mends of the third reading (slice/case-checks src/left-out.ts, src/moved.ts, one test).
- 061b58509: the merge of claude/ui-action (by hand: below).
- bd9f77ae9: `support_left_out` (slice/case-checks, slice/case-check-forms, edge/words), with test/workers/supported.cases.ts.

## The joint, settled by hand
- slice/case-checks: `form` of the pins is 6, in the type, `pinsOf`, compose.ts and the comment (5: the days of the acts, from 8b; 6: `against`, `out`, `said`).
- src/moved.ts there: both imports; app/plane src/compose.ts: `citing` and `likeCases` both.
- slice/success-records met without a conflict (`actHeld`, `actNow` and `actedOn` stand side by side). Every line that either side added was looked for after the merge: none lost, none doubled.

## For B3: what the pages draw
- **ui/case, before preparing, and where `awaits` names the signer or agreeToCase refuses `suggestion_undecided`:** `suggestedAgainst` {project, findings: `findings` and `beneath` of PreparedShown, twenty at a time}: `open`, each with Connect and Set aside (a reason if they wish; say that it may be published); `others.items`: `against: false`: "Does this speak against the claim?", No in one click (`sayWhetherAgainst`); `against: true`: connect or set aside; `aside: true`: the word alone is missing; `setAside`: how many, with the way to them; `more`. Read again after each act. Never a word of why another owner's agreement is awaited.
- **ui/case, notice `evidence_left_out`:** the finding, the thing (`thing`, else the page of `of`), `from` in words, `named` or "behind the sentence that something was left out"; the way in: restore or cite it, conclude again.
- **ui/case, notice `support_left_out`** {finding, of, thing, from}: what was connected in support of the claim and is left out; the case says nothing of it. The way to the statement of what was left out, where the author may name it, but not where `thing` is `null`; or restore it as support and conclude again. Told apart from `evidence_left_out`: it holds nothing up. A question with many rejected accounts may have a long list, so fold it.
- **ui/case, fault `conclusion_contradicted`:** beside its finding, with the way to the conflict; to owners alone.
- **ui/case, faults:** `about` {determination, norm, portion}; then drop `statedPlace` (src/case-needs.ts) and `isOfDrawn` (src/rules-seen.ts).
- **ui/case draft view, its review file, ui/published:** `leftOut.evidence`, `leftOut.suggestions`, `othersAside`, apart from the author's statement and marked as Civicsmith's. The model is `left_out.*` in slice/case-document src/words.ts, whose sentence of evidence changed ("This case doesn't set it against the finding."). Only rules and `others` are drawn today.
- `rule.left_out_others` is one sentence for rules and evidence alike: nothing beside it may tell which.

## Notices
ids.txt has those met (14); `ndc21mhmk` (`2jr8tk`) is met now too, once the pages draw it. `nf72d892s` (`1xppq4`) is 12b's. `n25w2cgr4` needs nothing of its own. Of `bas156` the marking of opinions is unit 13's.

## Not mended
"Owes" of docs/engineering/slices/port/owed/br-12a.md, and the last part of findings-2.md. slice/case-document's contract is 97,264 bytes: 12b must shorten or split first.

## The ONE list of runs for unit 11 and 12a, once, at landing
After claude/ui-action has landed, with its own runs, and origin/main is in; what ui-action's runs have passed on the same code is held.
1. First by `pnpm -w once`, one file each, until green:
   - slice/case-checks: test/supported.test.ts (new), left-out.test.ts (new), chosen, moved, judging, beneath;
   - slice/case-judging: rules, checks, sentences; slice/case-document: rules, evidence; tool/case-checker: calculations;
   - slice/question-reading: reads; slice/case-preparation: agreeing; slice/case-signing: signing; slice/success-records: for-cases, moved, outcomes, whole; slice/review-copies: copies; ui/case: case; ui/published: published. (The pages' next step changes the last two: only after it.)
2. Then `pnpm check` once each: slice/question-reading, case-facts, case-document, case-judging, case-check-forms, case-drafts, case-checks, case-preparation, case-signing, success-records, review-copies, publication; edge/words; tool/case-checker; ui/case, ui/published.
3. Only their test world changed, by a line: slice/plans, filings, escalation, counsel-packets, action-dates, litigation-holds, plan-replies: one check each.
app/plane is typechecked. Not here, but in `ci`: what worker.md names (CHECK_HOST).
