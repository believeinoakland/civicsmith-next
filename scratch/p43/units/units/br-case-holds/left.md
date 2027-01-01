# The joint of the case and the hold (claude/br-case-holds, pushed; 1 January 2027). NO TEST WAS RUN
claude/br-hold-2 is whole in it.

## Done
- The six commits of item 1349 read by somebody new; both branches joined (git found no conflict).
- Landing 3's last two built: slice/determinations, slice/docket-inbox.
- kernel/store's three reading items and the column `ground` (landing 4's first section), one small case in `test/workers/locks.cases.ts`.
- Types clean: kernel/store, norm-answers, determinations, docket-inbox, docket-signing, litigation-holds, the packages of landing 3, edge/words, ui/shell, ui/matter, ui/case, ui/published, ui/document, ui/action, app/plane, with their tests. Biome clean on what was written.

## Read and mended by a worker of Port #43 (1 January 2027). NO TEST WAS RUN
Read as somebody new: b77a2046, 8a674555, 23038d1d, 61f00635, 028f2192, ef1d59cc (the hold's); 8971a59f, 63337a9a, d513bbc9, 3e3dfae4 (the case's); slice/docket-documents and slice/docket against the table of cases; the joined words.
**Nobody but their writer has read these five, and the first waits for somebody else's reading:**
1. **`found/rule-questions` (g7b99s), on the walk's certificate.** "No vote was taken on it before 1 September 2026" was passed over as `words_unknown`, not as `other_day`: neither "before" nor "it" was known in a keeper's writing. Now, beside a day alone, these bound it (`boundOf`, src/known.ts): by, as of, on or before, (up) through, up to / until and including D take D in; before, prior to, until, till, to, up to D do not. So D must be the last day looked at or later for the first, and later than it for the second. The paper's own day bounds all: one signed before the last day is `other_day` whatever it says, and a later D reaches no further. "To" took the day in before; it no longer does. Left as it was: a paper signed on the very day of the act counts.
2. The type `OwnerGiven` of kernel/store (`givenBy`), answered by intake/sources and intake/inbox. It isn't an optional field of `OwnerLocked`: that made four more suites due, this makes one. Of a document made from another it is asked of sources. Any statement that ever named a source counts, one put right since too. In a copy put back whose source part nobody opened it can't know.
3. slice/docket and slice/docket-signing: words said on several documents, or of several projects, were asked of the whole team alone, so locked though a hold covers one of them openly; now `about` names those the caller sees.
4. edge/words: `remove_row` and `mark_paid_result` lacked the sentence on a locked copy; five texts still promised "destroyed".

**Notices.** `n02grms00`: met by the three points it names (words go at once; the one sentence, now at every op that takes a ground; the reason for setting aside is locked with the rest). `nd3fwv4gz`: met, in another way than it asks: with a judge nothing of an AI's is left behind while a hold stands, so nothing has to be fetched later. Both true once this is on main with `registerLocks`; neither was closed.

## Read and mended by a second worker of Port #43 (1 January 2027). NO TEST WAS RUN
The five commits above were read by somebody new. Mended:
1. **docket, docket-signing (e0a492b3a1).** Where one act removes words said on a document of the member's own matter and others said on no document, or on one that the caller doesn't see, the judge was told of the first alone, and could let all of it go for good as its owner's own. Now `slice/docket` names the published case in place of what isn't seen or is none, and `slice/docket-signing` is `unseen` unless every project is seen. No case of its own covers it.
2. **found/rule-questions (cb424b1a2f).** "By 2 April 2026 at 9 a.m." no longer takes in the whole day; "in 2025-26" alone is no longer read as all days. Known now: "through and including", "on or prior to", "as of the date of this letter", "to date". **A span** ("from ... to", "between ... and") counts where it holds every day looked at: "from" takes its day in, the end goes by the same words as a day alone, "between" takes in neither day, "inclusive" both; several spans only without a gap; each in a sentence that says itself that it wasn't done. Else `other_day`, whose words now say "or not for every day asked for"; with an unknown first day, the reason why that day isn't known.
3. words: `delete_step` says that a locked copy may stay; `mark_paid_result` ends on what is cut off, which "It goes out of sight" then speaks of.
4. ui/case (1c900ec802; the four buttons): item 1372's band, and `ns5kmjtr4`. "By its address" names `import_from_address` and not `open_bringing`, as the notice has it, since that act isn't in that form.
5. **The check of types couldn't run at all on this branch, nor on claude/br-case:** case-checks and case-preparation used tools/world-determinations in their tests, which rests on slice/determinations, which rests on case-preparation: a circle, which turbo refuses, and so would `pnpm check` and ci. `answersOf` now stands in tools/world-answers (fbfebc45b9), named in the turbo.json of the packages that use it.
6. slice/case-document `edition`: a case expected a made-up `ref` ("labeled page 900"), and would have failed since pull request 1397. The other due suites were searched (literals, helpers, expected words): the made-up refs left there are compared with nothing. Whole answers that lack a new field: none found.
7. Who must act on the hold's contracts: docs/engineering/slices/port/owed/br-hold-subject.md; without it the merge raised ten notices.

(What only their writer had read was read since: the next section.)

State: origin/main with pull request 1434 (claude/br-rest-joint, landed) is in. Clean: types of the whole repository, biome, parse.mjs, words-all.mjs, package-keys, `canon merged --dry-run` (no notice), the undeclared reaches of the tests.

## Read and mended by a third worker of Port #43 (1 January 2027). NO TEST WAS RUN
Read as somebody new: cb424b1a2f with c0666e0e7b, e0a492b3a1, 1c900ec802, 718beff8fe, fbfebc45b9, b9bb50e3b1, 228c49dbd0, bf83449bcc, the words of b96866f7be (23 sentences, each once, unchanged, and no other word lost in the merge). Mended:
1. **found/rule-questions (a5c5598172).** Counted for more than they say: "At 9 a.m. the council took no vote"; "through 10 March 2026 - 9 a.m."; "(2025-26)", ", 2017-2019"; "2 April 2026 the council took no vote" and "no vote on it 2 April 2026" on the letter's own day; "by the 11 March 2026 resolution"; two spans of two different acts joined. Passed over though plain, and read now: "since" a day, "from ... to date / to the present / through the date of this letter", "for the period (from) ... to", a dash in a span, "between ... through", "at any time prior to", "by 5 p.m. on" a later day, "as of this date, 2 April 2026,", "as of 2 April 2026 ... prior to / from ... to". Reason: where days can't be told it is `day_unsettled`, no longer `other_day` (two older cases changed for it). 31 sentences are in test/bounded.test.ts.
2. **docket-signing (798969a42f).** e0a492b3a1 made an act over a project the caller sees and one they don't `unseen`, so that an open hold on the seen one no longer refused it. Now it does; the hidden one's published case is named in its place. No case of its own. docket was right as it was; its case is test/on-hidden.test.ts.
3. success-records' second run lacked tools/world-answers in turbo.json (967312cf29).

(Both read since: the next section.)

**Known and left:** Whoever placed a hold on a project or document that the caller doesn't see isn't told by the feed where the removal went out of sight together with others; the copy is kept locked. docket does so since e0a492b3a1.

## Read and mended by a fourth worker of Port #43 (1 January 2027). NO TEST WAS RUN
1. **found/rule-questions (a5dbcfcfe2): what a5c5598172 had was open, and is rebuilt closed.** Days, weekdays, hours, "between" and any number like "2025-26" or "01-2026" were known words wherever they stood, and three later looks barred some of them again. Now `src/kept-days.ts` holds one list of five forms (a span; "since"; a bound, "as of" among them; the writing's own day at a line's end; any other day, weekday or hour alone). A word of time is known only as a part of a form; else `words_unknown`, or `day_unsettled` where it is a day that can't be told or the forms stand together otherwise than one bound, or joined spans, with "as of" beside. `boundOf`, `spansOf`, `ofOneDay`, `coversAll` are gone.
   Sentences that counted for all days and no longer do: "the contract year 2026", "in 01-2026", "on 03-10", a bound in a sentence that doesn't say itself that it wasn't done.
   Read now: "between January 1 and March 11, 2026", "from 1 January to ...", "by Mar. 10, 2026" (a month's short form ends no sentence; that holds for every reading of this package). "Between ... and March 10" doesn't take the 10th in, as before.
   The 31 cases stand unchanged; 24 sentences were added in two cases of test/bounded.test.ts. Traced by hand, never run.
2. Read, nothing to mend: 798969a42f, 967312cf29, d113952dd8, 7816ffea78, the merge with main in compose.ts.
3. claude/br-undo is merged in (d221b05e59).

**Nobody but its writer has read:** a5dbcfcfe2.
**Costs a question now:** two bounds in one sentence ("By 1 April 2026 ... before 11 March 2026"); a day right before "contract", "vote" or the like with no comma; an act's number such as "24-12" or "2026-03" with no word like "contract" right before it.
**Left as an older case of questions.test.ts has it:** the letter's own day after a comma at the end of the sentence ("took no vote on the contract, 2 April 2026.") is taken for the letter's date, and so for all days before.

## The case's new tables and removals, judged by the design's table of cases
| What | Goes by | Comes out as |
|---|---|---|
| `answers_handed` and its words, with the laid pieces, pieces left out and sums of norm-answers, once a document is gone | **was: plain deletion in no asking, so lost for good under a hold.** Now `src/clearing.ts`, in the consumer's round, `follows` the document | as the document went |
| the same words, removed by a member's act | determinations' expunging, over the record | refused, locked or gone, as the record |
| `docket_copy` of slice/renditions | forgetRenditions, in the commit of whoever removes the document | as the document went |

## Weighed against the code: all three hold
- **norm-answers:** an act no longer clears what is held of a gone document; the consumer does, before it notes. Meanwhile no read shows them: each asks whether the document is held. The cases that use these tables' names don't look after an act alone.
- **docket-inbox:** `unseen` is kept with what an act left to do later (`TO_EXPUNGE`), so that it is locked then too.
- **The reader of locked copies:** the paper let it read every table. Changed: a table of the class `never` gives its values only where it was named with the reader, since such tables hold secrets too; one that no bound package declares gives none. Who reads must still hold back `leaves_locked`. Instants are compared in one form. Reading while no hold stands isn't refused by the store: the package that is named has to look.

## Known and left
- In a matter of one's own, what another member chose for their own credit goes for good with its owner's removal (slice/case-evidence `expunge_from_evidence`): thin as evidence, and the store has no word for "not the owner's alone".
- A file held as what was sent, named by an action's entry, still counts as its owner's alone; the letter's text doesn't.
- delete_step in a matter of one's own is always locked. An own run's leftovers of a document: the same.
- A packet for counsel in a matter of one's own counts as its owner's alone: no row tells that it was handed over.
- What ../br-case/left.md and ../br-hold-2/left.md name as open.

## By `pnpm -w once`: once.txt, 118 files in 44 packages, lowest first
1. found/rule-questions: bounded, brought, handed, questions
2. kernel/store: locks
3. kernel/authority: workers
4. intake/captured-files: locked
5. slice/looks: locked
6. intake/inbox: locked
7. intake/sources: given, locked
8. slice/case-facts: brought, calculation-shape, handed, money-words
9. slice/case-document: edition, evidence, handed, held-to, open-words, over-container, undone
10. substrate/norm-binding: kept-adoptions
11. slice/case-judging: open-words, undone
12. slice/public-docket: original
13. slice/publication: publication
14. substrate/analysis: stale-now
15. slice/question-reading: duty-hidden, sold-section
16. tool/case-checker: over-container, specification
17. slice/understanding: locked
18. slice/case-drafts: open-words
19. slice/renditions: declared, docket-photo, renditions
20. slice/docket-documents: docket-documents, on-word
21. slice/docket: docket, on-hidden, on-word
22. slice/import-keeping: locked
23. slice/docket-signing: duty-not-owed, on-word, placing-filings, preparing-filings
24. slice/review-copies: open-words
25. slice/case-evidence: archive-names, archive-stamps, duty-apart, material, over-archive, reach
26. slice/norm-answers: handed, misled, moved, own-policy, rival-version, told-apart
27. slice/case-checks: act-not-shown, confirming, cut-open, cut-rules, cut-undone, duty-not-shown, event-not-shown, form-before, law-not-shown, legs, list-not-shown, name-told, not-told, open-words, over-archive, rule-not-shown, stale-again, undone
28. slice/case-preparation: holding
29. slice/breach-effects: undoing
30. slice/success-records: outcomes, own-policy, undone, undone-unseen
31. slice/litigation-holds: holds, locks, pressure, reach
32. slice/action-dates: page, removed
33. slice/filings: stating, texts
34. slice/plans: reading
35. slice/standing: locked
36. slice/assistant: locked
37. ui/feed: locked
38. edge/words: say
39. ui/action: hold, way-there
40. ui/case: archive-goes, case, docket, docket-word, looked-before, open-words, rule-not-shown, undone
41. ui/document: photo-docket
42. ui/matter: handed, matter
43. ui/published: docket-original, open-words, over-archive, published, undone
44. app/plane: alone, held, program
`bearing` of ui/shell in `ci` alone.

## Suites due: 113, each once, against claude/br-rest-joint
app/plane, dist/bundler, dist/installer, e2e/journeys, edge/words, found/rule-questions, intake/attestations, intake/capture, intake/captured-files, intake/fetch, intake/file-safety, intake/gathering, intake/inbox, intake/review, intake/source-parts, intake/sources, intake/withholding, kernel/authority, kernel/credentials, kernel/members, kernel/passages, kernel/provenance, kernel/record, kernel/store, slice/action-dates, slice/action-keeping, slice/action, slice/ai-catalog, slice/aspirations, slice/assistant, slice/bias, slice/breach-effects, slice/case-check-forms, slice/case-checks, slice/case-document, slice/case-drafts, slice/case-evidence, slice/case-facts, slice/case-judging, slice/case-preparation, slice/case-signing, slice/case-words, slice/citing, slice/contradiction-acts, slice/contradiction, slice/counsel-packets, slice/determinations, slice/docket-documents, slice/docket-inbox, slice/docket-signing, slice/docket, slice/escalation, slice/filing-templates, slice/filings, slice/find, slice/follow-readings, slice/guides, slice/import-arrivals, slice/import-keeping, slice/import-lens, slice/import, slice/inquiry, slice/litigation-holds, slice/looks, slice/network, slice/norm-answers, slice/operations, slice/plan-replies, slice/plans, slice/project-journal, slice/project-stances, slice/projects, slice/public-docket, slice/public-read, slice/publication, slice/question-keeping, slice/question-reading, slice/reevaluation, slice/renditions, slice/review-copies, slice/run-web, slice/standing-acts, slice/standing, slice/steps, slice/success-records, slice/sweeps, slice/understanding, slice/watches, substrate/analysis-proposals, substrate/analysis, substrate/calendar, substrate/norm-binding, substrate/obligations, substrate/organisations, substrate/people, substrate/time, tool/case-checker, ui/action, ui/ai, ui/case, ui/document, ui/entry, ui/feed, ui/find, ui/home, ui/intake, ui/matter, ui/projects, ui/published, ui/question, ui/settings, ui/shell, ui/subjects
`ci` alone: dist/bundler, ui/shell. ui/signing and ui/wizards are spared by the move of the words. Besides, tools/checks.

**Due for no changed behavior, and not spared simply:**
- 26 by kernel/store alone: intake/attestations, intake/capture, intake/fetch, intake/file-safety, intake/gathering, intake/review, intake/withholding, kernel/credentials, kernel/members, kernel/provenance, kernel/record, slice/ai-catalog, slice/bias, slice/contradiction-acts, slice/find, slice/follow-readings, slice/inquiry, slice/operations, slice/standing-acts, slice/sweeps, slice/watches, substrate/calendar, substrate/obligations, substrate/organisations, substrate/people, substrate/time. One test file of each does `import * as kernelStore` to hand it to `takeCopy` and `putBack`, so any new item of the store makes it due. Changing that line makes it due as well, now; done with any later change of such a package it would spare the next time.
- slice/project-journal, slice/run-web, and in part slice/assistant, slice/filing-templates: tools/world-stances' part of the lockfile.
- The rest by a changed type or item, or their own code.
