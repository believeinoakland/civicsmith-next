# Account of U4, the signed words (branch claude/br-p1-u4)
No test was run. Typed and linted: case-words, case-document, case-judging, case-checker, edge/words; after the second commit (words, a comment, a test's name) biome alone. `package-keys --check --since origin/main` clean; origin/main not merged in.

## The table: each state, before, after, what shows that it is true
| State | Before | After | Why it is true |
|---|---|---|---|
| `dated` null: nothing pointed at; or a day pointed at that only a machine read, that doesn't give one day now, whose copy has no letter, or whose words went | It gives no day of its own. | No day is given here as its own. | It speaks of the case, not the paper. `datedBy` and `documentLaid` of norm-answers src/laid.ts give null in all these |
| The same, kind `by_then`: the day of the copy stands | It gives no day of its own; its copy was taken on {day}. | No day is given here as its own; its copy was taken on {day}. | The same; rules.ts says it only where no words give the day |
| `dated` with words | It gives {day} as its own day: | unchanged | |
| A passage in a rule's part, its exact place longer (each PDF page, area, run) | Read in {document}, at page 1, counting ..., the area from ... | Read in ..., at page 1, labeled ...; beneath: To check it, look at {the exact place}. | The sentence has the page, the line the count and the area |
| The same, exact place no longer (whole document, paragraph or cell without a run) | the place | the place, no line | |
| An office by a rule not followed | Against {office}. What it had to do ... | Against: {office}. What it had to do ... | same facts |
| Only compared | Against {office}, compared with ... | Against: {office}. Compared with ... | no data reach it now (`againstOfficeStated` gives `had_to_follow` alone); tested by `sayIn` |
| A side whose amount cites no words, its root figure not found | nothing | This amount rests on another figure, and that one was not found in the words cited for it: it is what a member of the team entered, and not the source's own words. | `MoneyFact.beneath.amount === false`, "in the end" |
| A side not found itself | unchanged | unchanged | |
| A claim, title, words on a contradiction or a calculation refused | no word | `said`: the first word it is refused for | untold.ts `lacking` |

## Where the design was wrong, and what I did
1. **"No day of its own was pointed at."** is untrue where somebody did point at one and it doesn't count (read by a machine and checked by nobody, a copy without a letter, more than one day). Hence "No day is given here as its own."
2. **The exact place "only where there is an area or a run".** A whole PDF page would then lose "counting the file's first page as 1", and "page 3" could be taken for the printed 3. The line stands wherever the exact place says more than the sentence. **U7 must do the same on the public page.**
3. **"This amount was read from another figure ... It is what a member entered."** The figure not found may be several steps beneath, and `s9p9w3` says: never that this one wasn't found. So: "rests on", and the rest is said of that figure.
4. **"Both checks give the first."** The first missing thing may be one the owner is only told of (a count). `said` is the first of those it is refused for.
5. `beneathNotInText` also makes the amount members' words in `caseEvidence`, as `notInText` does; else a sentence of fact could rest on it.
6. `tool/case-checker` has no copy of the fixed words; it uses case-words. Only its specification changed. Its program prints the general sentence for a claim, though the fault now has the word.

Looked at and left: a thing "not in this case" (`thingWords`) keeps the exact place in its one sentence, because nothing else names the place and a reader has no file to look in. `label.passage` keeps it beside the content address. Signed days stay as held.

## What becomes of a case; the one point to decide
- **Drafted:** holds none of these words. The next drawing uses the new ones.
- **Prepared and held:** its text is made again from its facts and compared (`isPageOf`, page.ts). One with an old sentence, or a PDF passage in a rule's part, is `case_page_differs`: it can't be read or signed, and is prepared again. One without any of these reads as before, letter for letter.
- **Published:** the same. A published text holding one of the old sentences would **no longer be read**, by the program too. The facts of the form before all stay well formed (`beneathNotInText` is optional); only the page differs.
- **So your line "has to read a case of the form before as it did" is met for the facts, and not for a text with an old sentence.** I followed the contract (`CaseFormat`: a version is open until the first case is signed in it) and the design ("signed cases: none"). I did not verify that no team has signed one; I read only the design's word for it. If one has, this must not land as `civicsmith-case/1`: it needs `/2`, with the old words and the old layout of places kept under `/1`.
- Review copies drawn before keep the old words until drawn anew.

## Acts of the new cases against their refusals
Both files call pure functions, with no op and no record.
- `writeCaseDocument`, `writeCompleteEdition`: refuse nothing.
- `readCaseDocument` (page.ts), in order: format (the writer's own), bounds (small), versions (those of the makers), shape, page. Shape: an extent goes by `extent` (document-shape.ts:245), which takes `page`, `rect` with `space: "user"`, `run`, `para`; the rect is given with its corners in order. Sides go by `side`: `beneathNotInText: false` fails at that field; beside `notInText` or `noWords` the field of the later branch is unknown and is named.
- The last case swaps one sentence of the page alone, so shape passes and the page is refused.
- `checkCaseDocument`, `wordsToCheck`: never refuse. "$4 million", "$9 million", "$9,999", "$77,777" are refused in checks.test.ts with the same makers, and "17" is a count under 100 that is only told (untold.ts `cannotTell`).

## Older cases
Turned by reading: which-words.test.ts, its name only. Held by reading: case-document rules (keys; the places there are whole documents, and the left-out page keeps its words), amount-entered, side-wordless, edition (places of legs); case-judging checks and count-unfound (`faultsOf` drops `said`); review-copies word-told (`said` is dropped for whoever is outside and where `part` is null, so covered words stay untold). A search found the old sentences in no test.
No line in edge/words test/say.test.ts: its lists are of refusals, items and feeds, and a screen's sentence is in none of them. Its checks over all words (avoided words, American spelling) cover the new ones.
