# Item 1415 (a), (b), (c): causes, mends, what stays

## (a) The idle line behind a right one: 10 questions, 12 lines
One place pulls in all 12: `speaksOfLast` of slice/answer-check src/lists/english-around.ts (line 54), called by `sentencesIn` of src/readings.ts for the sentence behind. It says "points back", the sentence before is then told only with it, and exchange.ts `resultOf` shows both. No line came in by a missing stop (form.ts), a heading or a "no" alone.

| Cause | List or pattern | Kind of wording of the idle line | Lines | Questions |
|---|---|---|---|---|
| 1 | `POINTS`, "this" | nobody from the public asked to speak "on this [matter]" | 3 | a16, a17, a19 |
| 2 | `POINTS`, "this" | the budget has money "for this [cost]" | 1 | a17 |
| 3 | `POINTS`, "them" | an office looked at its own checks and found "them" good: the word means a thing of its own sentence | 3 | a29, a42, a67 |
| 4 | `thatPoints`: `LED_TO` has no plain plural noun, so "reminded that [things] must" counts as pointing | vendors are reminded of a form | 3 | a10, a30, a42 |
| 5 | `POINTS`, "this" | training for who handles papers "of this kind" | 1 | a34 |
| 6 | `POINTS`, "this" | whom to ask about "this [paper]" itself | 1 | a64 |

Then `pointedTo` puts "the lease" or "the council" in place of the word, and no form of known harmless acts (`tellsAnother`, `tellsMore`, english-whole.ts) fits, so caution holds.

**Can it surely be told that the line doesn't bear on the one before?** No rule can, only a reader of the meaning:
1. "No payment was made on this item." has the form of 1, and takes back the line before.
2. "The budget has no money for this expense."
3. "The auditor looked at the payments and found them invented": "them" stands for a word of its own sentence, and the sentence takes back the one before.
4. "Readers are reminded that figures are estimates."
5. "Payments of this kind were all reversed."
6. "Nothing in this paper was adopted."
Whether a line stands alike in many papers tells nothing either: "No payment was made on this item." may stand under every item.

So no rule of the check is changed: each narrowing lets a line pass alone that is held back today, which is Bob's (below).

**The mend, in the new way alone: the two are shown apart.** Today both stand in one paragraph, as if both answered. Now the line that was named stands by itself as the answer, and under it, in the same answer and always there: "What comes next in the paper may change what this says: “…”". The check is asked the same, and neither line is ever without the other. The idle line is then still there in all 10, and is no longer given as an answer in any. Touches: `notes` of `AnswerSearched` (`with_next`, with where the named line ends), exchange.ts, edge/words, ui/ai. Who scores a trial reads `ends`, or counts both as before.

**For Bob, not built: a closed list of whole sentences that are known to take nothing back.** The check already has such a list for acts ("The council met on June 3"). It would have a few more forms, each matched from its first word to its last:
- for: "Questions about this [paper, notice, report] may be sent to [an office]." says only where to ask. "No member of the public asked to speak on this [item, matter]." "[Vendors, staff] are reminded that invoices must show [..]."
- against: each form is one that the check holds back today, for every answer and not only here. A paper that says "The chair heard the public on the lease." and next "No member of the public asked to speak on this item." would show the first without the second, which goes against it. And these very forms come of the trial's made-up papers, so that they prove little of real ones.
- it would spare: at most 10 of 10 here if all six kinds were listed (1: a16, a19; 3: a29, a67; 4: a10, a30; 5: a34; 6: a64; a17 needs 1 and 2, a42 needs 3 and 4).
- Recommendation: leave the check as it is, since the line now stands apart.

## (b) A word on why
A quote of the program's own can fail for one reason alone (`quotingFails`, "rests_on_nothing"): what stands about it in its paper may turn it. So one code is enough: `around`, "What stands around this in the paper may change what it says. Read it there." It stands where the sentence failed, and failed or had nothing with the next one too. Where the sentence is a question or a row of a table, its own word already says why, and it gets that one alone. With the next line, `with_next` is the word.
In every state: whoever may no longer see all that the run read had no notes at all, so that a held-back sentence stood bare. `{ withheld: true }` now keeps the notes of the sentences that are left, at their new places. A note is made of its own paper's page alone, and a sentence whose page isn't readable goes with its note, so nothing tells of what was left out.
Touches: contract and src/without.ts of slice/answer-check, exchange.ts, edge/words, ui/ai searched.ts and conversation.ts.

## (c) When days are counted
`ABOUT_TIME` took any "when", "date", "day", "before", "due": in the trial 10 counts were shown, 5 of them for "when" or "by when" (a05, a17, a24, a30, a41), which ask for a day. It missed "within the time that its contract allows" (a34), "how much time", "how soon", "how quickly". Now src/asks-how-long.ts says yes to a length of time, and to whether something was in time, late, due or within a term; the 5 go, and the other 5 stay (a13, a16, a33, a42, a50), read by hand. What it takes and what not stands in its head. Touches found/ai-jobs alone; no word told to an AI, so its version stays.
