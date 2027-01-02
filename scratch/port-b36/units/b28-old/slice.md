# Part "slice": packages/slice, edge, app, tool, dist (read against e3ff391be2; keepers at 03ef7fe70e)

**No test was run, no types were run, and nothing was changed: no case was found untrue.** So there is no commit on claude/sm-b28-old-slice.

## Not reached, or reached only by search
- The reading covers by search, and not case by case: packages whose tests name no changed op, type or helper (case-document, case-facts, case-judging, guides, docket*, register*, import*, ai-*, network and the like).
- packages/tool and packages/dist: searched by name alone. Nothing uses what changed. dist/bundler and dist/ai-list stand on the list that is never run here.
- origin/claude/sm-b28-joint has three commits that this branch lacks (b695e54cf3, a ui revert 52b7a2acbc, 56fb81074e). Not read, since ui isn't mine; if the revert takes words out of edge/words/src/words/twice-screens.ts, no case of edge/words names them by key.
- That types hold was not checked. Where a made-up world needs a new field (`contents`, `time`, `knewEvent`) the compiler tells it.

## Changed packages
- slice/action-dates: searched, nothing. Each old case that cites a passage (day-later, day-anew, day-unfound, day-gone, dates, readers, places) was held line by line against the daily look of every date (`look`, `lookAt`, `clocksCited`). In each the kept finding comes out as the case says, also for dates met before the look. No case asserts an alarm, a wake or a number of firings. `w.pass` takes up to 600 firings; the longest is 51 dates in two batches a day.
- slice/action-dates history-told.cases.ts:122 (splitEvent): no event was joined, so `events_joined` isn't met.
- slice/plans: searched, nothing. The new slot `registerDaysMissing` is filled once per handle in plans/ and plan-replies/ worlds; filings, escalation, counsel-packets start no plans, and the unfilled slot answers false. Day cases hold.
- slice/projects: searched, nothing. progress.cases (amounts, letters that went, `from` in id order) hold with `standingFactsOn`; its figures have no reader, so `inText` is never false. readers.cases measurements name no joined event. The five new files were read against one another's changes too.
- slice/steps: searched, nothing. Every look that names a passage (finds.cases 98, 139, 190, 265; places.cases 17, 46) has a whole document or its first paragraph, or is the new refusal.
- slice/contradiction-acts, aspirations, case-signing, understanding: searched, nothing.
- edge/words: searched, nothing. Compared by the test's own `writtenIn`/`namedBy` (a script, no test: slice-types-compare.mjs): every type whose codes moved or grew is named by a vocabulary, a refusal or a list; no listed type went idle; `events_joined` is declared by one package alone. New sentences hold to the avoided words, the British spellings and the placeholder rules.
- app/plane: searched, nothing. names.test has event-forms; `authority_chain` is offered as no tool, and `calculations_of` is named alone, with no order.

## Unchanged packages that use what changed
- Joined events (`mergeEvents`): success-records successes:132, breach-effects cures:375, norm-answers was-told:59, misled:90, moved:101, removing:230, determinations judging:524, named:45, told:435, event-withdrawn-joined:20 and :54, case-checks timeline-out:160. In each whoever reads knew the event by that id before the joining, or by a member's own word, so `knownBy`, `eventKnownAs` and the aliases answer as before. Nothing.
- norm-answers reading:122 and :449 (splitEvent): no joining. Nothing.
- Matches and "met by" (case-checks, case-evidence, question-reading, reevaluation, success-records, understanding): every duty matched there is set off by a date, which hides from nobody. Nothing.
- Withdrawn events (breach-effects, case-checks, determinations, filings, project-journal, reevaluation, success-records, norm-answers, plans): none holds a whole answer of `occurrencesOf` against a list, so the new `withdrawn` breaks nothing.
- Money: no case outside projects and contradiction-acts reads a figure from another one; contradiction and case-checks amount-entered use their own reader and no `beneath`. export and restore count no tables of money or calendar by number. Nothing.
- Made-up answers cast past their type: only follow-readings world:544 (`money: {} as never`), which nothing changed reaches.

## By claude/sm-b28-keepers (read only, edited nowhere here)
- plans options.cases.ts:509-510 call `optionSeen` without the new last argument: untrue by that branch, and already mended on it.
- aspirations, project-journal, projects and understanding worlds lack `knewEvent`: already given on it.
- plans reading.cases 97-170 (what went with a letter), days, replies, day-*, cure-withdrawn; plan-replies 260-300 and 840-880; understanding noticed 470-530: held against `sawThen`, `statedAt`, `knew` and the `at` of what is named. Nothing more becomes untrue.
- lineSeenBy's new `at`: no case here makes one up or compares a whole one.

## Port's packages
No case of them is made untrue, and no file of them was changed.
