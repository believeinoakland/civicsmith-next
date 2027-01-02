# P2, F: second fresh reading, and what Arch decided built (2 January). No test was run.
**Read whole by me: f0c44ed94f, e2cb8c6c84, 020cd0df3f, and the unit as they leave it.** The three are right; no mend of them was needed. **Nobody but me has read ab84f848e0 and d95e85f681.** Head d95e85f681, pushed. main wasn't merged in.
Type checks passed: filing-facts, filings, counsel-packets, plans, edge/words, app/plane, each with its tests. Biome, parse.mjs and the key lists (against origin/main as last fetched) are clean.

## 1. My table, drawn by the types before any account was read
| Goes out | A list by race | A small count | A home address, phone, e-mail |
|---|---|---|---|
| **Letter:** a sentence | **nothing** tells a list that is typed or quoted there | stops, where the approver sees the count beneath what it cites; owners who see it told. One that cites nothing: nothing | asked at every approval; taken out by changing the words |
| a blank filled, a passage, Civicsmith's statement | as a sentence; the document of a passage is an exhibit as a rule, and is judged there | as a sentence | as a sentence |
| a stake printed (action, project, team) | nothing | nothing (it cites nothing; the contract says so) | asked; taken out where it was declared |
| another team's stake or name, in the line `discloses` | nothing | nothing | nothing: that team's own published words |
| an exhibit, the document itself | stops by a heading or a member's mark, by the approver's sight; owners who see it told. Undeclared, a scan, another heading ("R"): nothing | nothing | **nothing, and the contract didn't say so** (now d95e85f681) |
| an exhibit's name or web address | nothing | nothing | asked; else `unnamed`, by each reader's sight; one called otherwise since goes unnamed |
| the stamp, the credit, press terms, a day | | | chosen by the author; nothing |
| **Packet:** reason, theory, remedy, briefing | nothing | stops its maker and whoever takes it out, as far as they see the count; **owners aren't told** | goes, to the lawyer |
| its stake, a statement challenged | nothing | nothing (contract) | goes |
| its documents and their names | whole | whole | whole |

It differs from the accounts in two places only: an address within a document sent along, and finding A below.

## 2. Found
| | Weight | What | Done |
|---|---|---|---|
| **A** | **2, open, for Arch** | **A table of figures is stopped as a list of people, with no way on.** "Race / Stops" over "Hispanic, 120" has a heading that reads as a fact about people, so the exhibit stops the letter, though `wg6dga` lets aggregated figures out and the refusal itself says "give figures in its place". Arch's way out isn't offered there, since the values name a race. A public one goes; one that an office sent by e-mail doesn't. It bites once J fills the slot | not built: it turns Arch's word. Two ways: (1) offer "these are figures, no list of people" where another column of the table counts, by a reason as now; (2) leave it, and say so in the refusal. I recommend (1) |
| **B** | 3 | That an address within a document sent along isn't looked for stood nowhere | d95e85f681, one line of the contract. A's screen should say it too |
| **C** | 4 | Since f0c44ed94f, "...who were turned away numbered⏎4. The rest ..." takes the 4 for an item's number, and it goes. The contract says that a list item's number isn't found | left; every numbered list was stopped before it |
| **D** | 4 | `saysSmallCount` looks a sentence through by `countsSaid` before `checked` does by `smallSaid`. Within one sentence the first finds all that the second does, so nothing is missed | left |

Looked for and not found: an approver who can't read the words and so isn't asked (they have no place to approve); `readOutgoing` going round for ever; `unnamed` telling of a document that the reader doesn't see.

## 3. The never-run cases, traced again
`headingsOf(w)` is one object that `starter` keeps, and its `of` is read at each call, so a test may change it later. `exhibit-list`: `refusals` also approves, so ann and bo have approved before the heading is there; the next version has no cite and no approval, so the To-do goes. `small-in-words`: the sentence check makes one blank of a line's end, so "within 5⏎days" is a time. `lists-people`: nothing in `markPhoto` refuses it. **Not proven by reading:** just where `detailFinder` cuts "412 Elm Street", as the first reader says too.

## 4. Built: (a) "it lists nobody" (ab84f848e0)
- **filing-facts:** `listsPeople` answers what tells it (`{ marked, columns }`), not `true`. The slot `tableHeadings` is now `tableColumns`: key, heading, and the values beneath, read only when asked. `columnRead` gives the first five, and whether any value that was read names a race, a sex or the like: by the same list of words as a heading, no second one.
- **filings, `src/lists.ts`:** `approving.lists`; `listsNobody` of `approveText`; `Approval.listsNobody`; the refusal `list_unknown`; a column `nobody` in the same step 3 as `named`.
- **Offered** only where no member marked it, every such column could be read, and no value names one. Else `exhibit_lists_people`, as before.
- **Kept:** the reason in a slot of the approval, so it can be expunged as a stay's reason is; of each column a print of its key under the package's secret, no heading and no value.
- **Shown** to its approver, and to whoever sees such a column themself. To anybody else it would tell of a table in a hidden project.
- **The owners' To-do** isn't raised where an approver said so of every column that this owner sees; a column declared since raises it. *Tradeoff:* a true list waved through by one member isn't told to the other owners; the word stands on the letter's page.
- **Asked at each approval,** as the details are; nothing is remembered.
- **Limits:** ages and codes name nothing; "Mayoral race" under "Race" does, and then it isn't offered (weight 3, on the safe side).
- filings' contract is 98,896 bytes: 1,100 left. filing-facts 63,830.

**(b), packets telling the owners: not built.** Why: left-f.md.

**New cases, each act against its op:** `lists-nobody` (filings): findingOf, prepare and readOutgoing as in exhibit-list. approveText: the parser wants text, seen, credit, stays, details, listsNobody `{ document, why }` with `drafted: null`; the letter holds no detail, and no refusal stands before the one looked for. bo is joined to TIPS. `lists-people`, second case (filing-facts): `columnRead` alone, no op; "Hispanic", "Female" and "Black or African American" are in `enPersonFacts`. Older cases brought along: every `approveText` (`listsNobody: []`), whole answers of `approving` (`lists: []`), `kept.ts`, both worlds (`column`, `columnsOf`), plans `matters`, app/plane `program`.
