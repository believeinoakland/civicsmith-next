# 1208 after item 1207: what goes on, what stops
Read in the code of b36d0b1d5, origin/main (753692057) and claude/br-people-2b (8cabb9673), and in the canon, where `6mfsp9`, `vdyj3p` and `k8jkfx` already say it. Nothing was run. Sizes are estimates.

## 1. Pull request X: what main has wrong for addresses, numbers and members' marks
**Make it by taking the list parts out of claude/br-people-1**, in one new commit. Carrying mends to main would end in the same files, by thirteen commits that each lean on the one before, and would lose what seven readings read.

| Commit | Stays, whatever a list is | Goes |
|---|---|---|
| 0b7463871, 22e5eea97, 7537349e4, a816c74f7, b36d0b1d5 | **all**: `found/redaction` and `found/images` (unseen words on a scan, widths, fonts, runs, filters, a PNG's rows), `bySight` in `renditions/covering.ts` | – |
| 825e5ceec, eb2b7679c, bbc921d45, 8e22fc7ab | **all but words**: `renditions` (`copy-text.ts`, `covered-text.ts`, `letters.ts`, `tables.ts`, the key that holds the reading), `case-evidence/look.ts` (an area for each number), `material.ts` | – |
| ba9c577dd | `case-checks/quoted.ts`, `legs.ts` (no fingerprint of what was typed; `standsLess`) | the `listed_person` clause of `calculations.ts` |
| 3156dcfe7 | `look.ts` and its words: an area counts for its own kind | its words on lists |
| 62e63227d | **all** (`nymfre95t`) | – |
| e3d3a4171 | nothing but `saidBefore`'s shape | **the list itself**: the third `HomeDetail`, `ListsSaid`, `list_uncovered`, `LOOK.lists`, two buttons, the reader's words, the checker's |
| 10b1dd7d6, 1be566449, b7b149d23, 10ec38ca2 | – | the paper: rewritten short, for Y and `material-trait` |

About 250 lines go, in some 20 files; some 2,300 stay. **Passes that hold:** `found/redaction` and `found/images`, as long as not even a comment there changes. All others open again, since `case-facts` changes under them: renditions, case-evidence, case-checks, case-document, case-judging, case-check-forms, edge/words, ui/case, the checker, app/plane.
*Tradeoff:* the mends of traces now serve addresses alone. They refuse a PDF whose font can't be numbered anew, and drop some small fonts, also of a document anybody can get. I would keep them: a font that spelled a name spells an address too.
Still to be read by somebody new: b36d0b1d5 and the taking out. About 120,000 tokens, and 70,000 for the reading.

## 2. Pull request Y (item 1204): public passes, not public is refused
**What the program knows today.** `case-evidence/material.ts` already works out `covers.publicElsewhere`: fetched from its address without signing in, cut from an archive that was, or held by a public archive. A register's file says `served`, or `given` with where it is `published` (`null` for nowhere). An imported edition was published. It does *not* know: an upload, a knock, a paper copied in person, a page saved in a member's own browser, anything got signed in or paid for. That a paper came back on a records request stands in `slice/action-keeping`, which cases don't read of a document; at first the member says it.
**The smallest thing asked,** on the look that every document needs already (`checkHomeDetails`), and only where the record doesn't show it public: "Does it list private persons with their race, sex, age or the like?" Yes or no, nothing preselected; and on yes, "Where can anybody get it?", one field, or "Nowhere". With an answer it passes with only addresses and numbers covered; with none the case wants `list_waits`. The sentence is written already; it gains "or give figures". For a public one nothing is asked, and the screen says why nothing else is covered.
**Serves Y from 1208:** the question, the column `LOOK.lists` and `lists_unsaid` (an older look counts for nothing), `saidBefore`: about 120 lines of e3d3a4171. **And my unpushed hold** (local commit 5ec5b45c9, `0001-*.patch` here): `list_waits` with its words, and no evidence drawn for a review copy; it asks "list and not public" in place of `listed_person`, and `listsMayLeave` goes, since nothing will open it.
**From 2b:** nothing that finds columns (`listed.ts`, `named.ts`, `CellPlace`): too much for a yes or no. It could later show a member a heading such as "Race". `njgrz556e` (`ofOccurrence`, `reach.ts`) has nothing to do with lists and goes alone, about 15 lines and a test.
**Y must also:** ask the same of a photo (`n0725y7e7`) and of a register's file given with no address; and give a reader outside no words of a not-public document that nobody looked through yet.
About 350 lines and their tests; 180,000 tokens, and 60,000 for a reading.
*To settle by Arch:* "give figures" needs a way. A relied-on finding's document must travel whole (`rjqgja`), so I would let such a list go under a supporting finding alone, as its sealed fingerprint, with no word quoted. My hold refuses that too today.

## 3. What stays unmerged
- **Item 1205** (the copy written anew, claude/br-people-anew, `shape.md`, `question-shape.md`) falls away: no covered list leaves.
- **2b's list work:** `listed.ts`, `named.ts`, `ListedCover`, `CellPlace`, `hidden`, `person_fact`, the half-written `case-evidence` (8cabb9673).
- **Worth taking out of 2b:** 516a39275 with `followed` (the black over words in a PDF tells their width, for an address as well; about 250 lines in `found/redaction`), after X; and fdfddce7d (`person_facts`, `beside`), which is items 1180 and 1185 and goes to `material-trait`.
- **Part 3a** shrinks to Y's three points; 3b (tables with cells covered for a list) falls away.

## 4. The notices' text (none raised)
**`slice/renditions`, `coveredText`** (`vkn739`): "The text that goes with a covered copy is worked out beside the file and can tell a home address or number that the file has lost: words struck out with changes tracked, a slide's notes, a chart's repeated cells, a second number in a cell marked by hand. A copy is found again by its places alone, so also after the document was read anew."
**`slice/case-evidence`, `checkHomeDetails`:** "Any one area marked on a page passes for every number and address that a machine read in its pictures, so one that Civicsmith found goes out readable while the screen says that all found is covered."
**`slice/case-checks`, `CaseComposed`:** "Where part of a typed passage is covered, or a leg cites a whole document by a typing, the case still states the digest of all that was typed. A covered number or address is found by trying."
**`found/redaction`, `redactFile`:** "On a scan the words that its page holds unseen stay in the file where they lie beside the area marked. In place of letters taken out a PDF keeps their exact width, their font's letters in the order in which they came first (so an address that came first can be read), and the moves and states of each word; the black over words found is as wide as they were. An office file keeps the runs, spelling marks and fitted widths, a sheet a covered cell's link and its filter's values, a web page a tooltip and an id, a text its blanks. A TrueType font by the Macintosh's places loses accents and curly quotes; a joined 'fi' refuses the copy."
**`found/images`, `coverAreas`:** "A covered row of a PNG keeps the filter that its encoder chose by what it showed."
X closes all but the black's width, which 516a39275 closes.

## Only Bob can say
Whether a document that somebody *else* put where anybody can get it, a leak or a newspaper's copy, "was public". The program can't tell it from one that its maker published. *Recommended:* it counts as public only where its maker published or released it; the screen names the address, and the member can say that it was put there without the maker.
