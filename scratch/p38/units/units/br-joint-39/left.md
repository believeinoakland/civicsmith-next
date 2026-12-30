# claude/br-joint-39: what is left
Head 9b8194ac25, pushed; origin/main a9aa739852 is in it (main moved after the first run and is left alone). In it whole: br-law-parts, br-hidden-duty, br-left-out, br-browser-tool, br-limits, br-own-words 4e2171b31e, br-case-words febe5bdbfc, br-contra-words b0ff990c68, br-words-gone 0a4afc4301, br-low-flaws 260566328d. **The list is run through, all 31 green (runs/runs.log).** Types whole (226 tasks), biome, package-keys, a frozen install and `canon merged --dry-run` (no notice raised) pass on the head or on what differs from it by text alone. No pull request opened.

## Read by nobody but the writer (the lander's)
- "What ended a portion is told also where its text is held no more": norms `endOn` refuses no portion that isn't held; one line in end-on.cases.ts.
- The merge of br-own-words: substrate/obligations src/force.ts `takeUndoing` (settled by hand) and `mayReadEnded` (a canceled vote is left out).
- The merge of br-contra-words: docs/…/owed/b16-why.md, both bullets.
- edge/words test/unmet-types.ts (`Address` of substrate/law), four owed pages, `pegwa2`'s title of now in six files.

Read by the lander: 1561e7b03d and 2c77fa76a3.

## The one list of runs, lowest first
In each package's folder first the files named, by `pnpm -w once test/<file>`; then the package's one `pnpm check`. Each once.

| # | Package | First by `once` |
|---|---|---|
| 1 | found/redaction | pdf-compact-names.test.ts |
| 2 | substrate/norms | end-on.test.ts, taken-back.test.ts |
| 3 | substrate/law | portions.test.ts, workers.test.ts |
| 4 | substrate/norm-binding | sections.test.ts, ends.test.ts, open.test.ts |
| 5 | substrate/obligation-forms | none |
| 6 | substrate/judgments | portions.test.ts |
| 7 | substrate/obligations | taken-back.test.ts, passed-over.test.ts, lines.test.ts, words.test.ts, rule-stands.test.ts, doubted.test.ts |
| 8 | substrate/analysis | limits.test.ts |
| 9 | slice/case-drafts | free-words.test.ts, case-drafts.test.ts |
| 10 | slice/review-copies | none |
| 11 | slice/following | none |
| 12 | slice/question-reading | duty-hidden.test.ts, conditions.test.ts |
| 13 | slice/contradiction | free-words.test.ts |
| 14 | slice/docket-inbox | free-words.test.ts, docket-inbox.test.ts |
| 15 | slice/contradiction-acts | free-words.test.ts |
| 16 | slice/reevaluation | duty-hidden.test.ts |
| 17 | slice/project-stances | none |
| 18 | slice/case-evidence | none |
| 19 | slice/norm-answers | taken-back.test.ts, provisions.test.ts |
| 20 | slice/case-checks | end-before.test.ts, duty-ended.test.ts, end-not-shown.test.ts |
| 21 | slice/determinations | none |
| 22 | slice/success-records | none |
| 23 | slice/action-dates | free-words.test.ts |
| 24 | slice/filings | free-words.test.ts |
| 25 | edge/words | bound.test.ts |
| 26 | app/plane | none |
| 27 | ui/action | no-explanation.test.ts |
| 28 | ui/case | held-against.test.ts, no-explanation.test.ts |
| 29 | ui/matter | none |
| 30 | ui/subjects | provisions.test.ts, taken-in.test.ts, moved.test.ts, subjects.test.ts |
| 31 | ui/wizards | none |

To `ci`, by CHECK_HOST: app/browser-tool (built.test.ts has never run), tool/browser-capture, tools/checks. To `ci` too: all whose own code didn't change.

## Notices
- Close with the pull request: ids-final.txt (34). Not: `nsb2171rz`, `nrjqw7mwz`, `nxy87nzpv`.
- Once `nh7pw2jv2` is closed, at once: `canon notice slice/case-evidence reachOf ../br-hidden-duty/notice-other-reasons.md --kind flaw`.
- Once `nv6zyxj29` is closed, at once: `canon notice found/redaction RedactDetail ../br-low-flaws/notice-type1.md --kind flaw`.

## Contracts near 100,000 bytes
slice/contradiction 99,970; substrate/norms 99,967; substrate/obligations 99,935; substrate/analysis 99,919. The next change to any needs room first.

## Doubtful
- substrate/obligations `takeUndoing`: where a later vote enacted a later version that tells only from its start, that vote's day is named too for days before the start. No case holds that line.
- norm-binding: a law's correction whose own vote was reversed leaves the law open too. By another project's paper such a doubt can't be left out (`nb0k0387x`, open).
- An amendment of the vote that enacted a repealing law leaves the repeal open (decision 2 of 1289).
- analysis `Stated.inForce`, success-records `versionRests` and case-checks' part of 1561e7b03d have no case of their own.
- Three `pegwa2` citations in the contract of substrate/norms keep the entry's older title, for want of room.
- The doubts of each unit stand in its own left.md.
