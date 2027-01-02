A case can't be prepared on a duty whose law had ended before the day that would have set it running, where only a paper limited to another project shows that end. Read in the code on 30 December 2026; nothing was run. It is so on `main`, and claude/br-hidden-end (item 1286) leaves it as it was.

What goes wrong: `occurrenceAt` of `substrate/obligations` refuses such an occurrence as unknown (`notOwed`) to whoever sees the paper, and to the whole record, and gives it to everybody else.

1. `ofOccurrence` (`slice/case-evidence` `src/reach.ts`) reads it by the call and by the whole record. One reads it and the other doesn't, so the leg is out of an owner's sight, who is told that another owner can prepare the case.
2. An owner who sees the paper is told by `occurrenceStated` (`slice/case-checks` `src/cited.ts`) to cite the duty again, which can't be done.
3. `slice/question-reading` reads the occurrence by the whole record alone (`occurrenceRead`, `src/earns.ts`), so the leg counts as gone for everybody.

So no owner can prepare the case with that finding. They can only leave the finding out.

Example: a duty is due each 1 December and set running each 1 November. A confidential paper shows that its law ended in June. Had the law ended on 15 November, the case would say that a record not shown is in conflict with the finding, and the owners could sign it.

What it breaks: `w6sevv`, as item 1286 applies it to the end of a duty's law, and Bob's item 1089 ("The case must say so").

What to do: where only the end of its law, by something not open to all the project, takes the occurrence away (`notOwed`, with the law's answer that its end is past), read it by the project's own sight in all three places, whoever asks. The case then states the duty as the project's own papers have it, with the same sentence (`endOwn` of `slice/case-checks` `src/ended.ts`, which today takes a refusal for no end). All three belong in one change: with the first alone, the owner who sees the paper still couldn't agree to the case. An occurrence that an open paper takes away stays "cite it again".
