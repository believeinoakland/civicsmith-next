# The joint of the case and the hold (claude/br-case-holds, pushed; 1 January 2027). NO TEST WAS RUN
Stopped here because the coordinator handed over, not because it was done. claude/br-hold-2 is whole in it.

## Done
- The six commits of item 1349 read by somebody new; both branches joined (git found no conflict).
- Landing 3's last two built: slice/determinations, slice/docket-inbox.
- kernel/store's three reading items and the column `ground` (landing 4's first section), one small case in `test/workers/locks.cases.ts`.
- Types clean: kernel/store, norm-answers, determinations, docket-inbox, docket-signing, litigation-holds, the packages of landing 3, edge/words, ui/shell, ui/matter, ui/case, ui/published, ui/document, ui/action, app/plane, with their tests. Biome clean on what was written.

## Not done, in this order
1. **Where both changed one file:** in compose.ts, review-copies' contract and the words' tests the two sides' places lie apart, and no word stands twice. The words' sources were joined by git and not read.
2. **The list of the case's branch's removals was made by one search** (new CREATE TABLE, DELETE, `= NULL`, expunge in `src`). It gave three things, below. New *ops* and what `slice/docket-documents` and `slice/docket` keep were looked at in that search alone.
3. `words-all.mjs` names one line, `screen.person.fact-locality | knows`, which both branches had before. `parse.mjs`: 373 files parsed.
4. `canon package-keys --check --since origin/main` is clean now; run it again after main is merged in.
5. A build record of ui/action in this worktree is stale: `tsc -b` tells two errors in hold-told.ts that aren't there (`tsc -p packages/ui/action --noEmit` is clean). A fresh worktree has none.
6. Then as below: claude/br-rest-joint, origin/main, the small move of the words (../br-case/left.md, 2), the runs.

## The case's new tables and removals, judged by the design's table of cases
| What | Goes by | Comes out as |
|---|---|---|
| `answers_handed` and its words, with the laid pieces, pieces left out and sums of norm-answers, once a document is gone | **was: plain deletion in no asking, so lost for good under a hold.** Now `src/clearing.ts`, in the consumer's round, `follows` the document | as the document went |
| the same words, removed by a member's act | determinations' expunging, over the record | refused, locked or gone, as the record |
| `docket_copy` of slice/renditions | forgetRenditions, in the commit of whoever removes the document | as the document went |

## For whoever reads next: weigh these
- **norm-answers:** an act no longer clears what is held of a gone document; the consumer does, before it notes. A case that looks at the rows after an act alone would fail; none was found by a search for the tables' names.
- **docket-inbox:** `unseen` is kept with what an act left to do later (`TO_EXPUNGE`), so that it is locked then too.
- **The reader of locked copies:** the paper let it read every table. Changed: a table of the class `never` gives its values only where it was named with the reader, since such tables hold secrets too; one that no bound package declares gives none. Instants are compared in one form. Reading while no hold stands isn't refused by the store: the package that is named has to look.

## Known and left
- In a matter of one's own, what another member chose for their own credit goes for good with its owner's removal (slice/case-evidence `expunge_from_evidence`): thin as evidence, and the store has no word for "not the owner's alone".
- A file held as what was sent, named by an action's entry, still counts as its owner's alone; the letter's text doesn't.
- delete_step in a matter of one's own is always locked. An own run's leftovers of a document: the same. Nothing is told.
- A packet for counsel in a matter of one's own counts as its owner's alone: no row tells that it was handed over.
- What ../br-case/left.md and ../br-hold-2/left.md name as open.

## By `pnpm -w once`, each in its package's folder, lowest first
The case's 89 files in 26 packages; `*` is an older file that changed, the others are new.
1. found/rule-questions: brought, handed, questions*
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

**With them the hold's, at their places in the order of tiers:** kernel/store: locks. intake/captured-files, intake/inbox, intake/sources: locked. slice/import-keeping, slice/understanding, slice/looks, slice/standing, slice/assistant: locked. slice/litigation-holds: locks. ui/feed: locked. app/plane: alone, then held. Changed older ones: edge/words say; ui/action hold, way-there. `bearing` of ui/shell in `ci` alone.

## Suites due: 114, each once
The union of both units' reckonings (74 and 70, of which 30 are both's) with today's changes. To be reckoned anew once claude/br-rest-joint is in, since that branch has moved. The move of the words spares ui/signing and ui/wizards; ui/shell is due by the hold in any case. The store's contract was shortened only in comments of items whose users are due already: that adds none.
app/plane, dist/bundler, dist/installer, e2e/journeys, edge/words, found/rule-questions, intake/attestations, intake/capture, intake/captured-files, intake/fetch, intake/file-safety, intake/gathering, intake/inbox, intake/review, intake/sources, intake/withholding, kernel/authority, kernel/credentials, kernel/members, kernel/passages, kernel/provenance, kernel/record, kernel/store, slice/action, slice/action-dates, slice/action-keeping, slice/ai-catalog, slice/aspirations, slice/assistant, slice/bias, slice/breach-effects, slice/case-check-forms, slice/case-checks, slice/case-document, slice/case-drafts, slice/case-evidence, slice/case-facts, slice/case-judging, slice/case-preparation, slice/case-signing, slice/case-words, slice/citing, slice/contradiction, slice/contradiction-acts, slice/counsel-packets, slice/determinations, slice/docket, slice/docket-documents, slice/docket-inbox, slice/docket-signing, slice/escalation, slice/filing-templates, slice/filings, slice/find, slice/follow-readings, slice/guides, slice/import, slice/import-arrivals, slice/import-keeping, slice/import-lens, slice/inquiry, slice/litigation-holds, slice/looks, slice/network, slice/norm-answers, slice/operations, slice/plan-replies, slice/plans, slice/project-journal, slice/project-stances, slice/projects, slice/public-docket, slice/public-read, slice/publication, slice/question-keeping, slice/question-reading, slice/reevaluation, slice/renditions, slice/review-copies, slice/run-web, slice/standing, slice/standing-acts, slice/steps, slice/success-records, slice/sweeps, slice/understanding, slice/watches, substrate/analysis, substrate/analysis-proposals, substrate/calendar, substrate/norm-binding, substrate/obligations, substrate/organisations, substrate/people, substrate/time, tool/case-checker, ui/action, ui/ai, ui/case, ui/document, ui/entry, ui/feed, ui/find, ui/home, ui/intake, ui/matter, ui/projects, ui/published, ui/question, ui/settings, ui/shell, ui/signing, ui/subjects, ui/wizards
`ci` alone: dist/bundler, ui/shell.
