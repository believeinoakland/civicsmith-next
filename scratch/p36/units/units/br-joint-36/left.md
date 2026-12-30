# Left of the joining: units 11, 12a and 10 part 4 (claude/br-joint-36)
Worktree /home/user/br-joint-36, pushed at 07ed0618df. In it: origin/main b83b603a7e (later ones are papers alone), claude/ui-action a78325f65d, claude/br-held-to-evidence whole (its six commits were lacking until now), br-12a, br-names, br-joint-35: `git log --no-merges HEAD..origin/<branch>` is empty for each but claude/ui-action, which has one commit more since (seen by the joined reader, not taken in). Whole typecheck, biome and key lists clean. **No test has run on this commit.** The joined result was read by a new blind reader (findings-joined.md): the code is clean, the specification was mended. Later commits of main are papers alone. No pull request opened: body.md, ids.txt.

## Read by nobody but their writer
- 07ed0618df, the joined reader's: words of the checker's specification, comments of two contracts, two sentences of edge/words. No code changed.
- The merge commit bdb803f4d4 was read since: sound.
- 446185944b, 0f4eb6108e, 5c4a59af95, d0a229fdef, 711b7fc797, e5797601ee were read since: findings-lander.md, sound. Of 53c6e2629a and before: findings.md.
- The merges 50e4c3442c, acdbbe6211, d992137cf5 (docs, edge/words screens.ts, ui/projects ops.ts by hand) were looked at there too; acdbbe6211 also has the new words of `screen.case.home-copy-followed` and `-followed-do`, and takes `screen.assistant.aside` out, which nothing used.

## Words that two branches add
`screen.document.copy-line-ends` stands in edge/words exactly as in pull request 1298 of Port B, key, words and place, and ui/case draws it for every covered copy of a PDF. Nothing else of 1298 is here. Whoever lands second keeps one.

## Settled by hand
- case-checks checks.ts, notices.ts, now.ts: `telling` (10-4) with the fault's own place (12a) and the words to check and open flags (11). A private party needs something cited (11), by name or title.
- case-document evidence.ts: a title counts among a case's names. contract.ts: `NamedPerson`, `LeftOutOfCase`; 97,417 bytes. tool/case-checker: the specification has both sides.
- New together: what Civicsmith says is left out has no word of a name kept inside; only that something was left out or set aside. The review copy has the same statement, so nothing there needs a cover. app/plane src/asked.ts: no new kind of work, complete.
- Every line either side added in the files both changed was looked for after the merge: none lost, none doubled.

## What passed, and what of it still counts
**No pass made on this branch counts any more.** slice/case-document (checks at 05:08 and 05:26) and slice/case-judging (05:33) passed on code that br-held-to-evidence has changed since. slice/publication had begun and was stopped: no result. What the joint passed counts only for packages that rest on none of what is changed here (slice/case-document and all above it run again).

## The ONE list of runs, lowest first, at landing
`node lander/run.mjs` of this folder runs it, one suite at a time, to runs/progress.txt, and stops at the first failure (`lander/wait.sh` waits for it). Take origin/main in first.
1. `pnpm -w once`, before any check, since a fault found in case-judging may lie in case-document: slice/case-document rules, evidence; slice/case-judging checks, sentences, rules, told-by-title; tool/case-checker calculations.
2. Then in this order, for each its files by `once` and then its one `pnpm check`:
   slice/case-document; slice/case-judging; slice/publication; slice/question-reading (reads); slice/case-drafts (inside, letting-out, writing, case-drafts); tool/case-checker; slice/docket; slice/review-copies (word-alone, copies); slice/case-evidence (reach-amounts, hidden-limit); slice/case-check-forms; slice/case-checks (telling, told-left-out, named-in-accounts, left-out, supported, chosen, moved, judging, told, after, beneath); slice/case-preparation (agreeing); slice/success-records (act-told, for-cases, moved, outcomes, whole); slice/litigation-holds; slice/action-dates; slice/escalation.
3. Once claude/ui-action is on main: slice/case-signing (signing); slice/filings, plans, plan-replies, counsel-packets, one check each (only their test world changed, by a line); edge/words; ui/case (looked-before, with a new case; person-told, against, case, ceremony, ops); ui/published (left-out, published).
slice/case-facts and kernel/credentials: comments alone, no run here. Left to `ci`: what worker.md names (CHECK_HOST).

## To know for the runs
- An older case that nobody had changed failed twice, since it held the behavior from before unit 11. For slice/case-judging, case-document and tool/case-checker these were looked for by reading; of the packages above, claims, titles and `ready` cases of slice/case-checks and case-preparation were looked through and hold.
- Made-up arguments of the new cases in case-checks, case-preparation and case-signing are typed now, without `as never`.

## `canon merged --dry-run` would raise three, each true
- ui/case, on slice/case-preparation and slice/case-signing: agreeing and objecting aren't drawn (owed/br-14a.md).
- ui/question, on slice/assistant `finds`, `Find`: owed/set-aside.md.

## Not mended
- natt9wj3h (slice/success-records, `CureShown`) stays open: a cure by which the office undid its act is carried into no case (`nothing_to_carry`), since the form of a case has no words for it. That is unit 6c (case-document, case-judging, case-checker, the published page), not small.
- What ../br-12a/left.md has under "Not drawn" and "Not mended", and ../br-10-4/left.md's readings for Bob, which stand in body.md.
- nrevdhwvp on kernel/credentials is Port B's, left open.
