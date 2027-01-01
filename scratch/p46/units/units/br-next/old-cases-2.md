# Older cases that the joined units would make fail, part 2: read at 36bc297035 against 12f2b20162
**No sure failure was found, so no test was changed.** Nothing committed or pushed (branch claude/br-next-old2 stands at 36bc297035); no type check or biome was due. No suite, `once` or `pnpm check` ran. All is by reading and by searches of the files' text.

## What was held against what
| Change | Older cases looked at | Found |
|---|---|---|
| slice/filings: questions, terms and open points bear nothing out (`membersWords`) | every sentence in the cases that cites a finding, a determination or a calculation: sentences, texts, accusing, own-words, day-unfound, imported, given | each rests on a claim, a paper, a day, a result or a stated point. "There were 40 permits" was mended in its unit, and `ofRows` / `ofActs` hold with the new words |
| slice/filings: a figure not found gives no amount and no calculation | points of an account, calculations typed in | the made-up analysis answers `null` ("can't be told"), never `false`, so nothing drops out |
| slice/filings `calledOutside`: `leftOut`, names with a street | called-outside.cases, its users | the cases read fields singly; no name there holds a street or a number |
| ui/action: `leftOut`, a point still open stated as a question, longer sentences, the box above a file | every stand-in of `outside:`, `points`, counts of keys, files compared | file-names.test is mended in its unit; older views give no `outside:`, which reads as none left out |
| slice/case-document: questions and ways apart, days laid, all of an unfound calculation as members' words | evidence, rules, open-words, undone, two-kinds, amount-entered, days, extracts | evidence.test joins both lists; whole `membersWords` are of determinations that ask nothing, or of a calculation in the old order |
| slice/case-judging: `said`, one fault for each piece that isn't in the rule, a thing's number before a month, "day of", questions that ask again, an amount as entered | sentences, checks, rules, open-words, hour, undone | `faultsOf` leaves `said` out; rules.test is mended in its unit; its altered rules have no rows, so the one fault with `words: null` stands |
| tool/case-checker: words of `said` and of a piece, the specification | program, rules, check, specification | words are keys by a proxy; the codes are as before; every field named |
| slice/case-words, case-facts | reworded "As it was written where it was read" and three labels | quoted nowhere |
| a number before a month, in all tests and tools/world* | text search for "name N Month", "N of Month", "x-N Month YYYY" and "N Month N, YYYY" | only found/ai-gate and slice/answer-check have them, which have readers of their own; "Resolution 1405 of March 9" and "Item 3 March report" read as before |
| kernel/store `wentWhileHeld`, intake/withholding `wayOfText`, the forgetters' `follows` | cases under a hold in withholding, filings, slices with free words; those that register locks | without registered locks the hold is asked and answered as before, and the act followed is the same one; cases with locks don't use the new path, but for the new ones |
| slice/case-checks `whatWent`, and its users case-preparation and review-copies | holding, expunging, locked-text, agreeing, copies, removing, keeping | holding.cases is mended in its unit; evidence still goes in the same firing where no lock stands |
| `originTold`, `nameTold`, addresses in docket-signing | every address or file name with figures in the cases of slice/* and app/plane | only the new cases hold a street; `offices-2019` is none |
| what came in after a290189e32 beside: looks not told (project-stances, case-checks, success-records), `countsUnfound` in determinations, re-evaluation | moved, for-cases, undone, act-told, legs, copy-move-told | no older case moves by a look or a flag alone |

## Less sure, since read and not run
- slice/case-judging checks.test and hour.test: the limits on time. The new look before each bare day is bounded (90 letters), but the time was not measured.
- slice/case-checks legs.cases, the connection read from a letter: a changed mark is now a cause only where the project's own papers have it. The case asks marks and notices, not causes, so it should hold.

## Faults of the code
None seen.

## Not covered
- df7a52afed and 02ae3a986c, which came into claude/br-next since (mends 1 to 3 of Arch: late.ts, over.ts, docket-owed.ts).
- The packages of old-cases-1.md, where nothing of mine meets them, and what changed in them after a290189e32 beyond the last rows above.
