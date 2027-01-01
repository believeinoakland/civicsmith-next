# Item 1399, step U, the letter's half (claude/br-1399-u; claude/br-1399-b 4f969790c2 merged in; origin/main not: docs only)
Commits nobody else has read: 2cf0faef5b (slice/filings), c3f5a79f2c (words), d3d1586a27 (ui/action), 430ef34380 (ui/document), 31d8c56030 (A-6).

## Read first: a change in slice/filings that the screens couldn't do without (2cf0faef5b, some 40 lines of src)
`basisMoved` of a letter goes by the VERSION's basis: once it is true it stays so, however often the letter is approved again. So "approve it once more" would never have brought the file back. And `basisMoved` of an approval was true for good once the act's event was withdrawn, so the To-do could never have ended either.
- `Approval.moved`: whether, while it stands and the letter isn't sent, something moved since THAT approval, by the reader's own sight. The To-do's own judge, now one function for both (`approvalMoved`, src/outgoing.ts).
- An approval keeps which determinations' acts were withdrawn already for its giver (`withdrawn` in its basis, `basisApproved`); those move it no more. Of another withdrawal, and to a reader who sees one the giver didn't, it is told as before.
Look at: the leak (an owner reads by the giver's `withdrawn`: it only ever takes a "moved" away); that nothing else parses `basis` by its names (`fileSeen` takes `rests:` alone).

## What the screens do
| | Where | |
|---|---|---|
| A-17 | ui/action `staying`, `stayed` (text-approve.ts) | Each sentence by itself, what is missing, a field; an earlier reason is shown and not asked again; the field is named by sentence and missing word. Reasons stand under the approval, never in the file. A line where some sentences cite nothing |
| B-8 | `approving`, `approvalShown`, `movedSaid` | While `moved`: no file, for whoever reads it (drawn: only for its giver), "look again", the form. Withdrawn event: said, with the acts beneath. Recording the sending stays |
| | `approving` | New: an approval that counts no more (words of its file gone) no longer hides the form from its giver |
| B-7 | `isQuotationGone`, `blankSaid`, `fillingBlanks`, `statesGiven` | Place and day told apart from open blanks; no field; a version that keeps the place is stopped here, before `blank_unknown` |
| B-7 | ui/document `lettersLosing` | By the name of the letter's action, sent / approved / draft; "one that you can't see may quote it too" always. New dependencies: slice/filings, slice/action-dates (`readAction`) |
| B-1, B-3 | text-sentences.ts | What was looked for; an opinion that reads as a fact, by the case's program, but for the reason `states`, whose words speak of "a person in the case"; the word that an uncited sentence gives, led in |
| A-15 | `editionMoved` (outgoing.ts) | In a letter and in a packet, on its page and in its file. An account leaves out a finding that the newest edition doesn't say, and says so with the way to the act |
| A-16 | `marksOf` | By `sentences` of a point, each with its cites |
| A-6 | ui/action, ui/projects, ui/question, ui/find | Lane `question_reading`, by the part `words` |

## Departs from the drawing
1. `movedFrom`'s words: "It was cited at edition {was}. Edition {now} was the newest that says the same, so edition {now} is cited." In the past, since a newer edition may have come after.
2. "This file holds something you can't see" wasn't true of a file whose statement fell: one sentence for both now, which tells nothing apart.
3. No sentence says that nobody is asked about what Civicsmith filled in.
4. ui/projects has only A-6 to do: no screen shows a member's own checked words (`keep_own_words` is asked by none), so the journal's words stand unread.

## Rows for `say.test.ts`
None: `edition-moved` ({was}, {now}) is a screen's sentence; that list is of items alone.

## Older cases turned by reading, not run
ui/action `send` (the moved case: `moved` on the approval), `rule-otherwise`, `cover-file`, `asked-again`, `open-point` (new fields); ui/document `document` (`misnamed`); ui/find `taken-back`, `find` (the lane `team` that never came). Searched: whole answers of approvals in slice/filings (none), counts of sentences on these pages (none turns).

## New cases, each act held against its op
| Case | Act | Line read; why it passes |
|---|---|---|
| filings `looked-again` | prepare_text | filing-facts may-prepare.ts:16-26: the action goes on, tier `file_freely`, its own letter; words without blanks or marks |
| | approve_text, three times | approving.ts `judge` and `staysSaid`: no mark, blank or day owed; no figure; bo sees every exhibit and disclosure; credit `team`. Also after the withdrawal: the determination is still held, no statement is placed |
| | the write of laws | as `texts.cases.ts:244-246` does |
| | withdraw_event | substrate/time withdrawn.ts:46-55: bo is a member and sees it, it stands by ann's word and no source's row, a reason is given (as `withdrawn-alike`) |
| ui/action `letter-owed` | approve_text, revise_text: arguments only | declare.ts `PARSE.approveText`, `PARSE.reviseText`; nothing is sent |
| ui/document `letters-losing`; `question-found` in ui/projects, ui/question, ui/find | none | the ask alone, against `PARSE.lettersQuoting` |

## Suites due (once, by the lander)
slice/filings, edge/words, app/plane, ui/action, ui/document, ui/projects, ui/question, ui/find; and what left-2.md names.
Types clean: filings, edge/words, the five screens, plans, project-journal, counsel-packets, app/plane, ui/home, ui/case. biome clean. Contract of filings 91,718 bytes. Lockfile by hand, `--frozen-lockfile` passes.
claude/br-1399-c has filings' contract.ts, approving.ts and sentences.ts open, uncommitted: small overlap in approving.ts (one line, `basisApproved`) and contract.ts.

## Left, weight 4
- ui/home's `expunge_document` only leads to the document's page; nothing to add.
- A letter's template (`keepingAsTemplate`) may still hold a quotation that went (left-2.md).

## Runs
Six, each once by `pnpm -w once`, all green the first time: filings looked-again, ui/action letter-owed (6 cases), ui/document letters-losing, ui/projects, ui/question, ui/find question-found. Avoidable: none. Kept output: run-u-*.txt.
