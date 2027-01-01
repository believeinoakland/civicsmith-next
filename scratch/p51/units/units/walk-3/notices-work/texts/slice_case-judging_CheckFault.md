On slice/case-judging `CheckFault`, kind flaw.

**Third walk, A-8. Weight 3.** Seen by Ann in Case and in Publish. A finding of theirs, "The decking was to cost £75,000, and the mooring fee was set on 14 December 2026." is refused: "A finding gives a quotation, date, figure or name that none of its evidence has.", and no more. Which of the two it is the member has to find out. Of a sentence the same page names it: "“£75,000” is in nothing cited here."
Cause: `said` of `CheckFault` is told of `sentence_fact_not_cited` alone. For a claim, the title and the team's words on a contradiction or a calculation, `unshownOf` (src/untold.ts) knows what is missing (`missing`, each with `said`) and keeps only which text it was (`refused.push(is)`); so src/checks.ts:1386 and :1389 (`claim_not_shown`, `words_not_shown`) give a place and no word.
Should: `refused` keeps the words with the text, as `told` beside it does, and both checks give the first as `said`. ui/case src/case-needs.ts, `whichWords`, then draws it with its sentence for a finding.
To mind: whoever is shown a case with words covered isn't told them, as the contract has it of `said` now. What the checks refuse stays as it is.

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
