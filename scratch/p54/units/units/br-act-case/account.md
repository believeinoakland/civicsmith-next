# br-act-case, 30 December 2026
Head 6a5af3e7bf, on claude/br-joint-34 as of 0cded9f32f and origin/main as of 132cd5f670. Everything typechecks (561 tsconfigs, tests and tools too).

## Decided
- `actCalled` takes the data alone (ActNamed). So a day stands in the data only where the words have it; a whole month or year is written as such. A mend by the way: the data gave a larger event's day by the zone it was written in (an evening in UTC is the next day), and a day given as doubtful, though the words gave none.
- `act.named` is required in both forms of a determination: no case is published, and format 1 is open.
- slice/case-facts stands at 97,824 bytes; no comment was shortened, since a changed comment reruns its users' tests.
- `casesAccepted` moved from app/plane to slice/import as `outcomesAccepted`: else no test could go from the file to the letter through it.
- "The checker compares it": `sameActs`, and `--other <case document>` in the program. It says which acts are one, and sets no answers side by side (bcw5xd's first half isn't built, as before).
- slice/case-evidence needed no change. A paper that alone gives a contract's number isn't brought into a case by itself: the case tells the number only where a member has cited that paper, and the want says so.
- A review copy cuts the whole act to its office, and not the one detail: coarser than the notice asks, never less.
- slice/case-judging got one line a field (whose words it is) and the names in its check for blanks.

## Each way a detail leaves
| Way | What decides |
|---|---|
| the signed text, the complete edition, the case file | `actTold`: every passage of a detail may go for a rule of the act (`mayGo`) and stands in what travels, word for word (`asCarried`); words and data by the same answer, since the words are made of the data |
| a number of an office, thing or party | its own passage, asked the same |
| a register's number | always. A proceeding's entry goes under the proceeding's published number, and never with this copy's id |
| a person as party or thing | neither name nor number, in words or data; a name with a registered person's in it, or one that accuses, by its number or not at all |
| things past the third | the data and the page have them; they went through the same questions as the first three |
| `settles` | false tells that something isn't told or another act fits, and never which (ActNamed). A reader who sees all details given can still infer one of the two. The first reader narrowed it: true only where another case could be known by the details, so of other acts it tells nothing |
| the published page, the checker's program | the signed text alone |
| a review copy and its file | as the case; and by the office alone where a detail was read in a paper nobody looked through. The office's numbers go too |
| the want and the notice (which other acts fit) | owners alone; an act the owner may not see is told as "there may be others" |
| a copy or a prepared case once a paper is limited or removed | each such paper is a material of the case (asCarried is null for any other), so its pin voids both |
| the letter | A's way, unchanged; an imported act is compared and shown to nobody |
| an imported edition | whatever the other team published |
Not looked at by running: any of these but the letter.

## Run
`once`: slice/case-facts test/acts.test.ts (passed), slice/filings test/imported.test.ts (passed after three causes found and mended: the world's option, the form of the number, the stake). No suite.

The first reader's mends and judgements: findings.md.
