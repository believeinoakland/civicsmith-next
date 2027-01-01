# Blind reader of the joined result (read at 50390c7536, mended in 07ed0618df; no test was run)

## Verdict
The code holds together: no fault found in what the program refuses, and no commit missing. The program and the checker run the same `checkCaseDocument`. What was wrong is the third telling, the specification a stranger builds a checker from.

## SERIOUS, mended (tool/case-checker/src/specification.ts)
1. **It let a wrong case pass.** It said that where `{notCarried: true}` stands among what shows an outcome, a cause or an effect, only a contradiction is judged, and that an outcome is a fault only if "nothing" shows it. Since unit 11 an outcome shown only by what the case doesn't carry is refused, and so are its words, a cause's and an effect's.
2. **It refused right cases.** It nowhere said that a name may be one the case itself gives: a listed person's name or chosen title (10 part 4), the team's slug, an act's office and actors, a rule's title. By its words a claim with a chosen title that the evidence lacks was a fault. In the title of a case, a name that only another finding's claim holds is told and not refused; the text read as if refused.

## Smaller, mended
- Specification: a private party with nothing cited (it said "no cited basis" of everybody, consent too); a leg on all of a document against a place in it (`left_out_inconsistent`); a day or a figure in a calculation's question or terms; twelve times one amount; `others` covers rules and evidence and says not which; `hour_told` and `words_accuse` judge a suggestion set aside, an AI's words too; the effect and why a document was left out of a question.
- The same in the contracts of slice/case-judging and slice/case-document. Comments alone; an overlong line of the merge wrapped.
- Copies (edge/words): the listed places come only of a PDF, so the constant sentence always stands before them. Now: "In running text, where a line ends can still show roughly how long the covered words were. To hide that, cover the whole passage or the page." then "In these places the copy may show it more closely, so somebody who knows the covered words to be one of a few could tell which: ... If it is in a table, cover all of the table." The constant one is Port B's and wasn't touched.
- body.md, part 1: readings 11 and 12 added. 11 was known to the third reader of unit 11 ("Grant" passes by "the grant") and was told to nobody.

## Merge bdb803f4d4
Both sides whole in the three files settled by hand. `openDraftings` is declared. `mayName` leaves the claims out for claims alone.

## Body.md against the code
Each reading and decision of the three parts was looked for in case-document, case-judging, case-checks and case-checker, and stands there. A few rest on packages that I didn't read (decision 7 of part 2 on slice/contradiction, reading 6 of part 3 on the acts of slice/case-drafts, decisions 14 to 16 on ui/case), and I say nothing of those.
A name kept inside: held back in a claim, the title, a reason and an exclusion; absent from what Civicsmith says is left out; in a fault's words only for the owners (`person_without_basis`, `independence_misstated`).

## Cases read line by line against the code
case-judging checks, sentences, rules, told-by-title; case-document evidence, rules; case-checker calculations; case-checks supported, telling, told-left-out, named-in-accounts, left-out, and the changed parts of judging and chosen. No wrong expectation found. The other changed cases of case-checks were only looked over, and those of the packages above (case-preparation, publication, review-copies and on) weren't read by me.
