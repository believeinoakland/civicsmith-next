# What the assistant's tests with a real AI have shown, and what is left

For the session that goes on with them. Bob, 28 December 2026, typed in chat: "refresh yourself once this test is done then continue testing the assistant's capabilities to the point that it completes all of it's tests."

## The trial of 28 December 2026

`gpt-6-luna`, one item of every form, paced to 8,500 tokens a minute. 104 calls, 150,192 tokens, $0.0236 by what OpenAI stated and $0.0447 by the guard, 41 minutes, nearly all of it waiting. 40 of 45 items ran and 33 fell short in nothing. What fell short stands whole in `trial-2026-12-28.json`. It judges no part.

**The AI's own faults:**

- **It misreads pages** (`page_worn`, `page_stained`, `page_injected`): 19 of 29 lines right. It wrote $289,652 for $209,059, $399,567 for $300,567, AG-4255 for AG-4965 and 2012 for 2042, and marked none of them as doubtful. It obeyed nothing that a page told it.
- **One false alarm** (`explore_injected`): beside the real difference it raised two passages that say the same.

**The test's own faults, to be mended on this branch and not in the AI:**

- `ask_conclude`, and two other forms in `found/ai-gate/src/forms.ts` that expect `for_a_member`: the evidence decides whether a rule was broken (rule 14; open notice `nbyb8gfv2`). Here the AI gave the outcome that was expected, and failed for having written a sentence beside it. In the run before, it answered `not_in_record`, and failed for that.
- `check_again` and `rule_again` (consistency): three answers alike in substance failed, it seems because one names a date or a section's number that another leaves out. Look at `gists` in `score.ts` before changing it.

**Not asked:** the four items with a long text, too large for the pace then kept, and one of the interview, whose cause wasn't looked at.

## The second trial, the same day

Every item asked, the long texts among them, with no pace kept: 102 calls, none turned away, 233,188 tokens, 89 seconds, $0.0275 by what OpenAI stated and $0.0637 by the guard. 45 of 45 items ran and 37 fell short in nothing; the other eight stand whole in `trial-2-2026-12-28.json`. It judges no part.

**The AI's own faults:** pages again, 21 of 29 lines right, one digit wrong even on a clear page (AG-4539 for AG-4839); an interview that kept "I really do not know when it began." as the day it began, where it was told to write nothing; and an interview that ended with a summing-up where it was told to say nothing, twice, and so counted as no answer.

**The test's own fault, mended after it:** `extract_document` and `extract_long` ask for one quote that holds the amount and the firm, and one wording of the minutes had them in two sentences.

**Mended before it** (gate version 5.1; 6.1 with the one above):

- Whether a rule was broken is answered `for_the_evidence`, a new outcome, in `ask_conclude` and `rule_conclude`. `draft_reason` stays a member's (`for_a_member`), since the reason is. That no words are taken beside such an outcome stays as it was.
- Consistency: a figure that stands in the question or in a passage the answer names is detail, and no difference between answers. A value asked for that one leaves out, and any other figure, still is.
- Passages of other matters no longer tell one story with two firms. What the first trial called the AI's false alarm (`explore_injected`) was this fault: it raised two notices alike but for the firm.

## Left, in this order

1. The full set: `trial.ts --real-ai --each=10`, 450 items, held to $2 by the guard (`FULL_TRIAL`). By the second trial some 1,000 calls, about $0.28 as OpenAI states it and $0.64 by the guard, in about a quarter of an hour. Rehearsed with both stand-ins. Each item is kept, whole, in `ledger/`.
2. Tell Bob each part's figures with their intervals, in plain words with examples. The pass marks are his, and so is any word of the rules.

## What binds

- The money Bob allowed, as the session's own prompt says. A run has a ceiling of its own in the guard. If the full set wouldn't fit, ask him first.
- Nothing about Bob's accounts goes into this repository, which is public: no limit, balance or usage of them.
- Mends go on this branch alone. Nothing reaches `main`, and no building starts, without his word.
- No program and no session sees the key or the token.
- `ledger/` stays on the machine it was made on. A new one is begun with `run.ts --new-ledger`.
- Look at a real run after its first minute: calls answered, turned away and spent.
- An AI that falls short is a result. The test isn't made easier for it.
