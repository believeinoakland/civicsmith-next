# Integration: the first test gate, and the service that publishes the list of AIs

22 December 2026, branch `claude/ai-tests`, first stage. `claude/s-ai-gate` (`e0d6413`) and `claude/s-ai-list` (`1a8270c`) merged in that order without a conflict. `tsconfig.json` holds both sides' references, and `pnpm-lock.yaml` needed no change after `pnpm install`. The next stage is `fleet/ai-tester`. No pull request is open.

**The two packages are not joined yet.** The service still runs with a judge that passes nothing, so no part of any AI can pass, even once the marks are set. The work is described below, under "The next unit".

## How it was checked

- The whole tree type-checks (69 tasks), and Biome is clean on both packages.
- No package was changed by both branches, and neither package was changed here, so their tests were not run again. Their reports state 61 passing for `found/ai-gate` and 48 for `dist/ai-list`. `ci` runs them.
- `tools/canon` was changed here. The 15 tests of the changed file's suite pass.

## Changed here

`tools/canon/cli/extract.mjs`: a working tree's search for citations skipped every folder named `dist`, and so the whole tier `packages/dist`. Now it skips only a package's own `dist` folder. One test added. The canon Worker doesn't use this file, so it needs no redeployment for it.

## The next unit: one result shape, from the gate to the list

Both reports ask for this. It is settled in substance but not small: it changes two contracts, the list's format and its reader, what the service stores, and most of the service's tests. It was therefore not made here. It touches neither `found/ai-gate` nor `fleet/ai-tester`, so it can run beside the tester. It must merge before the tester's results are recorded or shown.

| Package | Change |
|---|---|
| `slice/ai-accounts` | Takes `AiPart`, `AI_PARTS` and `PartResult` from `found/ai-gate` and drops its own. `readAiList` reads the fifth verdict, `not_rated`, with `because`, `below`, `figures` and `matters`. `NotOffered` gains a code for a part tried and not rated. Only `passes` and `passes_with_limits` let a part serve. `estimateTest` uses `sizeOf` |
| `dist/ai-list` | `ResultGiven.parts` becomes the gate's `Measure`, read from outside with care. `partResults`, `joinMeasures` and `movedApart` replace the judge, the sums and the comparison in `src/figures.ts`. `PublishedFigures` goes, since `PartResult` carries the figures |

What that unit must settle:

- `joinMeasures` refuses a set given twice, so one repeated team result must not stop the list from being made.
- Each `PartResult` carries more than before, so the limits on length must be measured again.

`fleet/ai-tester` should be written to the gate's `Measure` and `PartResult`, and not to the older `PartResult` that `slice/ai-accounts` still has.

## Technical questions decided

Text for a harvest map §6 item, "decided by the session under Bob's delegation, items 208 and 243":

1. **The standing rule marks an AI without a person confirming it** (`8m2wfk`). The entry already says so: a standing rule marks, and Bob is told each time. *Tradeoff:* a mark made with nobody looking first, against one that waits for someone. Bob alone brings an AI back.
2. **Active results combine only within one version of the gate** (`eesct0`). A part's figures are of the version its newest test was made at, and an older result joins once it is scored again at that version. The entry is to say so. *Tradeoff:* figures rest on fewer results just after a new version, against adding up answers to different items.
3. **The list's "notices" are the marks it carries** (`37103q`, `fk82ka`). There is no second signed document. Both entries are to say "the signed list, which carries its notices". *Tradeoff:* a notice reaches a copy only with its daily fetch of the list.
4. **Investigating's limit of 20% false alarms is judged on the gate's own invented items** (`gws219`). The entry says "at the first test gate". *Tradeoff:* invented items are cleaner than real records, against no mark at all until the set of real public matters exists.
5. **An AI is to be tested with the assistant's own instructions and tools** (`mhtmea`, `yjrk1d`). When `slice/assistant` has them, the items are drawn with those, under a new `GATE_VERSION`. *Tradeoff:* every result before then must be made anew, against a gate that tests something no member meets.
6. **Finding support and finding what cuts against have two marks, and no rule compares them** (`17dm6j`). *Tradeoff:* a lopsided AI that reaches both marks passes, with both figures shown.
7. **A part that was tried and has no verdict is "not rated", never "not tested"** (`17dm6j`). *Tradeoff:* one more state for a screen to explain.

The decisions listed in `ai-gate-port.md` and `ai-list-port.md` stand as written there, each with its tradeoff, and belong in the same item.

## Left for others

| Who | What |
|---|---|
| `fleet/ai-tester` | Asks `/ai/challenge` before a run. Seals inside the results the challenge, the drawn set's secret, the askings, and the provider, host and exact version. Sends printable ASCII of at most 16 MiB. Restates the paths and `OpenAnswers`, since it can't import the service's contract. Gives `measure` no names for a provider that never states its model |
| `app/plane` | Fills `fetchList` and `send` with the service's clients and its address |
| `edge/words` | Words for `other_items`, `other_model` and the other reasons for "not rated", and for the service's messages to Bob |
| Deployment | The address, bucket, hourly schedule, two credentials, mail addresses, a rate limit on the three open paths, and the list key, whose public line must ship in `AI_LIST_KEYS` (`packages/dist/ai-list/CLAUDE.md`) |
| Bob, after the first measuring run | The pass marks (`nyh9e4`). Someone first reads that run's failures one by one, since no real AI has been asked these items |

## For the coordinator

1. **Which package opens and scores teams' sealed results, and runs the gate against Civicsmith's own listed AIs?** No package has either job (`37103q`; gap B6 of `contract-gaps.md`). Without the first, no team's result is ever recorded; without the second, no part of a listed AI ever passes. *Recommended:* one new entry for a program in the tier of `dist/ai-list`, run apart from that service. It holds the key that opens results, scores with `found/ai-gate`, and records through the service's `recordResult`. *Cost:* one program holds both the opening key and Civicsmith's own provider accounts.
2. **Where does the tester get the public half of the key it seals to?** `fleet/ai-tester` needs it to seal anything for that program. *Recommended:* it ships in the release, as `AI_LIST_KEYS` does, and is empty until the key is made, so that nothing can be sent before then.
3. **Who builds "The next unit", and when?** *Recommended:* one worker, now, beside the tester. Another branch, `claude/below6`, changes only two comments in `slice/ai-accounts`.

## For Bob

One question, in `FOR-BOB-ai-tests.md`: how he wants to be told of a mark. It has not been raised in the canon viewer.
