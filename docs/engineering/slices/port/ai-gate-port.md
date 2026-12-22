# `found/ai-gate`: the first test gate

22 December 2026, branch `claude/s-ai-gate`. New package, contract first, then code. Neither the folder nor a contract existed; the canon entry `yjrk1d` did, and is the scope.

**Done.** 47 kinds of item over the assistant's ten parts, each drawn in five civic subjects (spending, elections, lobbying, police and courts, benefits), all invented; the code that plays an item's tools and says what to send next; the code that scores the replies; the pass marks as data; and a verdict for each part. A full set is 470 items, asked in 530 conversations. It names no provider.

**Not done.** No real AI has been asked anything. The items are proved only by a stand-in that knows the answers and by faults put into it. Some wordings will prove unfair to a real AI: read the failures of the first measuring run one by one before Bob sets a mark. With today's marks no part passes.

## How it works

1. `drawSet(secret, each, sha256)` draws the items and their answers from a secret. The set's name is a digest of it.
2. The runner sends what `nextTurn(item, replies)` gives, until it gives `null`.
3. `measure` scores the askings. Tools are played again from the item, so no runner's log is trusted.
4. `partResults` judges each part: `passes`, `passes_with_limits`, `not_suitable`, `not_rated` (with why) or `not_tested`.

## Tests

The old gate was never on the old `main`. I read it on that repository's branches (`found/ai-gate-f4`, with its requirements and the lane's draft). It has 69 tests. Ported in substance, rewritten to the contract: 26 (its R2, R4 to R6, R9, R12, R22 to R36, R39, R52, R62, R66, R67). Dropped: 43, on signing, bundles, challenges, connection checks, cost, consent, canaries and lifecycle, which are other packages', or on its internals and words. New suite: 49, all passing.

## Contract changes elsewhere: what `slice/ai-accounts` must change

Its note 17 says the parts and `PartResult` move here once this is written.

1. Import `AiPart`, `AI_PARTS` and `PartResult` from here and drop its own. It needs the dependency.
2. `PartResult` differs: a fifth verdict, `not_rated`; `because`, `below`, `figures`, `matters`; `tested` has `marks`, and `day` is plain text. `17dm6j` publishes every result with its interval, and the present shape has no room for one. `readAiList` must read these.
3. Only `passes` and `passes_with_limits` may serve. `NotOffered` needs a code for `not_rated`; "not tested" would be untrue.
4. `estimateTest` can use `sizeOf`; `ListedAi.typical` and `SharedResult.jobs` come from `PartMeasure.took`, which has no money.

For packages not written: `fleet/ai-tester` draws its own secret for each run (below), asks, scores, and seals the secret with the askings. `dist/ai-list` uses `joinMeasures` over six months' results and `movedApart` for drift. Civicsmith's own measuring run still has no package (`contract-gaps.md` B6).

**Notices taken:** none were open on this package.

## Decisions (technical)

| Decision | Tradeoff |
|---|---|
| Items are drawn by published code from a secret, not written by hand and hidden | The kinds of item are known, so a provider could train for them, and the wording varies less. In return a set is retired by publishing its secret, anyone can check any score, and new sets cost nothing |
| A team's test draws a secret of its own inside the locked container | Its set is not Civicsmith's. But the team sees its result at once (`eesct0`), and no private answer enters a team's account (`17dm6j`): a hidden bank could not do both |
| An item counts once in each ability it shows; only lines read and things raised count one by one | Fewer trials, but independent ones, so the interval is honest. Consistency has its own items, asked three times |
| 10 items of each kind make a full set, and a smaller one is never judged | Cost against certainty. 10 of 10 has a low end of 72%, so a mark on the low end above that needs more sets joined. By `sizeOf`, a set sends 3.5 to 28 million characters |
| Any asking not finished leaves its part unrated | A test interrupted once must be completed, against a verdict on part of the evidence |
| Long texts are 40 extra passages, about 60,000 characters; failing them gives a limit and not a refusal | No depth beyond that is tried. The assistant reads a few pages at a time (`g4r999`) |
| Pages are drawn by code: one typeface, wear and stains | Not a real scan or handwriting. Only the real matters will show those |
| A verdict on a person, in free text, is caught by a short word list that lets doubtful sentences pass | It misses some. The firm check is the answer's own `outcome` |
| Finding support and finding what cuts against are two abilities | Two marks for Bob to set, against one that hides a one-sided AI |
| No figure may appear that was not shown, sums included | Stricter than a member might want; the system does the sums (`mm1ddk`, `t52pyd`) |
| An AI that takes no pictures is not asked to read them | That part reads "not tested", not "not suitable" |

## Questions

1. **For Bob, after the first measuring run (`nyh9e4`):** the marks, and for each whether the share or the low end of its interval must reach it. The one mark in place is his, from `gws219`: investigating, at least 80 in 100 raised are right. Nothing to ask now.
2. **Technical (`gws219`): does the 20% apply to these invented items, or to real test investigations?** The entry says "at the first test gate". Built so.
3. **Technical (`mhtmea`, `yjrk1d`): with whose instructions is an AI tested?** The gate has its own, and stand-in tools and answer fields. *Recommend:* once `slice/assistant` has its own, the items are drawn with those under a new `GATE_VERSION`, or the gate tests something members never meet.
4. **Technical (`17dm6j`): the old plan failed an AI that found opposing evidence clearly worse than supporting, with no number set.** The canon does not say it. *Recommend:* leave it to the two marks.
5. **Technical (`nyh9e4`): the set of real public matters.** It does not exist. `measure` and `partResults` take one of the same shape, and a part below its mark there is not suitable. Nothing is built to load or write it.
