On ui/action `startAndSend`, kind flaw. Third walk, B-1, B-4 and B-6.

**Third walk, B-1. Weight 2, speaks against an office.** Seen by Ann, in a letter to the Selectboard: "Nobody asked the Selectboard to approve it.", stated as fact and citing the finding "The contract for the decking was signed before the Selectboard approved it.": "What it cites bears it out." The finding says nothing of anybody asking.
What is decided: what the check does. `checkSentences` of slice/case-judging looks for quotations, days, figures and names, and for a claim denied in its own words; its contract says "A sentence with no fault states nothing the cited evidence lacks; it is not thereby shown to be true or well argued." No entry says that such a sentence may be told as borne out. So the check is as meant, and the sentence on the page is untrue.
Cause: src/text-sentences.ts:203, `faults`: no fault and stated as fact reads `screen.send.borne` (edge/words action-screens.ts:907).
Should: what was looked for, and what is left to the member: "Every figure, day, name and quotation in it is in what it cites. Whether that says what the sentence says, only you can tell: read it." Where the sentence has none of these, that there was nothing here that a program could look for.
In a case the same check lets such a sentence go to signing, by the same function, but ui/case never says that it is borne out ("Every check was made, and nothing stops this edition."), so nothing untrue is told there. The rule of `natqnx4sn` (what was only asked bears out nothing), as it stands on that branch, changes nothing of this: it only takes away what a question gives a figure or a name, and this sentence has no such thing that is missing.

**Third walk, B-4: the same as A-17 above.** Eight sentences of fact that cite nothing, beneath "Nothing stands in the way."

**Third walk, B-6. Weight 4, small things.**
- "Write the letter first." beneath "Begin this letter", while the words put together from the record stand in the field above; what it waits for is "Keep these words" (src/text-prepare.ts:331, :625).
- The language is a code typed by hand ("en") for each letter of one's own words (`aboutIt`, src/text-prepare.ts:187). Should: chosen from the list that is there, or begun with the team's own, said as such.
- The salutation ("To the Selectboard") and the request ("Please put the contract to a vote ...") read "It is taken to state a fact, and cites nothing that shows it." Known and left so (docs/engineering/slices/port/owed/six-filings.md: "It stops nothing"). Once the approval lists what isn't shown (A-17), these two would stand among them each time.
- The record's words for the public give "P.E.B.L. § 21" alone, a bare number for a reader who doesn't know the rule (slice/filing-facts src/points.ts, `norms`: the citation alone where none of its words were compared). Should: the rule's title beside it.
Not a flaw: that of several things missing only the first is named. `x4f8n3` has it so, "one at a time for each sentence".

Found by walking on 1 January 2027, third walk, Walker B, on b6804f9ba9; the cause was read on claude/br-joint-1396-c 383b49c7c4, where it stands, and in no test.
