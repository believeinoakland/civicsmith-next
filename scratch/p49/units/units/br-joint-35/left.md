# br-joint-35: what is left

Branch claude/br-joint-35: claude/br-joint-34 (local head 45a59e446a), br-14a f484f93e0e, br-act-case 2646595075, small-p34-2 bacbf38a08, origin/main c414b763b1. No pull request. **No test was run here.**

## 1. The one list of runs
Only after 8b (claude/sm-b14-binds) is merged on top and origin/main is in. In this order; at each package first `pnpm -w once` for the files named, until each passes, then its one `pnpm check`. "New" = its new cases have never run anywhere.

| Package | `once` first |
|---|---|
| found/rule-questions | test/acts |
| slice/case-facts | test/acts |
| slice/case-document | test/rules (new) |
| slice/case-judging | - |
| slice/publication | test/publication (changed set-up) |
| slice/case-drafts | test/declared (changed here), test/case-drafts (new) |
| tool/case-checker | test/program, rules, specification |
| slice/import-keeping | test/keeping (new) |
| slice/import | - |
| slice/docket | test/docket (new) |
| slice/docket-signing | test/preparing-filings, placing-filings (new) |
| slice/review-copies | test/review-copies (new) |
| slice/case-check-forms | - |
| slice/case-checks | test/cut-rules, person-facts, after (new); chosen |
| slice/case-preparation | test/agreeing, signing |
| slice/determinations | test/removing (new), named, comparing, said |
| slice/success-records | test/act-told, for-cases |
| slice/action | test/carrying (new) |
| slice/action-dates | test/removed (new), proposed |
| slice/filings | test/imported, stating |
| slice/case-signing | test/signing |
| edge/words | test/bound (its lists changed here), say |
| ui/case | test/docket (new) |
| ui/published | test/published |

Left to ci: slice/action-keeping, slice/litigation-holds, slice/escalation, slice/plans, slice/counsel-packets, slice/docket-inbox, app/plane (a line of set-up, a comment or wiring alone), and what stands on tools/world-docket, world-imported. found/redaction, slice/question-reading and the other files of slice/filings are pull request 1288's: checked there.

## 2. Read, and by whom
- By this session, new to them: e8ae18dc36, ddc35fd1a9, f484f93e0e, bacbf38a08: no fault. 144fc8e667 read a third time by the way: none.
- Read by nobody but this session: d52a0f881a (its own mends: three acts from WARNED_ACTS to ACTS in edge/words, `OutcomeOfAccepted` in unmet-types.ts, slice/case-drafts test/declared.test.ts, the table of tool/case-checker CLAUDE.md laid out).

## 3. Settled by hand
Nothing: git merged each without a conflict. Read where two units changed one file: slice/case-checks contract.ts and copied.ts, slice/determinations contract.ts and CLAUDE.md, the worlds of slice/case-preparation and slice/case-signing, edge/words acts, items, screens and refusals.

## 4. To know
- Contracts: slice/docket 99,147 bytes; slice/determinations 98,995, and 8b adds about 450; slice/case-facts 97,842; of 100,000.
- unit 14b: where a case states no outcome, `act_fits_another` reaches an agreeing owner through `readPrepared`'s notices; the page should show it to them.
- ui/action (claude/ui-action) won't typecheck until it takes `code` of each `refusedFor`.
- If claude/br-joint-34 moves again, take it in before the runs.
- For Arch: "For the canon" in body.md.
