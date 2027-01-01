# Older cases that the joined units would make fail: read at a290189e32 against 12f2b20162
**No sure failure was found, so no test was changed, nothing was committed, and no type check or biome was due.** No suite, `once` or `pnpm check` ran. Two small scripts of mine did run code: a search that puts every date phrase in the tests' files to `numberNamer` (p19/old-cases/scan.mjs), and one call of the date matcher on six sentences, to settle a doubt. Both only looked.

## Done, and what was held against what
| Packages | What was looked for in older cases there and above | Found |
|---|---|---|
| found/jurisdictions, found/recognisers | every "N Month", "N of Month" and "N-Month" in all tests and fixtures, by the reader itself; the list test that puts each shared word through the profile's own check | the only phrases read anew outside the new cases are in found/ai-gate and slice/answer-check, which have day readers of their own; "Item 3 March report" (matchers) is found as nothing, as before |
| kernel | nothing changed | - |
| intake/withholding | op lists, op names (app/plane names.test), edge words | the op is a look, so it needs no words; its name is the only one |
| substrate/analysis, analysis-proposals | whole calculations, bindings and the case's own read; what is left after an expunging (`held_json`) | each older whole compare sets two answers of the code side by side, or has tables alone |
| substrate/obligations, obligation-forms | a reader that says an amount isn't there; late by a calculation beside a withdrawn event | figures-in-text names only days there; nothing else |
| slice/norm-answers, determinations | the handed certificates: each says 10 March, the word 10 or 11 March; items of determinations listed whole | hold; no world lays a handed paper by itself |
| slice/breach-effects, action-keeping, litigation-holds | `undoingOf` whole, thanks, items' case, subject and values | undoing.cases is mended in its unit; the others read code, id, `by` |
| slice/public-docket, docket-documents, docket, docket-signing, public-read | captured whole, `kind`, `filedAs`, entries placed by hand beside a filing that contests, copies, items of owners | going.cases is mended in its unit; entries placed by hand are of filings with `contests: false` |
| slice/case-facts, case-words, case-check-forms, review-copies, case-checks, case-preparation, case-signing, success-records, tool/case-checker | `said`, the pieces of `rule_words_differ`, `outcome_left_out`, `whyOut`, `over`, `OutcomeCarried` whole, late disclosures, fixed labels, the checker's allowed packages | settled.cases and the stand-ins are mended in their units; nothing else |
| edge/words | the lists of say.test and bound.test for each new code and type, shared refusals, words avoided, keys' form, placeholders | complete, by reading |
| ui/published, home, document, question, subjects, matter, case, interface; app/plane | readings that a test lacks, counted sentences, untitled papers, prepared entries, `cannotBe`, `out`, `takenBackBy` | given.ts, docket.test and question.test are mended in their units; nothing else |

Every sentence of 25 letters or more that went from a src or contract (slice/filings, ui/action apart) was searched in all tests and tools: none quotes one.

- slice/case-checks figure-entered.cases, changed in the join and not run since: its expected rows were read through against `enteredOf`, and hold.

## Less sure, since read and not run
- edge/words bound.test judges types by a program; I followed it by hand for each new type (`OutcomeOut`, `CannotGo`, `OutcomeOver`, `FileKind`, `CaseWithdrawnCode`, `HandedUnagreedCode`, `DocumentBar`, `UndeterminedReason`).
- Cases in which two acts cross while a passage is asked for (substrate/analysis citations, resting): tying a cell to a figure now waits once more. I saw none that counts the waits.

## Faults of the code
None seen. By design, and worth knowing: "held 3 of March 2026", with no word that leads to a day, gives a month alone now (the contract of `numberNamer` says so).

## Left
slice/filings, ui/action, slice/case-document, slice/case-judging, as the task says. What those two slice packages changed was followed into the packages above them, but for slice/filings and ui/action.

**And all that came into claude/br-next while this was read, a290189e32..36bc297035:** br-hold-follows, br-doubt, br-name-free and two merges of main. None of it is covered here. Packages with a changed source or contract in it: app/plane edge/words found/jurisdictions intake/withholding kernel/passages kernel/store kernel/work slice/assistant slice/case-checks slice/case-document slice/case-judging slice/case-preparation slice/citing slice/contradiction slice/counsel-packets slice/determinations slice/docket-inbox slice/docket-signing slice/filings slice/following slice/guides slice/project-stances slice/reevaluation slice/renditions slice/review-copies slice/steps slice/success-records slice/sweeps slice/understanding slice/wizard-scripts tool/case-checker ui/action ui/matter 
