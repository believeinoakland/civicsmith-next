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
1. **`found/rule-questions` (g7b99s), on the walk's certificate.** "No vote was taken on it before 1 September 2026" was passed over as `words_unknown`, not as `other_day`: neither "before" nor "it" was known in a keeper's writing. Now, beside a day alone, these bound it (`boundOf`, src/known.ts): by, as of, on or before, (up) through, up to / until and including D take D in; before, prior to, until, till, to, up to D do not. So D must be the last day looked at or later for the first, and later than it for the second. The paper's own day bounds all: one signed before the last day is `other_day` whatever it says, and a later D reaches no further. "To" took the day in before; it no longer does. Left as it was: two days in one sentence ("from 1 May 2017 to 1 September 2026") are `other_day` though the span may cover all; a paper signed on the very day of the act counts.
2. The type `OwnerGiven` of kernel/store (`givenBy`), answered by intake/sources and intake/inbox. It isn't an optional field of `OwnerLocked`: that made four more suites due, this makes one. Of a document made from another it is asked of sources. Any statement that ever named a source counts, one put right since too. In a copy put back whose source part nobody opened it can't know.
3. slice/docket and slice/docket-signing: words said on several documents, or of several projects, were asked of the whole team alone, so locked though a hold covers one of them openly; now `about` names those the caller sees.
4. edge/words: `remove_row` and `mark_paid_result` lacked the sentence on a locked copy; five texts still promised "destroyed".

**Notices.** `n02grms00`: met by the three points it names (words go at once; the one sentence, now at every op that takes a ground; the reason for setting aside is locked with the rest). `nd3fwv4gz`: met, in another way than it asks: with a judge nothing of an AI's is left behind while a hold stands, so nothing has to be fetched later. Both true once this is on main with `registerLocks`; neither was closed.

## Not done, in this order
1. `words-all.mjs` names one line, `screen.person.fact-locality | knows`, which both branches had before.
2. A build record of ui/action in this worktree is stale: `tsc -b` tells two errors in hold-told.ts that aren't there.
3. Then: claude/br-rest-joint, origin/main, `canon package-keys --check --since origin/main` again (clean now), the small move of the words (../br-case/left.md, 2), the runs.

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
- delete_step in a matter of one's own is always locked, and its text doesn't say that a locked copy may stay. An own run's leftovers of a document: the same.
- A packet for counsel in a matter of one's own counts as its owner's alone: no row tells that it was handed over.
- What ../br-case/left.md and ../br-hold-2/left.md name as open.

## By `pnpm -w once`, each in its package's folder, lowest first
The case's 89 files in 26 packages; `*` is an older file that changed, the others are new.
1. found/rule-questions: bounded, brought, handed, questions*
2. slice/case-facts: brought, calculation-shape*, handed, money-words
3. slice/public-docket: original
4. slice/case-document: edition*, evidence*, handed, held-to, open-words, over-container, undone
5. slice/case-judging: open-words, undone
6. substrate/norm-binding: kept-adoptions
7. tool/case-checker: over-container, specification*
8. substrate/analysis: stale-now*
9. slice/case-drafts: open-words
10. slice/review-copies: open-words
11. slice/question-reading: sold-section, duty-hidden*
12. slice/renditions: declared*, docket-photo, renditions*
13. slice/docket-documents: docket-documents, on-word
14. slice/docket: on-word, docket*
15. slice/docket-signing: duty-not-owed*, on-word, placing-filings*, preparing-filings*
16. slice/case-evidence: archive-names, archive-stamps, duty-apart, over-archive, material*, reach*
17. slice/norm-answers: handed, rival-version, told-apart, misled*, moved*, own-policy*
18. slice/case-checks: act-not-shown, confirming, cut-open, cut-rules*, cut-undone, duty-not-shown, event-not-shown, form-before, list-not-shown, name-told, not-told, open-words, over-archive, stale-again, undone, law-not-shown*, legs*, rule-not-shown*
19. slice/case-preparation: holding*
20. slice/breach-effects: undoing
21. slice/success-records: own-policy, undone-unseen, undone, outcomes*
22. slice/filings: stating*
23. ui/case: archive-goes, case*, docket-word, docket*, looked-before*, open-words, rule-not-shown*, undone
24. ui/document: photo-docket
25. ui/matter: handed, matter*
26. ui/published: docket-original, open-words, over-archive, published*, undone

**With them the hold's, at their places in the order of tiers:** kernel/store: locks. intake/captured-files, intake/inbox, intake/sources: locked; intake/sources: given. slice/import-keeping, slice/understanding, slice/looks, slice/standing, slice/assistant: locked. slice/litigation-holds: locks. ui/feed: locked. app/plane: alone, then held. Changed older ones: edge/words say; ui/action hold, way-there. `bearing` of ui/shell in `ci` alone.

## Suites due: 115, each once (intake/source-parts is new, by `OwnerGiven`)
The union of both units' reckonings (74 and 70, of which 30 are both's) with today's changes. To be reckoned anew once claude/br-rest-joint is in, since that branch has moved. The move of the words spares ui/signing and ui/wizards; ui/shell is due by the hold in any case. The store's contract was shortened only in comments of items whose users are due already: that adds none.
app/plane, dist/bundler, dist/installer, e2e/journeys, edge/words, found/rule-questions, intake/attestations, intake/capture, intake/captured-files, intake/fetch, intake/file-safety, intake/gathering, intake/inbox, intake/review, intake/source-parts, intake/sources, intake/withholding, kernel/authority, kernel/credentials, kernel/members, kernel/passages, kernel/provenance, kernel/record, kernel/store, slice/action, slice/action-dates, slice/action-keeping, slice/ai-catalog, slice/aspirations, slice/assistant, slice/bias, slice/breach-effects, slice/case-check-forms, slice/case-checks, slice/case-document, slice/case-drafts, slice/case-evidence, slice/case-facts, slice/case-judging, slice/case-preparation, slice/case-signing, slice/case-words, slice/citing, slice/contradiction, slice/contradiction-acts, slice/counsel-packets, slice/determinations, slice/docket, slice/docket-documents, slice/docket-inbox, slice/docket-signing, slice/escalation, slice/filing-templates, slice/filings, slice/find, slice/follow-readings, slice/guides, slice/import, slice/import-arrivals, slice/import-keeping, slice/import-lens, slice/inquiry, slice/litigation-holds, slice/looks, slice/network, slice/norm-answers, slice/operations, slice/plan-replies, slice/plans, slice/project-journal, slice/project-stances, slice/projects, slice/public-docket, slice/public-read, slice/publication, slice/question-keeping, slice/question-reading, slice/reevaluation, slice/renditions, slice/review-copies, slice/run-web, slice/standing, slice/standing-acts, slice/steps, slice/success-records, slice/sweeps, slice/understanding, slice/watches, substrate/analysis, substrate/analysis-proposals, substrate/calendar, substrate/norm-binding, substrate/obligations, substrate/organisations, substrate/people, substrate/time, tool/case-checker, ui/action, ui/ai, ui/case, ui/document, ui/entry, ui/feed, ui/find, ui/home, ui/intake, ui/matter, ui/projects, ui/published, ui/question, ui/settings, ui/shell, ui/signing, ui/subjects, ui/wizards
`ci` alone: dist/bundler, ui/shell.
