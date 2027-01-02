# U4 read by a second reader (88455c6535, 52a53813f8)
Result: sound; two faults of weight 2 mended in **1af13374a8, which nobody but its writer has read**. No test was run. Type checks: case-words, edge/words, case-document (clean); biome on the five files. origin/main not merged in.

## Table: sentence, state, true?
| Sentence | States looked at | Verdict |
|---|---|---|
| No day is given here as its own (and "; its copy was taken on") | `dated` null for any reason; copy's day (by_then) | True of the document, but "its" was open: in a passage laid, "For its day: ..." (the day of the thing done) may stand a few lines above, and a day held heads the line above it. It then read as false. **Mended: "No day is given here as this document's own."** in the signed words, the public page's words and the test |
| It gives {day} as its own day (unchanged) | the document laid twice, once with the passage for its day and once without, where the copy's day stands | The text could pair the copy's day with other words; never signed, since `daysUnshown` (case-judging rules.ts) refuses it as `determination_overstated`. The owner gets no way on there. Weight 3, older than U4, left |
| Read in ..., at page N, labeled L / To check it, look at ... | PDF page alone, with area, with run; image on a page; paragraph, shape or range with a run; envelope with a place within; whole document | True in each; the line stands exactly where it says more. The count "first page as 1" is never lost |
| Against: {office}. What it had to do / Compared with | both | True. No data reach the second |
| This amount rests on another figure, and that one was not found ... | root one or more steps beneath; mark together with `notInText` or `noWords` (refused by the shape); none | True; speaks of the root alone. Not set by anybody until U5 and U6 |
| `said` for a claim, title, contradiction, calculation | first missing only told, first missing refused | Right: the first it is refused for |

## May the format stay /1? Yes
- The contract (`CaseFormat`): a version is open until the first case is signed in it. Rulings 575 (5), 1031, 1050 (5), and 511 (g) naming 372 (6), all changed form or words in place for that reason. `br-split-filings.md` line 38 (item 1396) is the very same case: a file that a development build made is refused as `case_page_differs`.
- No case is signed: rulings 1157, 1256 to 1258, 1269, 1278, 1286, 1304 say so; no installation exists (1270, 1279, 1390); the repository has no tag; HANDOFF 71 and 91 want `npgaz2y28` in "before a team's first case". These are the record's words; no team's copy was looked at.
- The one exception: walks on test copies did sign cases (1393), on branches never merged. Their files aren't read any more; no more walks are made (1401).
- No signed case is kept as a fixture or example: every test writes its text by `writeCaseDocument`; the end-to-end journeys sign none.
- If a team signs before this lands, it needs /2 with the old words and places kept under /1: the checker would tell a stranger of a true older case that its page isn't the one its facts give.

## An owner whose case was prepared before
`whatMoved` can't read it: void for good, `check_fails`. The item's name said already that it has to be prepared again, but its reason was "A check ... now fails. Run the checks to see which", and the checks, run on the draft, find none. **Mended:** both sentences (items.ts, codes/slice-case-checks.ts) now also give this cause and the way on. Each stays true where a check does fail.

## Hidden things
`said` of a claim or title goes to owners and members of the project, and is words of the case itself; review copies drop it outside, and wherever `part` is null, as for all the new ones. The docket and signing keep codes alone. The exact place tells nothing that the old sentence didn't. The sentence on a figure beneath names no figure.

## Specification, cases
The specification agrees with the shape, with `caseEvidence` and with the checks; the page's words aren't listed there. Both new case files were held line by line against the code and the makers, the turned name in which-words too: nothing wrong. They call pure functions, so there is no op whose refusals could meet them.
`rule.teams_word` differs between signed words and page words on purpose: the page adds `rule-teams_word-handed`.

## Left
- U6: `copied.ts`:244 strips `beneathNotInText`; `enteredOnly` passes it on.
- U7, in the same landing: `screen.case.word-nowhere` tells of a claim or title "cite it here", which can't be done there; the public page's place and its exact line; the side's second sentence.
- Merge main in, then the two new files by `once`, then each package once. edge/words changed too.
