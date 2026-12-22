# Intake and the slices: a survey before their contracts are written

Written 22 December 2026, after the substrate was completed. This is the tier that members meet: how documents arrive, how they are read and found, how questions are worked, how a case is published, and what a team does with it. Seven read-only surveys hold the evidence for every claim:

| Survey | Subject |
|---|---|
| `survey/a-capture.md` | capture, file safety, sources, the file scanner |
| `survey/b-acquisition-content.md` | reading, content, the PDF, OCR and spreadsheet workers |
| `survey/c-find-bias-operations.md` | the log of looks, find, bias, monitoring and following |
| `survey/d-inquiry-understanding.md` | inquiry, steps, contradiction, understanding, projects |
| `survey/e-publication-import.md` | publication, public reading, the checker, import, the weekly seal |
| `survey/f-assistant.md` | the assistant, its accounts, its worker |
| `survey/g-action.md` | determinations, action, filings, escalation, plans |

What the packages below must change first is `BELOW.md`. What members will see is `SUMMARY.md`, for Bob (harvest map §6 item 309). The decisions are §6 item 311.

## Packages

The map named 14 packages for this tier; the surveys make them 38. Two reasons force most splits. A package lives in one scope (`x5344y`), and several of the 14 mix team-wide work with one project's own thinking. And `slice/publication` (about 25,000 old lines), `slice/action` (29,000) and `intake/capture` (20,000) are each three or more times the largest package built so far. The rest separate what only one reader needs (a stranger's checker must not carry the store) or cut a cycle.

| The map's package | Becomes |
|---|---|
| `intake/capture` | `intake/fetch`, `intake/attestation`, `intake/capture`, `intake/file-safety`, `intake/sources` |
| `intake/acquisition`, `slice/content` | unchanged; the pure reading ladder goes down to a foundation, `found/reading` |
| `slice/find` | `slice/looks` (the log of looks), `slice/find`; the query grammar goes down to `found/query` |
| `slice/bias` | unchanged |
| `slice/operations` | `slice/operations` (monitoring, sweeps), `slice/following` |
| `slice/inquiry`, `slice/understanding` | `slice/basis` (pure: legs, versions, the grading method), `slice/inquiry`, `slice/steps`, `slice/contradiction`, `slice/understanding`, `slice/projects` |
| `slice/publication` | `slice/case-document` (pure), `slice/publication` (the published record), `slice/published-copies`, `slice/case-drafts`, `slice/case-preparation`, `slice/case-signing`, `slice/docket`, `slice/export` |
| `slice/public-read`, `tool/case-checker`, `slice/import`, `slice/network` | unchanged (of network, only the weekly seal before the beta) |
| `slice/assistant` | `slice/ai-accounts`, `slice/guides`, `slice/assistant` |
| `slice/action` | `slice/determinations`, `slice/action`, `slice/filings`, `slice/escalation`, `slice/plans` |

## Levels

Computed from the dependencies the surveys declare. A package may start once those below it are merged; levels may overlap (item 281).

| Level | Packages |
|---|---|
| 0 | `intake/fetch`, `slice/looks`, `slice/bias`, `slice/basis`, `slice/export`, `slice/ai-accounts`, `slice/guides` |
| 1 | `intake/attestation`, `slice/case-document` |
| 2 | `intake/capture`, `tool/case-checker`, `slice/publication` |
| 3 | `intake/file-safety`, `intake/sources`, `slice/public-read`, `slice/network` |
| 4 | `intake/acquisition`, `slice/published-copies` |
| 5 | `slice/content`, `slice/operations` |
| 6 | `slice/find`, `slice/following`, `slice/inquiry` |
| 7 | `slice/steps`, `slice/contradiction`, `slice/case-drafts`, `slice/import` |
| 8 | `slice/understanding`, `slice/docket` |
| 9 | `slice/projects` |
| 10 | `slice/case-preparation`, `slice/assistant` |
| 11 | `slice/case-signing`, `slice/determinations` |
| 12 | `slice/action` |
| 13 | `slice/filings`, `slice/escalation` |
| 14 | `slice/plans` |

The published record, its checker and its public door rest on nothing of intake, so they can be built beside it. Every cycle the old code carried is cut by a slot the higher package fills, or by a feed it reads (item 270's pattern); each survey's §1.3 lists its own.

## Where the surveys disagreed, and what holds

| Point | Held |
|---|---|
| A capture of the same address with different bytes: a new document (`78jct7`, B) or a revision of one (`tm1shf`, A) | A new document. The address's documents are its versions (`02fp31`, `vxq35y`); the register's "revision" is the same document registered again. `kernel/record`'s "newer capture" is answered through a reader `intake/capture` fills, not by a later version of one bundle. |
| Does inquiry import publication (E), or does publication fill a slot of inquiry's (D)? | Inquiry imports it: the published record sits at level 2 and knows nothing above it. |
| Who holds a project's selection: inquiry (item 221, C) or projects (D) | `slice/projects`; item 221 foresaw the move. It fills find's focus slot. |
| Who fills the six hypothesis tests | `slice/understanding`, by the id's form alone (D T10). |
| Where the grading method lives (E C2, D) | `slice/basis`. The grade order it needs moves to `kernel/grammar`, so a stranger's checker carries no store. |
| Who defines a feed item (C, G) | A small kernel package, `kernel/notice`. |
| Whose are capture requests (F, map) | `intake/capture`. |
| Where a project's confidentiality is read (item 301, D) | `kernel/authority`; the replay of cascades into projects is `slice/projects`'. |
| One provider catalog or two (A T14, F Q3) | Two, sharing only the sealed keys. |

## What comes first

1. **The rest of the foundations** (item 312): the five fleet workers; the Word, PowerPoint, OpenDocument, web page and plain-text readers; `found/reading`; `found/query`.
2. **The changes below** (`BELOW.md`): the kernel, then the substrate, tested and merged with their notices closed.
3. **The canon:** package entries and links for the split, and the open entries the surveys answer.
4. **The contracts, level by level,** each round verified blind, before any code of its level. Level 0 and the published record's chain start first.

Nothing of the assistant reaches a member until an AI has passed the first test gate (`nyh9e4`), and neither the gate, the service that publishes the list of AIs, nor their packages exist in the map. They need entries and an owner before the assistant's level.
