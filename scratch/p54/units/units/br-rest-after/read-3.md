# Reading 3: d579289631 (natqnx4sn). Mend: 9c6a8ff729, read by nobody yet

Own list first (r3/mine.txt, r3/mine-look.txt, about 140 sentences), traced by r3/trace.mjs, which prints what the judge leaves beside. No test.

## Weight 1, mended: statements that passed on words only asked
1. An answer not in the closed list: "We asked whether $90,000 was paid, and the clerk confirmed it", ", which the clerk confirmed", ". The clerk said so". The list of answers (ANSWERED, HAS_IT) is gone. One rule: a later clause that points back (it, they, which, so ...) states what was asked, unless it denies, leaves open or asks again.
2. Taken as so within "whether": "whether the county knew that Ana stole $90,000". The question now ends at that/who/which.
3. "The minutes show no reason that $90,000 was paid": "that" counts only straight after the verb or after record, evidence, proof, sign and the like.

## Weight 2, mended: honest sentences that were refused
"We are / we've been asking", "We do not know whether", "We checked whether", "wrote to the clerk to ask whether", "It remains open whether", "On May 3, 2026 we asked", "asked how many, and whether", "looked for evidence that", "We have found no", "were unable / failed to find", "saw no", "The archive was searched for", and "Acme, Inc." inside a question.
Also: "only" repeated could make the pattern's time double with each word (by reading, the old code wasn't timed); it is matched one way now.
The refusal now tells to say that the team found no record of it, not that there is none.

## The noun that takes a thing as so ("proof of Ana's theft of $90,000"): left, on purpose
The rule "only the question's own words" was weighed by reading and not built. It would refuse plain reports that add a word ("no payment of $90,000 on the county's website"), and the member isn't told which word. The judge reads no noun or verb anywhere: "Ana stole $90,000" passes on a finding that has Ana and $90,000. It is said in one standing sentence at the head of asking.ts and in the specification.

## Weight 3 and 4, left
- Refused, with a way out: "There is no record of" (a general absence, 5bp3ng, q6he54), "asked about", "The clerk was asked whether", "Whether ... is not known", "Our searches looked", "whether A and B" without a second whether, a colon before a question without quotation marks, "turned up", "came up empty", "neither ... nor".
- Passes: an answer with no word that points back ("and the clerk agreed"); "the $90,000 she took" after "no record that"; adjectives ("the stolen $90,000").
- The day the team asked on, and "Inc" where the question has only "Acme", need something cited that has them.

## What stood before
Searched src of all packages for sentences that the program composes with these words or with a cite to a look: none found. Case-words' figure labels go another way (AS_ENTERED), unchanged. Sentences in the tests of slice/case-* and slice/filings searched by grep: none seen that would turn; those suites weren't run. An older draft or letter with an answer further on is refused now.

## Run
test/asking.test.ts by `once`, once, green (runs/asking-read-3.txt). Avoidable: none. Types green: slice/case-judging, slice/filings, slice/case-checks, edge/words, tool/case-checker. origin/main not merged (43 commits behind; merge-tree shows no conflict). Suites due: as left.md; slice/case-judging, slice/filings, tool/case-checker and edge/words changed again.
