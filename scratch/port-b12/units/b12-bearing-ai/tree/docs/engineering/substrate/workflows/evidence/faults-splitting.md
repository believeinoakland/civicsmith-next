# Would smaller packages have fewer faults? Bob's idea, tested

24 December 2026. `origin/main` at `2a170e6b` and the five unmerged branches. Read-only; no test, probe or build was run.

**Verdict.** Partly right. Size matters, but it is the size of what one checker reads, not the package line. One checker comes back with about 10 to 30 findings whatever it is given, so large packages keep more. But small packages are not cleaner, and no size was shown to be safe under one check. Divide two of the ten slices (`understanding`, `projects`), take holds and pressure out of `action` as its own contract report foresaw, and leave seven whole. For every package, check section by section, with fresh checkers, until one finds no defect. That second part is what stops flawed code from merging; the division alone does not.

**"Known to be flawed", precisely.** The five slices whose faults are listed are *not* merged. In the five merged packages whose fix tables I sampled (inquiry, registers, following, capture, case-document), the findings were fixed before merging, two of them only in part. What stands on `main` is code that had one check, which the evidence below says is too few. Its remaining faults are likely, but nobody has listed them.

## 1. Size and faults

**Measured:** 80 first checks of whole packages by one checker, each against the bytes of `contract.ts` and `src` in the commit that brought its report to `main` (after the fixes). "Findings" are all numbered items; "defects" those the checker called so (the rest are gaps and standards). Counts were read by script from the reports' own numbering.

| Contract + source | Packages | Findings, mean | Defects, mean | Findings per 100 KB | Defects per 100 KB |
|---|---|---|---|---|---|
| under 75 KB | 16 | 11.5 | 3.3 | 21.8 | 6.3 |
| 75-125 | 14 | 15.4 | 6.4 | 14.4 | 6.0 |
| 125-200 | 10 | 17.2 | 7.7 | 11.3 | 5.1 |
| 200-300 | 14 | 21.1 | 10.9 | 8.5 | 4.4 |
| 300-400 | 17 | 18.7 | 9.8 | 5.5 | 2.9 |
| 400-600 | 6 | 22.5 | 13.5 | 4.4 | 2.6 |
| over 600 | 3 | 30.0 | 21.3 | 4.7 | 3.4 |

- **The number per KB falls as packages grow, steadily, with no edge.** Doubling the size raises findings by 23% (exponent 0.30 ± 0.04) and defects by 66% (0.73 ± 0.08). The clearest drop in defects per KB is at about **300 KB** of contract and source, which is a contract of some 80 to 100 KB. The 75,000-byte line is therefore about right, but it is not a cliff.
- **Within slices and intake alone (28), defects per KB do not fall from 200 to 650 KB** (2.4, 2.8, 2.6, 3.4). There, what falls is gaps. So part of the fall over all packages is kind, not size: small ones are kernel and foundations, built first and checked differently.
- **Canon keys** cited say less than bytes (rank correlation with findings 0.26, against 0.59). Bytes of the canon entries themselves were not measured; the number of keys stands in for them.

**The halves**

| Slice | Contract + source, KB | One checker found | Halves found | of them defects | Defects per 100 KB | Defects one checker would find, by the trend | Two checkers on packages half the size, by the trend |
|---|---|---|---|---|---|---|---|
| `understanding` | 466 | 9 (then fixed) | 36 | 21 | 4.5 | 12-14 | 14-17 |
| `determinations` | 353 | 12 (then fixed) | 34 | 15 | 4.2 | 10-11 | 11-13 |
| `projects` | 518 | none made | 55 | 29 | 5.6 | 13-15 | 16-18 |
| `case-preparation` | 555 | none made | 50 | 26 | 4.7 | 14-16 | 16-19 |
| `action` | 537 | none made | 53 | 30 | 5.6 | 14-16 | 16-19 |

- **One check found at most a quarter** of what is now known in the two packages checked twice: 9 of 45, 12 of 46. This is the strongest evidence here, and it is only two packages.
- **Smaller size alone explains little of it.** By the trend, two checks of two half-size packages find about 20% more defects than one check of the whole. The halves found nearly twice as many. The rest comes from something else that cannot be separated: a second pair of eyes, narrower instructions, writers who were compacted (`projects`, `case-preparation`, `action`), code never fully tested, or findings that are wrong.
- **No size was found under which one check finds what halves find.** No small package has ever been checked in halves or twice over unchanged code, so the question has no answer in the repository. Small packages gave *more* defects per KB, not fewer.

**How strong:** the fall per KB is firm (80 packages). That it means missed faults, not cleaner code, is supported by two packages. The size at which it begins is soft. None of the halves' 228 findings was reproduced by running code, while most single checks did run probes, so the halves are somewhat overstated.

**What the 121 defects are about** (by keywords, so approximate): who may see a thing, 53; expunging and holds, 12; two acts at once, 12; other logic, 44. These rules cross every part of a package. A division gives each new package the same rules to break. A checker per rule, over a whole package, would aim at 60% of them.

**Where they lie,** by the parts of section 2:

| Slice | Within one part | In code all parts share | Across two parts |
|---|---|---|---|
| `understanding` | 15 | 5 | 1 |
| `determinations` | 12 | 3 | 0 |
| `projects` | 18 | 9 | 2 |
| `case-preparation` | 16 | 4 | 6 |
| `action` | 16 | 10 | 4 |

(Findings naming one part and shared code are counted as shared.) So a check by parts loses little, except in `case-preparation`.

## 2. The ten slices

**What the rules say.** A package lives in exactly one scope (`x5344y`); its tables are private (`5q5z28`); it may use packages of its own tier without a cycle (`pg6v0z`, item 202); and "a package is split only when its own work shows that it is two things" (`pg6v0z`, item 456, the session's reading of Bob's words). `SURVEY.md` gives five reasons to split; the fifth is size, over 7,659 lines, contract included. On 22 December Bob asked whether so many splits could be justified, and 36 packages stood, 2 fewer than proposed.

**That size limit was set and then not applied to what was written:** `determinations` 7,314 lines, `understanding` 9,530, `projects` 10,518, `action` 11,046, `case-preparation` 11,263. The report on `action`'s contract named what comes out first past 7,700 lines: pressure and holds. Nobody came back to it. So Bob's idea is already the plan's own rule.

Coupling below is measured from the types that contract sections share and from what the branches' modules import of each other. New sizes are estimates: own modules, a share of the common code, and a copy of the small shared base.

### Divide

**`slice/understanding` into three.** The three import only 7 real names of each other, besides one shared error type. No cycle.
| Package | Owns | Needs | Source / contract, KB |
|---|---|---|---|
| `slice/understanding` | hypotheses, bearings, proposals, private notes, what was noticed and its decisions | nothing of the other two | about 195 / 65 |
| `slice/reevaluation` | what moved under a finding: closed causes, `reevaluationOf`, `recordReevaluation`, `causesOn` | whether a question is open, what was looked at | about 115 / 35 |
| `slice/aspirations` | aspirations, contacts, goals, pursuit | a noticed finding, by its key; which questions concern an entity (one helper) | about 100 / 40 |

Noticing and hypotheses stay together: each names the other's records. Seam: clean. 1 of 21 defects crosses it.

**`slice/projects` into three,** all in the project's scope.
| Package | Owns | Needs | Source / contract, KB |
|---|---|---|---|
| `slice/project-stances` | stances, conclusions, looking again, applied statements, the selection | nothing of the other two | about 145 / 60 |
| `slice/project-recall` | interview, claims, shared notes, own words | a question is drawn on; the selection | about 85 / 35 |
| `slice/projects` | life, stage, objective, progress, bar, milestones, reports, page | both | about 200 / 85 |

Seam: fairly clean. `stances` takes nothing of the rest; `recall` takes one helper from life, which can move. The cost is 131 KB of shared code (`readers`, `consumers`, `books`, `items`, `sight`), more than a third of the source, which must be taken apart. 2 of 29 defects cross. After it, "opened by a published case" is a rule held in three packages, not one, and it is already where many of its faults are.

**`slice/action`: take out `slice/litigation-holds`** (holds, notices, "no hold needed", pressure). About 55 to 75 KB of source, 20 of contract. The contract seam is clean: it needs an action, an entry and its sight; `action` asks "is this held" through a slot. One op, `recordReceived`, marks pressure as it records and would do so through a slot. It follows the plan's own rule and isolates what stops a purge. **It does not cure the size:** some 330 KB of source and a contract of 115 KB stay. The rest does not divide: starting, correspondence and dates call each other both ways (14 names one way, 11 the other), and one act writes all three.

### Keep whole, written and checked by sections

| Slice | Contract, KB | Why not |
|---|---|---|
| `case-preparation` | 124 | One act: compose, check, hold. Evidence and composing import each other (5 and 18 names); 6 of 26 defects already cross its parts. A division would turn them into faults of a contract |
| `determinations` | 86 | The one line there is (judging; then consequences, cures, successes) runs one way, but the second part uses 41 inside names of the first. They would all become contract. It is the smallest of the five and under the line limit |
| `filings` | 79 | Counsel packets (10 KB) could stand above it, but they share exhibits, blanks and templates. Estimated 300-330 KB in all. Two writers, by section |
| `plans` | 88 | One record: matters, options and scenarios name each other, and one page reads all |
| `assistant` | 95 | Everything hangs on the run. Its four neighbours are already out. The open web (9 KB) could go to `slice/web-search`; little gained. Three writers, as planned |
| `escalation` | 48 | Small; every section answers with the same record |
| `case-signing` | 40 | Small; one act that can't be undone |

### The alternative: one contract, several inside modules, each written and checked alone

| | Divide the package | Modules inside |
|---|---|---|
| What one checker reads | smaller | as small |
| Who may touch whose rows | held by the store | held by custom, unless the build refuses imports between modules |
| Canon, slots, dependants, words | change | none |
| Later changes | smaller unit for each builder and test run | the whole contract each time |
| Faults across parts | become promises between contracts, seen only by who reads both | seen by one more checker |
| When | hours before merging | now |

The halves are this alternative already, and they worked. For seven of the ten it is the better choice.

## 3. What a division costs

- **Canon:** two new package entries each for `understanding` and `projects`, one for `action`; three entries reworded, with `py1ncz` ("four packages") to change; the lists of keys each package implements divided. The canon's meaning does not change, and a session may decide it (items 208, 243).
- **Contract:** the comments and types move as they are; the head's rules (7 to 9 KB) and the binding (9 to 15 KB) are written again for each. Then a blind check of each new contract.
- **Code that moves as it is but for imports:** `understanding` 203 of 347 KB; `projects` 189 of 362. To be taken apart: 94 and 131. Copied: 50 and 42.
- **Tests:** cases are filed by subject and mostly move. Each new package needs its own test world (41 to 51 KB each today, building every package below).
- **Dependants:** few now, more with each wave. `understanding`: `projects`, `action`, `assistant`, `case-preparation`. `projects`: 8 packages, mostly for a handle and an "opened" slot. `action`: `filings`, `plans`, `escalation`, of which the holds are a small share. Two of the ten (`assistant`, `case-signing`) have no dependants.
- **`app/plane` and `edge/words`:** about 400 lines a slice, already written, to be divided by package.
- **Time (inferred):** a slice took 70 to 164 minutes from first line to merge. Dividing one of these is about that again: **2 to 3 hours each** for `understanding` and `projects`, 1 to 2 for the holds, one after another where they stand on each other. **About 5 to 8 hours in all**, much of it on the critical path, since everything else waits for `understanding` and then `projects`. Against it, a blind check takes 6 to 12 minutes.
- **Cache:** later gain only. A change to aspirations would no longer rerun the hypotheses' suite. Total source grows by perhaps a tenth to a fifth.
- **The findings** in hand keep their file and line only if they are mended *before* the code moves.

**Order:** mend the listed findings, check again by section until a fresh checker finds no defect, then divide by moving code, then check the seams alone.

## 4. The 32 merged packages with contracts over 75,000 bytes

Judged only from which contract sections use each other's types; code was not read. "Clean" means a one-way seam, not that dividing is worth it.

| Package | Contract, KB | Divides? | Seam |
|---|---|---|---|
| `slice/case-document` | 201 | clean | the format, and the publication checks (42 KB) that read it |
| `intake/capture` | 200 | partly | redaction, archives and links stand apart; the capture itself doesn't |
| `slice/inquiry` | 170 | no | questions, legs and versions name each other throughout |
| `slice/ai-accounts` | 168 | clean | the list of AIs (23 KB) under the accounts |
| `intake/acquisition` | 160 | partly | how faithful an engine is (11 KB) stands alone; reading doesn't divide |
| `kernel/record` | 148 | no | one write path |
| `slice/operations` | 130 | clean | watched addresses, and sweeps |
| `intake/fetch` | 127 | clean | timestamps and archive saves (21 KB) above fetching |
| `slice/import` | 127 | no | what is held touches every section |
| `slice/following` | 124 | partly | watches and marks, apart from follows and readings |
| `slice/contradiction` | 118 | no | one candidate, from pairing to decision |
| `slice/registers` | 115 | no | registers, imports and rows go both ways |
| `slice/content` | 113 | clean | how a document travels in a published case (24 KB), apart from pieces of content |
| `slice/publication` | 112 | partly | the public docket; a court's withholding ties it to editions |
| `slice/case-drafts` | 112 | partly | outside readers, grants and comments; drafts use the comments' types |
| `kernel/authority` | 110 | clean on paper | members, and projects; nearly every package uses it, so don't |
| `substrate/time` | 110 | clean | events, and progressions with due dates |
| `intake/sources` | 109 | no | the inbox and sources go both ways |
| `slice/docket` | 107 | clean | filings received, and entries placed in public |
| `substrate/analysis` | 104 | partly | frozen sets and patterns; calculations and workbooks are one |
| `substrate/organisations` | 99 | partly | declared ties and interest checks |
| `substrate/norms` | 99 | no | force, relations and binding are one |
| `intake/file-safety` | 97 | partly | safe views and copies, apart from scanning |
| `slice/bias` | 93 | no | everything rests on the set and its lens |
| `slice/find` | 93 | no | one search |
| `substrate/obligations` | 85 | no | an obligation and its occurrences |
| `slice/public-read` | 84 | no | one door and its pages |
| `kernel/store` | 84 | no | one transaction |
| `slice/steps` | 83 | no | one record |
| `slice/looks` | 82 | partly | leads, apart from the log and its frontier |
| `substrate/money` | 82 | clean | flows and detectors above the facts |
| `kernel/provenance` | 76 | no | one register |

Clean: 9 (8 worth weighing). Partly: 9. No: 14. Being merged and used, each costs more to divide than an unmerged one. What they need first is a second check by sections.

## Not known

- How many faults remain anywhere. No package has been checked until a checker found nothing.
- Whether small merged packages hide as many. Checking two or three of them again would answer it; that is a measurement, so it needs Bob's word (item 447).
- How many of the halves' findings are real. The two single checks of the same slices had one point rejected in all.

## All 80 checks

KB of contract and of source; distinct canon keys in the contract and `CLAUDE.md`; per 100 KB of contract and source.

| Package | Contract | Source | Keys | Findings | Defects | Findings/100 KB | Defects/100 KB |
|---|---|---|---|---|---|---|---|
| `kernel/dimension` | 14 | 16 | 14 | 10 | 3 | 31.8 | 9.5 |
| `kernel/work` | 14 | 17 | 8 | 10 | 0 | 31.6 | 0.0 |
| `kernel/instance` | 10 | 22 | 11 | 7 | 0 | 21.3 | 0.0 |
| `fleet/pdf-worker` | 9 | 34 | 13 | 15 | 8 | 34.6 | 18.5 |
| `found/id-spaces` | 17 | 28 | 18 | 11 | 0 | 23.7 | 0.0 |
| `substrate/traverse` | 13 | 36 | 14 | 11 | 2 | 21.7 | 4.0 |
| `fleet/archive-worker` | 11 | 43 | 8 | 12 | 7 | 22.2 | 12.9 |
| `substrate/law` | 14 | 40 | 15 | 14 | 3 | 25.7 | 5.5 |
| `kernel/scheduler` | 16 | 40 | 31 | 9 | 3 | 15.8 | 5.3 |
| `fleet/ocr-worker` | 15 | 42 | 13 | 14 | 5 | 24.1 | 8.6 |
| `substrate/standards` | 15 | 42 | 18 | 11 | 2 | 19.0 | 3.4 |
| `kernel/grammar` | 22 | 36 | 14 | 8 | 3 | 13.7 | 5.1 |
| `kernel/ops` | 32 | 26 | 43 | 9 | 0 | 15.4 | 0.0 |
| `found/text-chain` | 27 | 32 | 25 | 15 | 5 | 24.8 | 8.3 |
| `substrate/policies` | 22 | 51 | 20 | 13 | 5 | 17.7 | 6.8 |
| `found/passages` | 26 | 47 | 20 | 15 | 7 | 20.2 | 9.4 |
| `dist/ai-scorer` | 15 | 64 | 8 | 16 | 5 | 20.1 | 6.3 |
| `kernel/provenance` | 26 | 61 | 37 | 17 | 3 | 19.3 | 3.4 |
| `slice/network` | 21 | 72 | 31 | 15 | 6 | 16.0 | 6.4 |
| `fleet/ai-tester` | 15 | 86 | 13 | 21 | 12 | 20.7 | 11.8 |
| `slice/restore` | 22 | 82 | 14 | 12 | 7 | 11.4 | 6.7 |
| `dist/ai-list` | 19 | 87 | 8 | 20 | 13 | 18.8 | 12.2 |
| `kernel/credentials` | 26 | 80 | 31 | 10 | 4 | 9.4 | 3.7 |
| `substrate/judgments` | 33 | 78 | 29 | 7 | 2 | 6.3 | 1.8 |
| `fleet/keyholder` | 24 | 87 | 7 | 22 | 9 | 19.7 | 8.0 |
| `slice/basis` | 48 | 64 | 64 | 12 | 2 | 10.7 | 1.8 |
| `substrate/contracts` | 26 | 86 | 20 | 13 | 3 | 11.5 | 2.7 |
| `kernel/store` | 36 | 83 | 38 | 11 | 6 | 9.1 | 5.0 |
| `app/plane` | 16 | 105 | 8 | 18 | 8 | 14.8 | 6.6 |
| `found/calc` | 24 | 98 | 16 | 22 | 10 | 17.9 | 8.1 |
| `fleet/sheet-worker` | 16 | 114 | 12 | 18 | 7 | 13.7 | 5.3 |
| `found/html-capture` | 34 | 99 | 13 | 20 | 14 | 14.9 | 10.4 |
| `substrate/entities` | 27 | 110 | 31 | 11 | 3 | 8.0 | 2.2 |
| `found/court-citations` | 4 | 134 | 4 | 10 | 3 | 7.2 | 2.1 |
| `found/ai-gate` | 26 | 115 | 9 | 35 | 18 | 24.6 | 12.6 |
| `slice/standing` | 32 | 111 | 42 | 11 | 6 | 7.7 | 4.2 |
| `slice/guides` | 45 | 106 | 36 | 15 | 5 | 9.9 | 3.3 |
| `substrate/ties` | 38 | 135 | 39 | 13 | 5 | 7.5 | 2.9 |
| `tool/browser-capture` | 42 | 134 | 16 | 20 | 9 | 11.3 | 5.1 |
| `kernel/record` | 59 | 134 | 86 | 19 | 7 | 9.8 | 3.6 |
| `kernel/authority` | 61 | 140 | 101 | 22 | 9 | 10.9 | 4.5 |
| `slice/looks` | 67 | 138 | 69 | 16 | 7 | 7.8 | 3.4 |
| `fleet/agent` | 37 | 171 | 35 | 22 | 15 | 10.5 | 7.2 |
| `tool/case-checker` | 58 | 157 | 37 | 15 | 7 | 7.0 | 3.2 |
| `slice/export` | 47 | 168 | 20 | 12 | 3 | 5.5 | 1.4 |
| `found/readers-civic` | 50 | 178 | 21 | 23 | 14 | 10.0 | 6.1 |
| `slice/public-read` | 79 | 152 | 85 | 13 | 7 | 5.6 | 3.0 |
| `ui/shell` | 48 | 199 | 67 | 43 | 22 | 17.3 | 8.9 |
| `substrate/obligations` | 67 | 206 | 79 | 15 | 6 | 5.5 | 2.2 |
| `substrate/norms` | 79 | 202 | 95 | 18 | 9 | 6.4 | 3.2 |
| `fleet/file-scanner` | 46 | 236 | 22 | 31 | 18 | 10.9 | 6.4 |
| `substrate/money` | 66 | 218 | 87 | 24 | 14 | 8.4 | 4.9 |
| `found/formats-pdf` | 38 | 254 | 13 | 28 | 16 | 9.6 | 5.5 |
| `slice/publication` | 92 | 205 | 91 | 13 | 6 | 4.4 | 2.0 |
| `slice/bias` | 88 | 216 | 112 | 11 | 8 | 3.6 | 2.6 |
| `found/redaction` | 13 | 291 | 2 | 27 | 20 | 8.8 | 6.5 |
| `slice/case-document` | 94 | 211 | 111 | 27 | 13 | 8.8 | 4.2 |
| `substrate/organisations` | 81 | 229 | 83 | 28 | 8 | 9.0 | 2.6 |
| `slice/steps` | 83 | 232 | 72 | 17 | 9 | 5.4 | 2.9 |
| `fleet/browser` | 47 | 270 | 24 | 20 | 13 | 6.3 | 4.1 |
| `intake/sources` | 102 | 216 | 86 | 12 | 7 | 3.8 | 2.2 |
| `found/recognisers` | 58 | 263 | 23 | 15 | 7 | 4.7 | 2.2 |
| `slice/case-drafts` | 106 | 217 | 109 | 10 | 6 | 3.1 | 1.8 |
| `substrate/time` | 74 | 264 | 106 | 21 | 5 | 6.2 | 1.5 |
| `intake/fetch` | 97 | 254 | 104 | 21 | 16 | 6.0 | 4.5 |
| `slice/content` | 100 | 257 | 126 | 17 | 8 | 4.7 | 2.2 |
| `substrate/analysis` | 83 | 280 | 132 | 25 | 11 | 6.9 | 3.0 |
| `slice/docket` | 104 | 280 | 90 | 14 | 8 | 3.6 | 2.1 |
| `intake/file-safety` | 96 | 292 | 72 | 18 | 13 | 4.6 | 3.3 |
| `found/images` | 31 | 360 | 6 | 16 | 6 | 4.1 | 1.5 |
| `slice/ai-accounts` | 117 | 281 | 69 | 19 | 8 | 4.8 | 2.0 |
| `slice/contradiction` | 118 | 315 | 106 | 16 | 9 | 3.7 | 2.1 |
| `slice/find` | 92 | 352 | 102 | 25 | 13 | 5.6 | 2.9 |
| `slice/operations` | 123 | 353 | 126 | 19 | 11 | 4.0 | 2.3 |
| `slice/import` | 126 | 426 | 108 | 23 | 13 | 4.2 | 2.4 |
| `intake/acquisition` | 156 | 435 | 164 | 29 | 19 | 4.9 | 3.2 |
| `slice/following` | 117 | 481 | 89 | 23 | 16 | 3.8 | 2.7 |
| `slice/registers` | 114 | 511 | 70 | 26 | 20 | 4.2 | 3.2 |
| `slice/inquiry` | 170 | 461 | 189 | 32 | 24 | 5.1 | 3.8 |
| `intake/capture` | 171 | 473 | 197 | 32 | 20 | 5.0 | 3.1 |
