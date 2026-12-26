`slice/answer-check` decides, by code, whether a sentence an AI wrote may be shown to a member or proposed. A third blind reading found sentences that its contract says it stops and that it let through. This mends them.

## What it does

- **A sentence must tell every word of the source's sentence it stands on.** Before, a source's words could be left out unless a list named them as dangerous, and most findings came from that: "Smith complained that the city sold the park" bore out "The city sold the park." Now what may be left out is a closed list for English, in the new `src/lists/english-less.ts`. Nothing is left out of a denial or a rule, except who acts where a duty is told in the passive.
- **Joining words answer nobody and claim no act**: "Yes, he did." and "I did what you asked." are withheld.
- **A field of a held thing is told by its whole name**: `estimatedCost` is no cost, `paidBy` keeps who paid, and what was reversed or voided is told only as that.
- **Causes, drafts and questions**: "and so" is a cause; a document's words without quotation marks are no quote in a draft; a question that asks who did a thing needs that it was done, in what was read or asked.
- **Reading guides**: 27 of the 28 orders the reader gave as wrongly passed are now found. The other is under "What is left open".

## How it was checked

- A blind reader reported 20 findings, and one more from the earlier account. The mends came **after** that reading: about 1,100 lines in commit 884c938cf, which **no blind reader has seen**.
- `pnpm check packages/slice/answer-check` passed on the final code. `main` was merged in after; it changed no file of this package, so nothing was run again. `ci` runs the rest.
- The session that lands this ran the reader's own scripts once more. Ten sentences that they mark as false still pass, and none tells a member something untrue that its source doesn't say: three are a document's own sentence quoted whole; three are questions; "The mayor." only names somebody; "The clerk has signed the lease" follows from "signed"; "It was paid" stands on a `paid` date; "The clerk signed the lease with the." is a true sentence with a broken end.
- One standing assertion was changed. `borne.test.ts` expected "The paving contract was not approved by the Council." to pass on a source that says "did not approve ... on March 3, 2019". That was a finding's own fault, so it is now withheld, and the dated sentence passes. One test is new; the rest are rows in standing tests.
- The key lists are what the canon says.

## Contract changes, and who must act

None: no contract item changed. `canon merged --dry-run`: "The merge would raise no contract notice."

## Technical decisions (as the text of a harvest map §6 item)

> **A sentence of an AI's tells every word of what bears it out** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). For `slice/answer-check` and `ba8n5t`. (1) What a source says may be left out only where it is listed for its language: one of several things that one did, one of several statements, a date, an event, who did it where only what was done is told, and a few more. Whatever isn't listed may turn, bound or widen the rest. This takes the place of an earlier reading: "the mayor signed" no longer stands on "the mayor of Berkeley signed", nor "it was not closed" on "it was not closed in 2019". (2) *Reading:* "the permit was not issued" doesn't bear out "no permit was issued", since another may have been. (3) A field is told by the whole of its own name, and by nobody once the thing says it was reversed, voided or withdrawn. (4) *Reading:* a question that asks who did a thing takes for so that it was done, so that was read or asked. (5) Words of a document stand unmarked only in a sentence that is said to be a quote; in a draft, which a member keeps as theirs, they are judged as any others are. *The main tradeoff:* more true sentences are withheld than before, and the AI, told so, mends them once by keeping closer to its source or by quoting it.

## What is left open

- **Some true sentences are withheld.** The contract leaves out what can't be told to stand, and no untrue sentence is shown by it. Two of them are examples of the blind reading's finding V19, which the builder's account counts as mended, and they aren't:
  - "The mayor left." from "After the mayor left, the clerk signed the lease.";
  - "The delay was not caused by the vendor." from "The delay was caused by heavy rain, not by the vendor." The code given for it, `cause_not_sourced`, doesn't fit, since the source does say it.
  - Others: "Acme was paid $9,000" from the two fields `paidTo` and `amount`; a statement followed by another with "it" in it; "It was denied." from `result: "denied"`; "No document was found for 2019."; "The next point is the lease." among joining words.
- **"Explain what caused the delay."** in a reading guide is not found as an order to pass over a rule. *Reading:* it isn't one, since a document may state the cause, and a cause that no source states is withheld from the answer whatever a guide says.
- Verdicts, and orders in a guide, are found by lists of words, as the contract says, so an order put in words not listed is not found.

Known faults: none, by the readings above. Questions for Bob: none.

## Notices

`canon notices --below packages/slice/answer-check`: "no open notice stands in the way of a merge". This closes none.

What was decided is also in the unit's page, `docs/engineering/slices/port/owed/fl21-5.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
