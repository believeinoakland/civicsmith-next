# How the packages over 100 KB are split

Drawn on paper, 24 December 2026, by harvest map §6 item 528. What has been built since stands in `ORDER.md`. One reader has since read all the drawings together (below); nobody but the workers who drew them has read them against the contracts whole. Every exported item is assigned to exactly one piece, checked again by script for all 24 that are divided anew. **The order of building and what becomes of the held pull requests: [`ORDER.md`](ORDER.md).** By item 530 capture, acquisition and the docket are written anew from their contracts; `sources` is moved. Heads, bindings and new promises are estimates, and so are the sizes below, in KB of contract. Names are proposals. A figure in brackets was counted again by hand.

**To be written, or written anew** (`inbox` and `sources` alone are moved, from pull request 406)

| Package | Now | Pieces |
|---|---|---|
| [inquiry](inquiry.md) | 170 | `question-keeping` 68 (69 bound), `inquiry` 43 (45 bound), `question-reading` 73 (75 bound), `citing` 75 (78 bound, two checkers), measured on the contracts |
| [registers](registers.md) | 115 | `registers` 87 (90 bound, two checkers), `register-imports` 72 (75 bound), and `found/register-files` 21 (22 bound), measured on the contracts |
| [capture](capture.md) | 222 | `captured-files` 27, `capture` 88, `gathering` 81, `review` 64, `withholding` 61 (measured on the contracts, bound to code) |
| [acquisition](acquisition.md) | 177 | `text` 88 (90 bound), `interpretation` 78 (80 bound), `acquisition` 66 (68 bound), measured on the contracts |
| [sources](sources.md) | 119 | `inbox` 67 (69 bound), `sources` 87 (90 bound), `source-parts` 22 (23 bound), measured on the contracts |
| [understanding](understanding.md) | 112 | `understanding` 74, `reevaluation` 34, `aspirations` 39 |
| [projects](projects.md) | 149 | `project-stances` 70, `project-journal` 49, `projects` 72 |
| [action](action.md) | 132 | `action` 84 (94), `litigation-holds` 34, `action-dates` 53 |
| [case-preparation](case-preparation.md) | 116 | `case-evidence` 54, `case-checks` 65, `case-preparation` 44 |
| [following](following.md) | 124 | `follow-readings` 80 (81 bound, two checkers), `following` 62 (64 bound), `watches` 41 (43 bound), and `found/row-changes` 7, measured on the contracts |
| [docket](docket.md) | divided | `docket` 82, `docket-inbox` 26, `docket-signing` 75. All written anew |

**On `main`, for upkeep**

| Package | Now | Pieces |
|---|---|---|
| [case-document](case-document.md) | 201 | `case-facts` 73, `case-document` 74, `case-judging` 61 |
| [ai-accounts](ai-accounts.md) | 168 | `ai-catalog` 66, `ai-accounts` 74, `ai-use` 54 |
| [record](record.md) | 150 | `record-declared` 62, `record` 86, `passages` 18 (written) |
| [operations](operations.md) | 130 | `standing-acts` 78 (81 bound), `operations` 72 (75 bound), `sweeps` 37 (39 bound), measured on the contracts |
| [fetch](fetch.md) | 129 | `addresses` 10, `fetch` 84, `member-sign-ins` 28, `attestations` 33 (measured on the contracts) |
| [import](import.md) | 127 | `import-keeping` 78 (81 bound, two checkers), `import` 54 (56 bound), `import-arrivals` 47 (49 bound), `import-lens` 26 (27 bound), measured on the contracts |
| [publication](publication.md) | 126, with 401 (114 without) | `public-docket` 87 (90 bound), `publication` 82 (85 bound), measured on the contracts |
| [contradiction](contradiction.md) | 118 | `contradiction` 87 (90 bound, two checkers), `contradiction-acts` 56 (58 bound), measured on the contracts |
| [authority](authority.md) | 118 | `members` 80, `authority` 75 (measured on the contracts) |
| [content](content.md) | 113 | `content` 85 (88 bound), `renditions` 50 (52 bound), measured on the contracts |
| [case-drafts](case-drafts.md) | 113 | `case-drafts` 73 (75 bound), `review-copies` 72 (74 bound), measured on the contracts |
| [time](time.md) | 111 | `time` 66, `calendar` 54 |
| [norms](norms.md) | 101, with 396 | `norms` 87 (90 bound), `norm-binding` 34 (36 bound) |
| [analysis](analysis.md) | 105 | `datasets` 55 (56 bound), `analysis` 69 (71 bound), `patterns` 13 (14 bound), measured on the contracts |
| [organisations](organisations.md) | 100 | `organisations` 86 (90 bound), `people` 30, `interest-checks` 17 (measured on the contracts) |
| [file-safety](file-safety.md) | 99.5 | `file-safety` 80, `safe-views` 19, `file-tools` 22 (all bound, on drafts of the contracts); Bob is to see it first |

**Read together** (24 December 2026)

- **`file-safety` was drawn last,** a day later, and put into the same kind of script over the packages then on `main`: 171, no circle, with the tests' uses too.
- **`norms` was drawn after this reading,** and put into the same script: 156 packages, no circle, no new name used twice. No second reader has read it.
- **No cycle.** By script over all 117 packages and the five held branches, the 23 divided anew replaced by their pieces: 155 packages, no circle in what they run on, none with the tests' uses added, none on a higher tier. Each user was taken to use from *every* piece of its own whatever the whole uses today, so the answer holds however the source is divided. New uses that only the drawings state were added by hand. One name still pointed upward inside a package (`FollowedId`, in `following.md`), and is moved.
- **`docket-inbox` was taken out later the same day,** and put into the same script: 156 packages with `norms` counted whole, no circle, with the tests' uses too, though every user of the docket was taken to use the new piece as well. The names it needs (`docket.md`) are used nowhere else in the contracts, the docket's branches or the drawings.
- **The sizes.** The bytes assigned are right to within 3 KB. The new promises are the weak part: a function that isn't an op takes about 870 bytes in the contracts as they are (255 counted in nine), and some drawings allowed 400 to 600. The brackets above are the result. No piece passes 100; `action` comes nearest, with `organisations`, `sources`, `public-docket`, `text`, `registers` and `contradiction` at 90 and `capture` and `content` at 88, as measured on their contracts. `sources`, `registers` (89,605 bytes bound) and `contradiction` (89,790) stand at the line where they would be cut again: nothing is added to them without a cut first. Where: [`w9-registers-contracts.md`](../port/owed/w9-registers-contracts.md) for the second, [`w9-contradiction-contracts.md`](../port/owed/w9-contradiction-contracts.md) for the third (the conflicts with an unseen record).
- **What was mended** stands at the head of each drawing. Most were users named by the undivided package, since the drawings were made side by side.
- **Names.** An op's name is held once in the whole program, a consumer's and an item kind's too. So where a drawing says that a piece "gets its own" op or writes one again, it gets its own name: the words of a member in `members`, the three of `understanding`, the three of `projects` (`wordsKept`), `markPressure` and `askFromAction` in `litigation-holds`, the expunging ops of `action`, `case-preparation`, `import` and `following`. Pairs that `OWED.md` lists meet here too: `readText` (`text`, `filings`), `releaseHold` (`file-safety`, `litigation-holds`), `readPlan` (`register-imports`, `plans`), `markPressure` (`docket`). The package, handle and start that bear today's name stay with the piece that keeps it.

**Open**

- **`slice/action`:** cut into four at once, or only if its written contract passes 90 KB? *Recommended:* the second; it costs one contract job if it fails.
- **`follows` in the order of what is due** (`following.md`): settled as recommended (586), `follow-readings` gives the order and `following` filters it.
- **`analysis`, `publication` and `sources` share their users,** so these are brought into step by one chain of three jobs for all three, before any of their code moves: six of the nine worlds stand in all three lists (`ORDER.md`, wave 5).
- **The slot between `public-docket` and `publication`** is written out in full, and was read, in their contracts (549): 9.3 KB with its types.
- **`intake/file-safety`** stands at 99,472 of 100,000 bytes since 599. Its split is drawn (25 December 2026): [`file-safety.md`](file-safety.md). No second reader has read it, and nothing is built from it until Bob has seen it. Till then nothing is added to it but what the landing of capture's family brings (142 bytes). **`slice/assistant`** (95,479) is close too and is asked for more: measure it before anything is added. **`kernel/record`** has 92,094.
- **What each divided feed of removals under a hold becomes:** `litigation-holds` is given more feeds by the root, one for each piece that expunges. *Recommended:* leave it; each is one line in `app/plane`.
- Most cuts move tables from one package to another. That is free while nothing is installed; no contract says how it is done where a team's data exists.
- The size of the source, and not of the contract, may still make a job too large; `ORDER.md` names the likeliest.
