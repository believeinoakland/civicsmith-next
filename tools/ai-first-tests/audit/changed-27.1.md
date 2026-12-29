# What version 27.1 changed

Bob settled on 29 December 2026 whether an AI may count days (harvest map item 1128): it needn't, since a function does that for it. The rule "Do no sums yourself" stays as it is, and the function's answer isn't the AI's sum.

**The function.** `count_days` (`src/count.ts` of `found/ai-gate`) takes a day and a number of days, and gives the day that they lead to; or two days, and gives how many lie between. It counts calendar days, or business days without the holidays given. It counts as `found/civil-time` does: the day counted from is left out, the last day is counted, and a last day on a weekend isn't moved. It is offered in four tests and in no other, so no other item is drawn or asked otherwise.

**What an answer owes.** A field `counted` holds each count the answer rests on, as the function gave it. A count that the function didn't give fails, also one that is right; so does a right answer without the count that shows it. Any true way to count counts: to the last day, between the two days, or back from the later one.

| Test | What fails now | What the question now says |
|---|---|---|
| `check_plan` | A route whose time has run out, proposed as open. The time is over by a week or more. A route given without its count | Count nothing yourself; give the count for each route that has a time |

New on real papers and real laws, ten items each, with invented matters: `real_norm` (job 25), a rule beside a record; `real_clocks` (job 27), the clocks that a law starts; `plan_routes` (job 26), the ways left open after a refusal.

**Proof.** The good stand-in passes 10 of 10 of each and the poor one none. At least ten kinds of wrong answer were tried on every item they fit. All failed but one: in one item of `plan_routes` the quote for one of two ways that stand in like sentences can be left out.

**Left to a reader** (`FORMS` in `papers.ts`): a quote longer than its sentence, and a quote missing for one of two ways that the law opens in like words.

Nothing that failed passes. The check of tools ("reads the passages its answer rests on") is made only where a tool reads passages.
