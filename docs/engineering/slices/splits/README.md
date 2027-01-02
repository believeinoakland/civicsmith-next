# How the packages over 100 KB are split

Drawn on paper, 24 December 2026, by harvest map §6 item 528. What has been built since stands in `ORDER.md`; what is said below of a package that has landed is as it was then. One reader has since read all the drawings together (below); nobody but the workers who drew them has read them against the contracts whole. Every exported item is assigned to exactly one piece, checked again by script for all 24 that are divided anew. **The order of building and what becomes of the held pull requests: [`ORDER.md`](ORDER.md).** By item 530 capture, acquisition and the docket are written anew from their contracts; `sources` is moved. Heads, bindings and new promises are estimates, and so are the sizes below, in KB of contract. Names are proposals. A figure in brackets was counted again by hand.

**To be written, or written anew** (`inbox` and `sources` alone are moved, from pull request 406)

| Package | Now | Pieces |
|---|---|---|
| [inquiry](inquiry.md) | 170 | `question-keeping` 76, `inquiry` 47, `question-reading` 79, `citing` 80, as built (710, 788) |
| [registers](registers.md), [again](register-list.md) | 115 | `register-list` 46 (47 bound), `registers` 87 (89 bound, two checkers), `register-imports` 77 (80 bound, two checkers), and `found/register-files` 21 (22 bound), measured on the contracts, with the rule on a register's files (713). Bob has agreed to the second cut (item 770) |
| [capture](capture.md) | 222 | `captured-files` 27, `capture` 88, `gathering` 81, `review` 64, `withholding` 61 (measured on the contracts, bound to code) |
| [acquisition](acquisition.md) | 177 | `text` 88 (90 bound), `interpretation` 78 (80 bound), `acquisition` 66 (68 bound), measured on the contracts |
| [sources](sources.md) | 119 | `inbox` 70, `sources` 90 and `source-parts` 22, as landed |
| [understanding](understanding.md) | 112 | `understanding` 82 (84 bound, two checkers), `reevaluation` 41 (42 bound), `aspirations` 39 (41 bound), measured on the contracts |
| [projects](projects.md) | 149 | `project-stances` 86 (88 bound, two checkers), `project-journal` 66 (68 bound), `projects` 82 (84 bound, two checkers), measured on the contracts |
| [action](action.md) | 132 | `action-keeping` 69 (72 bound), `action` 56 (59 bound), `litigation-holds` 45 (47 bound), `action-dates` 61 (64 bound), measured on the contracts |
| [case-preparation](case-preparation.md) | 116 | `case-evidence` 74 (75 bound), `case-checks` 89 (90 bound, two checkers), `case-preparation` 50 (51 bound), measured on the contracts, with what `case-signing` added |
| [case-check-forms](case-check-forms.md) | 100 | `case-check-forms` 54, `case-checks` 48, measured |
| [following](following.md) | 124 | `follow-readings` 82, `following` 63, `watches` 43, and `found/row-changes` 9, as built (622, 808) |
| [determinations](determinations.md) | 83 | `determinations` 87 (90 bound, two checkers), `success-records` 29 (31 bound), measured on the contracts, with the rule on figures (714) |
| [docket](docket.md) | divided | `docket` 88 (89 bound, two checkers), `docket-inbox` 41 (43 bound), `docket-signing` 88 (90 bound, two checkers), measured on the contracts. All written anew |

**Never built, and under 100 KB, so not divided for their size today:** `case-signing` 51 (53 bound), one package, measured on its contract (653). `filings`, `escalation`, `plans` and `assistant` are measured as their contracts are written, and cut then if they pass 90.

**On `main`, for upkeep**

| Package | Now | Pieces |
|---|---|---|
| [case-document](case-document.md) | 201 | `case-facts` 73, `case-document` 74, `case-judging` 61 |
| [ai-accounts](ai-accounts.md) | 168 | `ai-catalog` 66, `ai-accounts` 74, `ai-use` 54 |
| [record](record.md) | 150 | `record-declared` 62, `record` 86, `passages` 18 (written) |
| [record, again](record-forms.md) | 96.5 | `record` 65, `record-forms` 36, as built (748) |
| [operations](operations.md) | 130 | `standing-acts` 78 (81 bound), `operations` 72 (75 bound), `sweeps` 37 (39 bound), measured on the contracts |
| [fetch](fetch.md) | 129 | `addresses` 10, `fetch` 84, `member-sign-ins` 28, `attestations` 33 (measured on the contracts) |
| [import](import.md) | 127 | `import-keeping` 83, as built (811); `import` 58, `import-arrivals` 48 and `import-lens` 28, as built |
| [publication](publication.md) | 126, with 401 (114 without) | `public-docket` 87 (90 bound), `publication` 82 (85 bound), measured on the contracts |
| [contradiction](contradiction.md) | 118 | `contradiction` 91, `contradiction-acts` 61, as built (809) |
| [authority](authority.md) | 118 | `members` 80, `authority` 75 (measured on the contracts) |
| [content](content.md) | 113 | `content` 85 (88 bound), `renditions` 50 (52 bound), measured on the contracts |
| [case-drafts](case-drafts.md) | 113 | `case-drafts` 75, `review-copies` 74, as built (707) |
| [time](time.md) | 111 | `time` 66, `calendar` 54 |
| [time, again](event-forms.md) | 100.0 | `time` 91.0, `event-forms` 10.9, as built (1 January 2027) |
| [obligations](obligations.md) | 98.5 | `obligations` 78, `obligation-forms` 32, as built (780) |
| [money](money.md) | 94, and 103 with the rule on figures (714) | `money` 88 (two checkers), `money-sums` 45, as built with the rule (778, 787) |
| [norms](norms.md) | 101, with 396 | `norms` 87 (90 bound), `norm-binding` 34 (36 bound) |
| [norms, again](norm-forms.md) | 100.0 | `norms` 79.8, `norm-forms` 22.7, as parted (1 January 2027) |
| [analysis](analysis.md) | 105 | `datasets` 55 (56 bound), `analysis` 69 (71 bound), `patterns` 13 (14 bound), measured on the contracts |
| [organisations](organisations.md) | 100 | `organisations` 86 (90 bound), `people` 30, `interest-checks` 17 (measured on the contracts) |
| [organisations, again](organisation-forms.md) | 101, with 1083 | `organisations` 72, `organisation-forms` 34, as built (27 December 2026) |
| [datasets, again](dataset-forms.md) | 88.8, and some 102 with unit 3 of like cases | `datasets` 77.5, `dataset-forms` 13.7, as built (29 December 2026) |
| [file-safety](file-safety.md) | 99.5 | `file-safety` 87, `safe-views` 23, `file-tools` 27, as built ([`fs-file-tools.md`](../port/owed/fs-file-tools.md)); Bob approved it (item 762) |

**Read together** (24 December 2026)

- **`file-safety` was drawn last,** a day later, and put into the same kind of script over the packages then on `main`: 171, no circle, with the tests' uses too.
- **`norms` was drawn after this reading,** and put into the same script: 156 packages, no circle, no new name used twice. No second reader has read it.
- **No cycle.** By script over all 117 packages and the five held branches, the 23 divided anew replaced by their pieces: 155 packages, no circle in what they run on, none with the tests' uses added, none on a higher tier. Each user was taken to use from *every* piece of its own whatever the whole uses today, so the answer holds however the source is divided. New uses that only the drawings state were added by hand. One name still pointed upward inside a package (`FollowedId`, in `following.md`), and is moved.
- **`docket-inbox` was taken out later the same day,** and put into the same script: 156 packages with `norms` counted whole, no circle, with the tests' uses too, though every user of the docket was taken to use the new piece as well. The names it needs (`docket.md`) are used nowhere else in the contracts, the docket's branches or the drawings.
- **The sizes.** The bytes assigned are right to within 3 KB. The new promises are the weak part: a function that isn't an op takes about 870 bytes in the contracts as they are (255 counted in nine), and some drawings allowed 400 to 600. The brackets above are the result. No piece passes 100; nearest come `docket-signing`, `docket`, `organisations`, `sources`, `public-docket`, `text` and `contradiction` at 90 and `project-stances` and `content` at 88, as measured on their contracts. `sources`, `docket-signing` (89,859), `determinations` (89,970), and `capture` (89,926) and `text` (some 89,920) on their branches stand at the line where they would be cut again: nothing is added to them without a cut first. `contradiction` has passed it as built, by 808 bytes: it is cut again before anything is added, and where stands in [`w9-contradiction-contracts.md`](../port/owed/w9-contradiction-contracts.md) (the conflicts with an unseen record).
- **What was mended** stands at the head of each drawing. Most were users named by the undivided package, since the drawings were made side by side.
- **Names.** An op's name is held once in the whole program, a consumer's and an item kind's too. So where a drawing says that a piece "gets its own" op or writes one again, it gets its own name: the words of a member in `members`, the three of `understanding`, the three of `projects` (`wordsKept`), `markPressure` and `askFromAction` in `litigation-holds`, the expunging ops of `action`, `case-preparation`, `import` and `following`. Pairs that `OWED.md` lists meet here too: `readText` (`text`, `filings`), `releaseHold` (`file-safety`, `litigation-holds`), `readPlan` (`register-imports`, `plans`), `markPressure` (`docket`). The package, handle and start that bear today's name stay with the piece that keeps it.

**Open**

- **`slice/action`:** settled, since its written contract came to some 111,000 bound: four pieces, by the line of `slice/question-keeping`, with the action as it is held beneath the acts ([`w14-action-contracts.md`](../port/owed/w14-action-contracts.md)).
- **`follows` in the order of what is due** (`following.md`): settled as recommended (586), `follow-readings` gives the order and `following` filters it.
- **`analysis`, `publication` and `sources` share their users,** so these are brought into step by one chain of three jobs for all three, before any of their code moves: six of the nine worlds stand in all three lists (`ORDER.md`, wave 5).
- **The slot between `public-docket` and `publication`** is written out in full, and was read, in their contracts (549): 9.3 KB with its types.
- **`slice/filings`** is cut a second time, its templates standing in `slice/filing-templates`: 82,463 bytes and 30,901 ([`action-answers.md`](../contracts/action-answers.md), §8, 9a).
- **`substrate/analysis`** is cut a second time, what is proposed in it standing in `substrate/analysis-proposals`, above it: 96,630 bytes, some 6,000 of them what it promises to that package, and 17,465. With nothing more to add but there, its workbooks are what would go next.
- **What is near the limit, as measured on `main` at 811** (bytes of 100,000). The packages still without code have the undivided contracts until their papers take their place. With no cut drawn, and looked at before anything is added: `slice/find` 95,633; `slice/assistant` 95,479, whose papers divide it in four; `intake/interpretation` 95,024; `intake/capture` 94,794; `slice/public-docket` 94,413; `substrate/norms` 93,966; `slice/bias` 93,635; `substrate/analysis` 92,707; `kernel/store` 92,478; `slice/public-read` 91,646; `slice/contradiction` 90,808; `intake/sources` 90,370. Just under the 90,000 at which each would be cut again: `intake/text` 89,898; `slice/content` 89,666; `substrate/money` 88,452, so nothing is added there that can stand in `money-sums`; `intake/file-safety` 87,128. `slice/docket` had grown to 100,660 by 27 December 2026; with its comments shortened it is 97,458, and nothing more is added to it without a cut. What waves 11 and 13 need of `organisations` went in uncut (decided by the session, 25 December 2026).
- **What each divided feed of removals under a hold becomes:** `litigation-holds` is given more feeds by the root, one for each piece that expunges. *Recommended:* leave it; each is one line in `app/plane`.
- Most cuts move tables from one package to another. That is free while nothing is installed; no contract says how it is done where a team's data exists.
- The size of the source, and not of the contract, may still make a job too large; `ORDER.md` names the likeliest.
- **`substrate/obligations`** is cut (780), as [`obligations.md`](obligations.md) draws it and Bob agreed (item 770): 78,838 bytes at 811, and `substrate/obligation-forms` 32,324.
- **`slice/registers`** was at the line on paper, at 89,605 bytes, and the rule on a register's files (713) adds some 30,000. Its second cut is drawn, by which it has 88,604, and both papers are written (25 December 2026): [`register-list.md`](register-list.md). A second reader has read the papers, and nobody the drawing; Bob has agreed to it (item 770). Two of its three pieces are written, on branches, and the third is being written.
- **`kernel/record`** is split a second time (748), by [`record-forms.md`](record-forms.md), to which Bob had agreed (item 770): 65,216 bytes, and 35,793 in `kernel/record-forms`.
- **`substrate/organisations`** is cut again (27 December 2026), by [`organisation-forms.md`](organisation-forms.md): 71,599 bytes, and 34,504 in `substrate/organisation-forms`.
- **`substrate/money`** is cut (778), as [`money.md`](money.md) draws it and Bob agreed (item 770), with the rule on figures (714) built in both: 88,452 bytes since its tests' worlds were changed (787), and `substrate/money-sums` 46,388 at 811.
