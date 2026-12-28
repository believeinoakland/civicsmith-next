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

**Not asked:** the four items with a long text, too large for the limit then in force, and one of the interview, whose cause wasn't looked at.

## Left, in this order

1. OpenAI's limit on the project has risen since (2,000,000 tokens and 5,000 calls a minute, asked at the end of this session): run without `--pace`.
2. Mend the test's faults, with a new `GATE_VERSION`; rehearse with both stand-ins; then a second trial, which asks the long texts too.
3. The full set, `EACH` at 10: 450 items. By this trial some 1,000 calls and $0.25 to $0.60, about twice that by the guard, so `TRIAL` must be set for it. Keep what each item came to, and not only what fell short.
4. Tell Bob each part's figures with their intervals, in plain words with examples. The pass marks are his, and so is any word of the rules.

## What binds

- Everything within Bob's hard limit of $5 at OpenAI, of which his page showed $0.01 before this trial. A run has a ceiling of its own in the guard. If the full set wouldn't fit, ask him first.
- Mends go on this branch alone. Nothing reaches `main`, and no building starts, without his word.
- The key is at Cloudflare under the alias `first-tests`, gateway `default`; the token is a network secret of the environment. No program and no session sees either.
- `ledger/` stays on the machine it was made on. A new one is begun with `run.ts --new-ledger`.
- Look at a real run after its first minute: calls answered, turned away and spent.
- An AI that falls short is a result. The test isn't made easier for it.
