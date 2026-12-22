# Integration: the first test gate, the program that runs it, and the service that publishes the list of AIs

22 December 2026, branch `claude/ai-tests`, in two stages. **First stage:** `claude/s-ai-gate` (`e0d6413`) and `claude/s-ai-list` (`1a8270c`) merged in that order without a conflict. `tsconfig.json` holds both sides' references, and `pnpm-lock.yaml` needed no change after `pnpm install`.

**Second stage:** `claude/s-ai-tester` (`fd23444`) merged without a conflict, then `origin/main` (`46b1150`, which brings `fleet/browser`). Two conflicts, in `tsconfig.json` and `pnpm-lock.yaml`: each side had added a package at the same place, and both are kept.

**Nothing here has met a real AI.** No AI was asked, no container image was built, nothing is deployed, and no list was signed with a real key.

**The gate and the service are not joined yet.** The service still runs with a judge that passes nothing, so no part of any AI can pass, even once the marks are set. The work is described below, under "The next unit".

## How it was checked

- The whole tree type-checks after both stages and the merge of main (76 tasks), and Biome is clean on the three packages and on what was changed here.
- No package was changed by two of the branches, and none of the three was changed here, so their tests were not run again. Their reports state 61 passing for `found/ai-gate`, 48 for `dist/ai-list`, and 72 in Node and 4 in workerd for `fleet/ai-tester`. `ci` runs them.
- No contract notice is open on any of the three packages.
- `tools/canon` was changed here. The 15 tests of the changed file's suite pass.

## Changed here

`tools/canon/cli/extract.mjs`: a working tree's search for citations skipped every folder named `dist`, and so the whole tier `packages/dist`. Now it skips only a package's own `dist` folder. One test added. The canon Worker doesn't use this file, so it needs no redeployment for it.

## The next unit: one result shape, from the gate to the list

Both reports ask for this. It is settled in substance but not small: it changes two contracts, the list's format and its reader, what the service stores, and most of the service's tests. It was therefore not made here. It touches neither `found/ai-gate` nor `fleet/ai-tester`. It must merge before the tester's results are recorded or shown.

| Package | Change |
|---|---|
| `slice/ai-accounts` | Takes `AiPart`, `AI_PARTS` and `PartResult` from `found/ai-gate` and drops its own. `readAiList` reads the fifth verdict, `not_rated`, with `because`, `below`, `figures` and `matters`. `NotOffered` gains a code for a part tried and not rated. Only `passes` and `passes_with_limits` let a part serve. `estimateTest` uses `sizeOf` |
| `dist/ai-list` | `ResultGiven.parts` becomes the gate's `Measure`, read from outside with care. `partResults`, `joinMeasures` and `movedApart` replace the judge, the sums and the comparison in `src/figures.ts`. `PublishedFigures` goes, since `PartResult` carries the figures |

The same unit takes the tester's contract into `slice/ai-accounts`, since both change the same types. The full list is in `ai-tester-port.md`, under "What `slice/ai-accounts` must change" and "Contract changes". In short:

- `AiTester` takes the tester's shapes: four more refusals and `start_unknown` at the start, the state `unreachable`, what a failed test spent and why, and `disclosure` in every state. `readTest` must not fail a test that is only out of reach.
- `startTest` refuses an AI whose prices are not stated, before it asks for the password.
- `sealed` and `holds` are kept outside the row, which holds 2 MB at most.
- Whether the team is to be named is asked before the test, not when the results are sent.

What that unit must settle:

- `joinMeasures` refuses a set given twice, so one repeated team result must not stop the list from being made.
- Each `PartResult` carries more than before, so the limits on length must be measured again.

## Technical questions decided

Text for a harvest map §6 item, "decided by the session under Bob's delegation, items 208 and 243":

1. **The standing rule marks an AI without a person confirming it** (`8m2wfk`). The entry already says so: a standing rule marks, and Bob is told each time. *Tradeoff:* a mark made with nobody looking first, against one that waits for someone. Bob alone brings an AI back.
2. **Active results combine only within one version of the gate** (`eesct0`). A part's figures are of the version its newest test was made at, and an older result joins once it is scored again at that version. The entry is to say so. *Tradeoff:* figures rest on fewer results just after a new version, against adding up answers to different items.
3. **The list's "notices" are the marks it carries** (`37103q`, `fk82ka`). There is no second signed document. Both entries are to say "the signed list, which carries its notices". *Tradeoff:* a notice reaches a copy only with its daily fetch of the list.
4. **Investigating's limit of 20% false alarms is judged on the gate's own invented items** (`gws219`). The entry says "at the first test gate". *Tradeoff:* invented items are cleaner than real records, against no mark at all until the set of real public matters exists.
5. **An AI is to be tested with the assistant's own instructions and tools** (`mhtmea`, `yjrk1d`). When `slice/assistant` has them, the items are drawn with those, under a new `GATE_VERSION`. *Tradeoff:* every result before then must be made anew, against a gate that tests something no member meets.
6. **Finding support and finding what cuts against have two marks, and no rule compares them** (`17dm6j`). *Tradeoff:* a lopsided AI that reaches both marks passes, with both figures shown.
7. **A part that was tried and has no verdict is "not rated", never "not tested"** (`17dm6j`). *Tradeoff:* one more state for a screen to explain.
8. **An administrator states an AI's prices before it is tested, and zero for one that costs nothing** (`jg6v82`, `qg3bg3`). The entry already puts the cost and a spend ceiling first, and no ceiling in money can be kept without prices. `ai-tester-port.md` listed this for Bob; the canon settles it. *Tradeoff:* one more thing to look up before a test, against a test that could overspend.
9. **The first statement made to an AI under test stands as drafted, one for a team's key and one for Civicsmith's own** (`pc2n6f`; `DISCLOSURE` in `packages/fleet/ai-tester/container/run.ts`). Bob ruled what it must say, and each says that and nothing more. `ai-tester-port.md` listed the words for Bob; he may change them at any time. *Tradeoff:* words he has not read go to a provider's AI once a test is run.
10. **A key pasted for a test is to go from the browser to the tester by a route of its own, and not through the main program** (`mwzw51`, item 332; `6444ny`). Bob's ruling that Civicsmith's software never has access to a token leaves no room for the main program to pass it on. Today the contract's `start` takes the key, so **no installed site may offer this test until that route exists**. It is built with `fleet/keyholder`, which needs the same route for pasted keys. *Tradeoff:* the test waits for that route, against a key that passes through the main program's memory.
11. **The tester serves Civicsmith's own runs as well as a team's** (`6444ny`, `sppjdb`). Both entries speak only of a team's test of an AI that is not listed, and are to add: "Civicsmith starts the same program on its own account to test a listed AI." *Tradeoff:* one program with two uses, against two that could score differently.
12. **The public half of the key that results are sealed to is configuration, `RESULTS_KEY`; with none, a test runs unsealed and its result can't be sent** (`37103q`). *Tradeoff:* a team that tests before the key exists can never send that result.

The decisions listed in `ai-gate-port.md`, `ai-list-port.md` and `ai-tester-port.md` stand as written there, each with its tradeoff, and belong in the same item.

## Left for others

| Who | What |
|---|---|
| `fleet/keyholder` | The route by which a browser hands over a pasted key, for the tester too (decision 10) |
| `fleet/agent` | Owns the three adapters once it is written |
| `app/plane` | Fills `fetchList` and `send` with the service's clients and its address; binds the tester and fills `reach.tester` with `aiTester(binding)` |
| `edge/words` | Words for `other_items`, `other_model` and the other reasons for "not rated", and for the service's messages to Bob |
| Deployment | The address, bucket, hourly schedule, two credentials, mail addresses, a rate limit on the three open paths, and the list key, whose public line must ship in `AI_LIST_KEYS` (`packages/dist/ai-list/CLAUDE.md`) |
| Bob, after the first measuring run | The pass marks (`nyh9e4`). Someone first reads that run's failures one by one, since no real AI has been asked these items |

## Not proved without a live account or platform

- That a container with no internet reaches an allowed host through the tester's Worker, and that its image trusts the platform's certificate.
- Each adapter against its provider: they follow the documented forms only.
- That a test of hours outlives the platform's moves. A container lost loses its test, and what it spent.

## For the coordinator

1. **Which package opens and scores teams' sealed results, and runs the gate against Civicsmith's own listed AIs?** No package has either job (`37103q`; gap B6 of `contract-gaps.md`). Without the first, no team's result is ever recorded; without the second, no part of a listed AI ever passes. *Recommended:* one new entry for a program in the tier of `dist/ai-list`, run apart from that service. It holds the private half of `RESULTS_KEY`, scores with `found/ai-gate`, and records through the service's `recordResult`. *Cost:* one program holds both the opening key and Civicsmith's own provider accounts.
2. **Who builds "The next unit", and when?** *Recommended:* one worker, now.

## For Bob

One question, in `FOR-BOB-ai-tests.md`: how he wants to be told of a mark. It has not been raised in the canon viewer. Decisions 8 and 9 were listed for him in `ai-tester-port.md` and are only to be told to him.
