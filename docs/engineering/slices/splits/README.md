# How the packages over 100 KB are split

Drawn on paper, 24 December 2026, by harvest map §6 item 528. What has been built since stands in `ORDER.md`; what is said below of a package that has landed is as it was then. One reader has since read all the drawings together (below); nobody but the workers who drew them has read them against the contracts whole. Every exported item is assigned to exactly one piece, checked again by script for all 24 that are divided anew. **The order of building and what becomes of the held pull requests: [`ORDER.md`](ORDER.md).** By item 530 capture, acquisition and the docket are written anew from their contracts; `sources` is moved. Heads, bindings and new promises are estimates, and so are the sizes below, in KB of contract. Names are proposals. A figure in brackets was counted again by hand.

**To be written, or written anew** (`inbox` and `sources` alone are moved, from pull request 406)

| Package | Now | Pieces |
|---|---|---|
| [inquiry](inquiry.md) | 170 | `question-keeping` 68 (69 bound), `inquiry` 43 (45 bound), `question-reading` 73 (75 bound), `citing` 75 (78 bound, two checkers), measured on the contracts |
| [registers](registers.md), [again](register-list.md) | 115 | `register-list` 46 (47 bound), `registers` 87 (89 bound, two checkers), `register-imports` 77 (80 bound, two checkers), and `found/register-files` 21 (22 bound), measured on the contracts, with the rule on a register's files (713). Bob is to see the second cut first (`qmtnbmfd3`) |
| [capture](capture.md) | 222 | `captured-files` 27, `capture` 88, `gathering` 81, `review` 64, `withholding` 61 (measured on the contracts, bound to code) |
| [acquisition](acquisition.md) | 177 | `text` 88 (90 bound), `interpretation` 78 (80 bound), `acquisition` 66 (68 bound), measured on the contracts |
| [sources](sources.md) | 119 | `inbox` 70, `sources` 90 and `source-parts` 22, as landed |
| [understanding](understanding.md) | 112 | `understanding` 82 (84 bound, two checkers), `reevaluation` 41 (42 bound), `aspirations` 39 (41 bound), measured on the contracts |
| [projects](projects.md) | 149 | `project-stances` 86 (88 bound, two checkers), `project-journal` 66 (68 bound), `projects` 82 (84 bound, two checkers), measured on the contracts |
| [action](action.md) | 132 | `action-keeping` 69 (72 bound), `action` 56 (59 bound), `litigation-holds` 45 (47 bound), `action-dates` 61 (64 bound), measured on the contracts |
| [case-preparation](case-preparation.md) | 116 | `case-evidence` 74 (75 bound), `case-checks` 89 (90 bound, two checkers), `case-preparation` 50 (51 bound), measured on the contracts, with what `case-signing` added |
| [following](following.md) | 124 | `follow-readings` 80 (81 bound, two checkers), `following` 62 (64 bound), `watches` 41 (43 bound), and `found/row-changes` 7, measured on the contracts |
| [determinations](determinations.md) | 83 | `determinations` 87 (90 bound, two checkers), `success-records` 29 (30 bound), measured on the contracts |
| [docket](docket.md) | divided | `docket` 88 (89 bound, two checkers), `docket-inbox` 41 (43 bound), `docket-signing` 88 (90 bound, two checkers), measured on the contracts. All written anew |

**Never built, and under 100 KB, so not divided for their size today:** `case-signing` 51 (53 bound), one package, measured on its contract (653). `filings`, `escalation`, `plans` and `assistant` are measured as their contracts are written, and cut then if they pass 90.

**On `main`, for upkeep**

| Package | Now | Pieces |
|---|---|---|
| [case-document](case-document.md) | 201 | `case-facts` 73, `case-document` 74, `case-judging` 61 |
| [ai-accounts](ai-accounts.md) | 168 | `ai-catalog` 66, `ai-accounts` 74, `ai-use` 54 |
| [record](record.md) | 150 | `record-declared` 62, `record` 86, `passages` 18 (written) |
| [record, again](record-forms.md) | 96.5 | `record` 65, `record-forms` 36 (both bound, on drafts of the contracts); Bob is to see it first (`qdpvwq3f9`) |
| [operations](operations.md) | 130 | `standing-acts` 78 (81 bound), `operations` 72 (75 bound), `sweeps` 37 (39 bound), measured on the contracts |
| [fetch](fetch.md) | 129 | `addresses` 10, `fetch` 84, `member-sign-ins` 28, `attestations` 33 (measured on the contracts) |
| [import](import.md) | 127 | `import-keeping` 78 (81 bound, two checkers), `import` 54 (56 bound), `import-arrivals` 47 (49 bound), `import-lens` 26 (27 bound), measured on the contracts |
| [publication](publication.md) | 126, with 401 (114 without) | `public-docket` 87 (90 bound), `publication` 82 (85 bound), measured on the contracts |
| [contradiction](contradiction.md) | 118 | `contradiction` 87 (90 bound, two checkers), `contradiction-acts` 58 (61 bound), measured on the contracts |
| [authority](authority.md) | 118 | `members` 80, `authority` 75 (measured on the contracts) |
| [content](content.md) | 113 | `content` 85 (88 bound), `renditions` 50 (52 bound), measured on the contracts |
| [case-drafts](case-drafts.md) | 113 | `case-drafts` 73 (75 bound), `review-copies` 72 (74 bound), measured on the contracts |
| [time](time.md) | 111 | `time` 66, `calendar` 54 |
| [obligations](obligations.md) | 98.5 | `obligations` 77, `obligation-forms` 29 (both bound, on drafts of the contracts); Bob is to see it first (`qfs76g4mf`) |
| [money](money.md) | 94, and 103 with the rule on figures (714) | `money` 73, `money-sums` 29 (both bound, on drafts of the contracts); 79 and 33 with the rule. Bob is to see it first (`qcy604rqg`) |
| [norms](norms.md) | 101, with 396 | `norms` 87 (90 bound), `norm-binding` 34 (36 bound) |
| [analysis](analysis.md) | 105 | `datasets` 55 (56 bound), `analysis` 69 (71 bound), `patterns` 13 (14 bound), measured on the contracts |
| [organisations](organisations.md) | 100 | `organisations` 86 (90 bound), `people` 30, `interest-checks` 17 (measured on the contracts) |
| [file-safety](file-safety.md) | 99.5 | `file-safety` 84 (86 bound), `safe-views` 22 (23), `file-tools` 26 (26); Bob approved it (item 762) and the contracts are written, [`fs-contracts.md`](../port/owed/fs-contracts.md) |

**Read together** (24 December 2026)

- **`file-safety` was drawn last,** a day later, and put into the same kind of script over the packages then on `main`: 171, no circle, with the tests' uses too.
- **`norms` was drawn after this reading,** and put into the same script: 156 packages, no circle, no new name used twice. No second reader has read it.
- **No cycle.** By script over all 117 packages and the five held branches, the 23 divided anew replaced by their pieces: 155 packages, no circle in what they run on, none with the tests' uses added, none on a higher tier. Each user was taken to use from *every* piece of its own whatever the whole uses today, so the answer holds however the source is divided. New uses that only the drawings state were added by hand. One name still pointed upward inside a package (`FollowedId`, in `following.md`), and is moved.
- **`docket-inbox` was taken out later the same day,** and put into the same script: 156 packages with `norms` counted whole, no circle, with the tests' uses too, though every user of the docket was taken to use the new piece as well. The names it needs (`docket.md`) are used nowhere else in the contracts, the docket's branches or the drawings.
- **The sizes.** The bytes assigned are right to within 3 KB. The new promises are the weak part: a function that isn't an op takes about 870 bytes in the contracts as they are (255 counted in nine), and some drawings allowed 400 to 600. The brackets above are the result. No piece passes 100; nearest come `docket-signing`, `case-checks`, `docket`, `organisations`, `sources`, `public-docket`, `text` and `contradiction` at 90 and `project-stances` and `content` at 88, as measured on their contracts. `sources`, `contradiction` (89,525, at most 89,958), `docket` (89,427), `docket-signing` (89,859), `case-checks` (some 89,840), `determinations` (89,970), and `capture` (89,926) and `text` (some 89,920) on their branches stand at the line where they would be cut again: nothing is added to them without a cut first. Where, for the second: [`w9-contradiction-contracts.md`](../port/owed/w9-contradiction-contracts.md) (the conflicts with an unseen record).
- **What was mended** stands at the head of each drawing. Most were users named by the undivided package, since the drawings were made side by side.
- **Names.** An op's name is held once in the whole program, a consumer's and an item kind's too. So where a drawing says that a piece "gets its own" op or writes one again, it gets its own name: the words of a member in `members`, the three of `understanding`, the three of `projects` (`wordsKept`), `markPressure` and `askFromAction` in `litigation-holds`, the expunging ops of `action`, `case-preparation`, `import` and `following`. Pairs that `OWED.md` lists meet here too: `readText` (`text`, `filings`), `releaseHold` (`file-safety`, `litigation-holds`), `readPlan` (`register-imports`, `plans`), `markPressure` (`docket`). The package, handle and start that bear today's name stay with the piece that keeps it.

**Open**

- **`slice/action`:** settled, since its written contract came to some 111,000 bound: four pieces, by the line of `slice/question-keeping`, with the action as it is held beneath the acts ([`w14-action-contracts.md`](../port/owed/w14-action-contracts.md)).
- **`follows` in the order of what is due** (`following.md`): settled as recommended (586), `follow-readings` gives the order and `following` filters it.
- **`analysis`, `publication` and `sources` share their users,** so these are brought into step by one chain of three jobs for all three, before any of their code moves: six of the nine worlds stand in all three lists (`ORDER.md`, wave 5).
- **The slot between `public-docket` and `publication`** is written out in full, and was read, in their contracts (549): 9.3 KB with its types.
- **What is near the limit, as measured on `main` at 721** (bytes of 100,000). `intake/file-safety` 99,640: its split is approved, [`file-safety.md`](file-safety.md), and its contracts are written: some 91,000 bound once `intake/safe-views` has landed, and 86,500 after `intake/file-tools`. `substrate/obligations` 98,462, `kernel/record` 96,476 and `substrate/money` 93,640: drawn too (below). Nothing is added to these four before their cuts. With no cut drawn, and looked at before anything is added: `slice/assistant` 95,479, whose papers divide it in four; `slice/public-docket` 94,413; `slice/find` 94,159; `slice/bias` 93,635; `substrate/organisations` 92,285; `intake/capture` 91,896; `slice/public-read` 91,646; `kernel/store` 91,515; `substrate/norms` 90,912. What waves 11 and 13 need of `organisations` goes in uncut (decided by the session, 25 December 2026).
- **What each divided feed of removals under a hold becomes:** `litigation-holds` is given more feeds by the root, one for each piece that expunges. *Recommended:* leave it; each is one line in `app/plane`.
- Most cuts move tables from one package to another. That is free while nothing is installed; no contract says how it is done where a team's data exists.
- The size of the source, and not of the contract, may still make a job too large; `ORDER.md` names the likeliest.
- **`substrate/obligations`** stands at 98,462 of 100,000 bytes, and not at what is said above. Its split is drawn (25 December 2026): [`obligations.md`](obligations.md). No second reader has read it, and nothing is built from it until Bob has answered (`qfs76g4mf`). Till then nothing is added to it.
- **`slice/registers`** was at the line on paper, at 89,605 bytes, and the rule on a register's files (713) adds some 30,000. Its second cut is drawn, by which it has 88,604, and both papers are written (25 December 2026): [`register-list.md`](register-list.md). A second reader has read the papers, and nobody the drawing; no code is written from it until Bob has answered (`qmtnbmfd3`).
- **`kernel/record`** stands at 96,476 of 100,000 bytes, and the one mend still owed to it (`n0bhe129h`) doesn't fit. Its second split is drawn (25 December 2026): [`record-forms.md`](record-forms.md). No second reader has read it, and nothing is built from it until Bob has answered (`qdpvwq3f9`). Till then nothing is added to it.
- **`substrate/money`** stands at 93,640 of 100,000 bytes, and the rule on figures (714) adds some 9,700. Its split is drawn (25 December 2026): [`money.md`](money.md). No second reader has read it, and nothing is built from it until Bob has answered (`qcy604rqg`). Till then nothing is added to it.
