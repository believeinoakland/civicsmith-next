**A contradiction that an edition discloses is told as owed on its docket, where the edition couldn't give a side's words as they stand.** Weight 2.

`src/meant.ts` (`meaningOf`, `fits`) takes a disclosure for a conflict only where the words of the side that the finding holds, as the record has them (`Known.words`), are the very words that the edition states. The edition states others where something is covered in the side's document: `slice/case-checks` then gives a passage as its covered copy has it, and, of a rule or an amount, the sentence `COVERED_SIDE` ("What it says isn't given here, since something is covered in its document."). Neither is equal to the record's words, so the disclosure fits no such conflict.

Example: a finding cites a portion of a norm whose document travels as a covered copy, in a contradiction held irreconcilable. The edition discloses it and an owner acknowledged it; the docket tells the owners that it is still to be disclosed, until they sign an entry for it.

What it breaks: 1a89rd (what is disclosed is told as not), 8ghvb1.

To mend: where the edition carries the side's document as a covered copy, hold the disclosure against the place alone (`words: null`), as for a side whose words the edition doesn't say.

Older than claude/br-case-words for rules and for passages with something covered. That branch adds one case: an amount that its passage was found not to have, which a finding holds by that passage, is now given as the amount, and so as `COVERED_SIDE` in such a document, where the passage's own words stood before. Found by reading the code, not by a run.
