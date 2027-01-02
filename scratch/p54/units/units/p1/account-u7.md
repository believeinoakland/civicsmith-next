# Account of U7, the joining and the screens (branch claude/br-p1-u7, from 71711912b3)
**No test was run.** Commits: merges 136751e805 (br-joint-1399 d96d41fe13) and 5aa4f63f62 (br-1409 6f075a8094); a2f38a2731 (ui/published, outside words); bd33805601 (ui/case, words). Typed after the last change: edge/words, ui/published, ui/case, tests too. Biome, Node's parse of the changed src and `package-keys --check --since origin/main` are clean. origin/main not merged in.

## 1. The joining
Both merges were clean. Files changed on both sides: only SUMMARY.md, `items.ts`, `screens.ts` and the contract of slice/filings; in each the whole change of 1399 is in the result (the two diffs compared line by line). br-1409 touched no file that the other side had touched. In slice/case-checks 1409 moves `namesCut` from composer.ts to own-words.ts; `wordsPut` is used there alone now. No list that must be complete lost a row. Typed: found/jurisdictions, slice/case-evidence, renditions, case-checks, filings, edge/words, ui/action.

## 2. What the public page says of a government, before and after
| State | Before | After | Why it is true |
|---|---|---|---|
| A passage that shows something of a rule, in a PDF | "Read in X, at page 1, counting the file's first page as 1, the area from ..., labeled ..." | "Read in X, at page 1, labeled ...", and beneath: "To check it, look at page 1, counting ..., the area ...". As in the signed text | `placeIn` is `placeWords` of case-document, step by step; the line stands wherever the exact place says more, so for each PDF page |
| A document, a cell, a paragraph without a run | the place | the same, no line | nothing more to say |
| The list of what was left out | exact place | unchanged | nothing else there names the place (as U4 left it) |
| A document's own day, its copy's day, the day handed over, the days of the act, of a record looked through, of an undoing or an outcome, of an end of a duty, of words left open | 2026-09-03 | September 3, 2026 | the same value; what is no day stands as it is |
| Days not held, days the team corrects | 2026-02-10; ... | each by `day` | the same |
| A page without a title, by itself | "address, as the team took it in on 2026-12-15 (UTC)" | "address, as the team took it in:" and the moment in the page's zone, or "some time on" its day | `CaseMoment`; the same as every other instant there |
| The same within a sentence | the same | "... on December 15, 2026 (UTC)" | a sentence takes text and no instant; the day is the case's own, by UTC (`dayOf`), and says so |
| A side over a figure not found | nothing | U4's sentence | `beneathNotInText` |

**Who sees what:** everybody reads the public page alike. In ui/case nothing is told to anybody who wasn't told before: the notices of rules, `office_alike` among them, stand in `rulesTold`, for owners alone; `borne_out` in `owedHere`, for owners alone; a calculation or a search that the reader doesn't see stays its id, or as before.

## 3. What was built in ui/case
- **A-9:** a calculation is named by its question and its id, in choices and in cites. Asked by `readCalculation` (substrate/analysis, a new dependency: package.json, tsconfig, lockfile by hand, ops.test.ts). A search by its words: an address, a lead's, a described thing's, a reference with its document. Before, `reference`, `passage` and `entity` said nothing at all, which is most likely what the twenty rows were. Without words: why (never kept, removed, out of use) and for what it was made.
- **A-10:** the page of each paper where a paper stands in the way; the act only for what was removed, wasn't laid, or a reason that went; the rule where its words are missing.
- **Docket:** both reasons of a filing stated anew say at their fields that they are wanted, and the sentence at the button says where; whom to ask only while it isn't listed; "A later entry took its listing back" ends the history; `before`; `borne_out` with words of its own, the entry, the way to take it back and the way to add one.
- **The refused reason, its cause:** the words were never lost in the shell (a field's words stay by its name). `preparing` drew the refusal in place of the form, and the only way on was "Leave this entry"; its words were there again only on opening the form anew. Now the form stands open beneath the refusal. One refused for an address in its document asks for that word alone, as before.
- **Claim, title, team's words refused:** a sentence each, since none of them cites.

## 4. Where I left the design
1. **Days within a sentence by words** (`day-of`, `month-of`, twelve months, in the outside list) and not by `day`: a word's values are text, and `ui/shell` can't draw a view in one without a change of two contracts. So a translator orders them, and nothing has to be handed the language.
2. **The doubt about a year beside a pair** has no place: no screen asks `pairsToCompare`. Left out.
3. **"Why is asked at the field":** an act's `missing` is drawn beside its button by the shell, and can't be put at a field. So the field says it beforehand.
4. `office_alike` leads to the office's page and the act, without "where a number is recorded": **no screen records one.** Flaw raised on `person` of ui/subjects.
5. `screen.published.*` of the file of a review copy: its days stay as numbers, as all others in that file, but for a title by its address.
6. ui/document tells of a figure beneath already, in its own way.

## 5. Cases, traced by reading; no op is called in any
All draw a screen or call a pure function with answers made by hand. New: ui/published `days-told`, `place-told`, `said.ts` (reads a view's sentences); ui/case `cite-told`, `way-to-paper`, `claim-word`, `docket-small`, `borne-out`, `said.ts`. Ids: only shown, read by no parser.
| Made-up answer | Contract held against |
|---|---|
| `Owed` `late` with `entry`, `stated.reads: "borne_out"` | docket-signing contract 459 to 466, 353 to 358; key and `of` as case-checks src/late.ts:66 to 69 makes them; typed `Owed` |
| `before` | `EntryTold`; typed |
| `rule_held_by`, `office_alike` | case-check-forms 761 to 772, 1004; typed `CaseNotice` |
| A look's subject and authority | looks contract 276 to 284, 320 to 362; typed |
| Refusals `words_accuse`, `document_barred` with `contact` | docket-signing src/prepare.ts:583, 226 to 241 |
| Faults with `said` | case-judging src/checks.ts:1385 to 1394: claim by `finding`, title by nothing, others by `contradiction` or `calculation` |
| Extents | found/passages; typed |

**Older cases turned:** ui/published `by-address` (the day written out); ui/case `ops` (the new owner). **Searched, hold:** the whole key lists of published.test (770 to 850, 859: none draws a passage's place but by `includes`), cells-alone, duty-ended, undone, amount-entered, outcome-over, office-apart, outcomes, listed-back, docket, which-words, rule-waits; counts of `rule-to-act` and of sides. edge/words say.test: avoided and British words by reading; its lists are of items and refusals, and a screen's sentence is in none.
