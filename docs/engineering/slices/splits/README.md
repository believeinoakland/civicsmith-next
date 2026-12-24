# How the packages over 100 KB are split

Drawn on paper, 24 December 2026, by harvest map §6 item 528. Nothing here is built, and nobody but the workers who drew it has read the drawings against the contracts. Every exported item was assigned to exactly one piece by script. Heads, bindings and new promises are estimates, and so are the sizes below, in KB of contract. Names are proposals.

**To be written, or written anew**

| Package | Now | Pieces |
|---|---|---|
| [inquiry](inquiry.md) | 170 | `inquiry` 73, `question-reading` 66, `citing` 66 |
| [registers](registers.md) | 115 | `registers` 74, `register-imports` 61 |
| [capture](capture.md) | 222 | `capture` 75, `gathering` 69, `review` 57, `withholding` 60 |
| [acquisition](acquisition.md) | 177 | `text` 74, `interpretation` 69, `acquisition` 64 |
| [sources](sources.md) | 119 | `inbox` 55, `sources` 76 |
| [understanding](understanding.md) | 112 | `understanding` 74, `reevaluation` 34, `aspirations` 39 |
| [projects](projects.md) | 149 | `project-stances` 70, `project-journal` 49, `projects` 72 |
| [action](action.md) | 132 | `action` 84, `litigation-holds` 34, `action-dates` 53 |
| [case-preparation](case-preparation.md) | 116 | `case-evidence` 54, `case-checks` 65, `case-preparation` 44 |
| [following](following.md) | 124 | `follow-readings` 64, `following` 62, `watches` 39 |
| [docket](docket.md) | divided | `docket` 95, `docket-signing` 75; the line stands |

**On `main`, for upkeep**

| Package | Now | Pieces |
|---|---|---|
| [case-document](case-document.md) | 201 | `case-facts` 73, `case-document` 74, `case-judging` 61 |
| [ai-accounts](ai-accounts.md) | 168 | `ai-catalog` 66, `ai-accounts` 74, `ai-use` 54 |
| [record](record.md) | 150 | `record-declared` 52, `record` 90, `passages` 19 |
| [operations](operations.md) | 130 | `standing-acts` 54, `operations` 69, `sweeps` 35 |
| [fetch](fetch.md) | 129 | `fetch` 89, `member-sign-ins` 27, `attestations` 31 |
| [import](import.md) | 127 | `import` 81, `import-arrivals` 48, `import-lens` 26 |
| [publication](publication.md) | 126 | `public-docket` 65, `publication` 76 |
| [contradiction](contradiction.md) | 118 | `contradiction` 78, `contradiction-acts` 54 |
| [authority](authority.md) | 118 | `members` 65, `authority` 65 |
| [content](content.md) | 113 | `content` 80, `renditions` 43 |
| [case-drafts](case-drafts.md) | 113 | `case-drafts` 65, `review-copies` 62 |
| [time](time.md) | 111 | `time` 66, `calendar` 54 |
| [analysis](analysis.md) | 105 | `datasets` 42, `analysis` 74 |
| [organisations](organisations.md) | 100 | a trim of two clauses to 99,975 bytes; at its next growth `interest-checks` |

**Open**

- Cycles were checked within each worker's group, and by some against all of today's packages, but not over all the drawings together.
- Most cuts move tables from one package to another. That is free while nothing is installed; no contract says how it is done where a team's data exists.
- The size of the source, and not of the contract, may still make a job too large: `gathering` replaces about 345 KB.
