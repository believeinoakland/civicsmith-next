# The landing of claude/br-case (1 January 2027). NO test was run
Read against claude/br-rest-joint at c39077f710; that branch moved on since (dc2ccbc200). Types of every package touched, biome, parse.mjs, `package-keys --check --since origin/main` and `canon merged --dry-run` (no contract notice by this branch) are clean.

## Before the runs, in this order
1. claude/br-rest-joint lands first. Then origin/main is merged in here (git finds no conflict with either) and `pnpm install --frozen-lockfile`.
2. **The small move that spares three suites** (ui/shell, ui/signing, ui/wizards). br-rest-joint's rule is that a new sentence for somebody outside the team stands in `outside/entry-screens.ts`, which this branch doesn't have yet. Once it has: `python3 -I /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-case/move-words.py /home/user/br-case origin/main`, then biome on the two files, and the types of edge/words, ui/published and app/plane. It moves the 23 new sentences and leaves `outside/screens.ts` as main has it; tried on the joined tree, the three are due no more. Its types were not checked there.
3. `canon package-keys --check --since origin/main`; `canon merged --dry-run`.
4. The pull request from body.md; the 51 ids of ids-final.txt are closed by its number.

## By `pnpm -w once`, each in its package's folder, lowest first
89 files in 26 packages; `*` is an older file that changed, the others are new.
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

## Then `pnpm check`, once each
**74 suites are due, 71 after the move.**
- The 26 above.
- Own code or test world changed, no file of their own (9): slice/case-words, slice/docket-inbox, slice/reevaluation, slice/project-stances, slice/case-check-forms, slice/determinations, slice/case-signing, app/plane, edge/words.
- By the contracts beneath alone (39): slice/publication, slice/network, slice/question-keeping, slice/public-read, substrate/analysis-proposals, slice/import-keeping, slice/import, slice/import-arrivals, slice/import-lens, slice/project-journal, slice/projects, slice/run-web, slice/action-keeping, slice/action, slice/filing-templates, slice/litigation-holds, slice/action-dates, slice/escalation, slice/counsel-packets, slice/plans, slice/plan-replies, slice/assistant, ui/shell (ci alone), ui/signing, ui/action, ui/ai, ui/entry, ui/find, ui/home, ui/intake, ui/projects, ui/question, ui/settings, ui/subjects, ui/wizards, ui/interface, dist/bundler (ci alone), dist/installer, e2e/journeys.

`ci alone`: dist/bundler (and ui/shell without the move). `ci` runs all that is due, each once, in its four shares.

What makes them due: most by what a case's own types now hold (`QuestionRead.handed` and `brought`, `NotReadCode`, `CaseRule.open`, `Attestation`), the packages on actions and plans by `LaidShown.handed`, and network, question-keeping, dist/bundler and e2e/journeys by `EntryCapture.original`. That is changed behavior or its form.
**Due for something else, and not spared (4):** slice/assistant, slice/filing-templates, slice/project-journal, slice/run-web. tools/world-stances starts a docket with its judge of documents (`slice/docket-documents`), and its part of the lockfile is counted for whoever uses it. A file of its own would change that package all the same.

## The units' open points before landing, settled
- **No case of this format is published:** nothing in the repository holds one. Every mention of `civicsmith-case/1` is in the format itself, its specification, documents, and tests that make their case as they run; no fixture is a signed case. The handoff says that no team works with Civicsmith yet.
- The names in an archive (1300), the period of a calculation, the connection and the timeline: built; their notices are in ids-final.txt.
- 13 C, 6 c, 15: nothing is left.

## Nobody but the writer has read
The three commits of this reading: the sentence on who handed a paper over, with a day that the calendar doesn't have; d513bbc95d (a sentence of its own on the published page); and the pages of who must act.

## Open, small
- What a member wrote of who handed a paper over, and then took back, said anew or left standing on a paper that was left out, is kept and can be removed by its act, but Matter's list for removing offers only the words that stand. It is so of what was said of a sum too. One list of earlier words, as that of causes, would meet both.
- The handle of a member who has left is taken as a name of whoever gave the paper.
- A rule or a duty told otherwise only by a limited paper that the case itself carries still says "a record not shown" (br-hidden-record, left-4.md 1).
- A document cut from an archive that wasn't public goes without its archive unless somebody looks through the names; no page leads from the one to the other (left-4.md 3).
- `t/` beside this page holds three trial trees of mine (about 42,000 files), and `*.part` the parts of this page. Removing them was refused by the permission check, so they stand.

## After landing, for Arch
"(Not built yet ...)" goes out of `g7b99s`, `6mfsp9`, `vkn739`, `k8jkfx`, `ks0v6g` and `4wkpe7`; the hold on a first publishing for item 1300 goes out of the handoff; and the texts at the end of body.md.
