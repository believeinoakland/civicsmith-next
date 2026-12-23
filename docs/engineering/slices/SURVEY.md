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

The map named 15 packages for this tier; the surveys proposed 38. After Bob asked whether so many splits could be justified (22 December 2026), each was weighed again, and 36 stand.

**What a split costs:** one more contract to write, verify and keep (300 to 1,000 lines), slots to wire at the composition root, contract notices to pass on, and sometimes a level's wait. **What it buys** is counted only for one of these reasons:

1. **One scope each** (`x5344y`). A package's tables live in one scope, so a project's private thinking and the team's shared record cannot share a package.
2. **Free of the store.** What a stranger's checker runs must carry no database.
3. **A cycle** that would otherwise stand between two packages.
4. **Isolation** of the most dangerous tables a team holds, or of an act that cannot be undone.
5. **Size.** The largest package built so far is 7,659 lines, contract included.

**Size counts for more than the surveys thought.** They expected the new code to be smaller than the old. Measured on the substrate, it never was:

| Package | Old lines | New lines |
|---|---:|---:|
| `time` | 6,592 | 7,659 |
| `analysis` | 6,013 | 7,603 |
| `organisations` | 3,338 | 6,687 |
| `money` | 2,669 | 5,873 |
| `obligations` | 2,224 | 5,675 |
| `ties` | 3,081 | 3,775 |
| `entities` | 2,642 | 3,045 |

So a package drawing on more than about 5,000 old lines is already at the limit, and merging two middling ones passes it.

| Split | Reason | Verdict |
|---|---|---|
| `intake/attestation` from `intake/fetch` | none of the five: 603 old lines, same scope, both reach outside services at the same pace | **merged** into `intake/fetch` |
| `slice/published-copies` | none: about 1,000 old lines, the same scope as `slice/content`, which already makes renditions of a passage | **merged** into `slice/content` |
| `intake/fetch`, `capture`, `file-safety`, `sources` | 5 (19,900 old lines in all); 4 for sources, which holds who a source is | keep |
| `slice/looks` | 3: capture writes the log, find reads capture | keep |
| `slice/following` from `slice/operations` | 5: 7,853 old lines together | keep |
| `slice/basis`, `slice/case-document` | 2; kept apart because grading and the case's format change for different reasons, and each version is permanent | keep |
| `slice/projects` | 1 | keep |
| `slice/steps` | 5: inquiry is already about 11,800 old lines | keep |
| `slice/contradiction` from `slice/understanding` | 5: 9,700 old lines together | keep |
| the published record, `case-drafts`, `case-preparation`, `docket`, `export` | 1; 5 between drafts and preparation, both a project's | keep |
| `slice/case-signing` | 4: the one act that cannot be undone; 5 | keep |
| `slice/ai-accounts` from `slice/assistant` | 5: about 13,500 old lines together | keep |
| `tool/browser-capture` | added after the survey (harvest map §6 item 359); it runs in the member's own browser, so it may carry nothing of the store, and it holds both sides of what the tool and the team's page say to each other | keep |
| `slice/standing` | 4: it is given what looks with any member's sight while they are away, as only it and `slice/case-signing` are, and keeps what each member asks alone; 5 beside `find`, which is at the limit already (`contracts/standing.md`) | keep |
| `slice/web-search` | 5: added after the survey, for item 382. The assistant draws on more old lines than the limit without it, and `intake/fetch` is at its limit too; it also keeps an engine's name out of the assistant (`port/s-search-port.md`) | keep |
| `slice/guides` | a team with no AI needs guides too, so they cannot live in the assistant | keep; the weakest that stands |
| `determinations`, `action`, `filings`, `escalation`, `plans` | 5: 29,400 old lines; escalation with either neighbour passes the limit | keep |

`slice/action` (11,400 old lines) and `slice/inquiry` (11,800) are still above the limit. Each is looked at again when its contract is written, once its real surface is known, and not before.

| The map's package | Becomes |
|---|---|
| `intake/capture` | `intake/fetch` (with timestamps and archive saves), `intake/capture`, `intake/file-safety`, `intake/sources` |
| `intake/acquisition`, `slice/content` | unchanged, content with the covered and cleaned copies a case carries; the pure reading ladder goes down to a foundation, `found/reading` |
| `slice/find` | `slice/looks` (the log of looks), `slice/find`, `slice/standing` (standing questions, added by §6 item 372); the query grammar goes down to `found/query` |
| `slice/bias` | unchanged |
| `slice/operations` | `slice/operations` (monitoring, sweeps), `slice/following` |
| `slice/inquiry`, `slice/understanding` | `slice/basis` (pure: legs, versions, the grading method), `slice/inquiry`, `slice/steps`, `slice/contradiction`, `slice/understanding`, `slice/projects` |
| `slice/publication` | `slice/case-document` (pure), `slice/publication` (the published record), `slice/case-drafts`, `slice/case-preparation`, `slice/case-signing`, `slice/docket`, `slice/export` |
| none | `tool/browser-capture`, Civicsmith's own browser tool (§6 items 357 (a) and 359) |
| `slice/public-read`, `tool/case-checker`, `slice/import`, `slice/network` | unchanged (of network, only the weekly seal before the beta) |
| `slice/assistant` | `slice/ai-accounts`, `slice/guides`, `slice/assistant` |
| `slice/action` | `slice/determinations`, `slice/action`, `slice/filings`, `slice/escalation`, `slice/plans` |

## Levels

Computed from the dependencies the surveys declare. A package may start once those below it are merged; levels may overlap (item 281).

| Level | Packages |
|---|---|
| 0 | `intake/fetch`, `slice/looks`, `slice/bias`, `slice/basis`, `slice/export`, `slice/ai-accounts`, `slice/guides` |
| 1 | `slice/case-document`, `intake/capture`, `tool/browser-capture` |
| 2 | `tool/case-checker`, `slice/publication`, `intake/file-safety`, `intake/sources` |
| 3 | `slice/public-read`, `slice/network`, `intake/acquisition` |
| 4 | `slice/content`, `slice/operations` |
| 5 | `slice/find`, `slice/following`, `slice/inquiry` |
| 6 | `slice/standing`, `slice/steps`, `slice/contradiction`, `slice/case-drafts`, `slice/import` |
| 7 | `slice/understanding`, `slice/docket` |
| 8 | `slice/projects` |
| 9 | `slice/case-preparation`, `slice/assistant` |
| 10 | `slice/case-signing`, `slice/determinations` |
| 11 | `slice/action` |
| 12 | `slice/filings`, `slice/escalation` |
| 13 | `slice/plans` |

The published record, its checker and its public door rest on nothing of intake, so they can be built beside it. `tool/browser-capture` takes only types from `intake/fetch`, and no package waits for it: a browser store's review holds up nothing else. Every cycle the old code carried is cut by a slot the higher package fills, or by a feed it reads (item 270's pattern); each survey's §1.3 lists its own.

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

**No order of features is decided here.** The levels order packages by what they depend on. Which features go in, and when, is Bob's (harvest map §6 item 313); `contracts/RULES.md` says how the contracts keep to it.
