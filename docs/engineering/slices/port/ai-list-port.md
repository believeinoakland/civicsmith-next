# `dist/ai-list`: port report

22 December 2026, branch `claude/s-ai-list`. **The package did not exist** on any branch (no `contract.ts`, no `CLAUDE.md`), so its contract is written here too, from `fk82ka` and the five entries it implements. It type-checks, its tests pass and Biome is clean. No list has been signed with a real key, nothing is deployed, and no account or token was used.

## What was done

A Worker on Civicsmith's own account. `GET /ai/list` answers the signed list from the file store, without touching the rest. `/ai/results`, `/ai/counts` and `/ai/challenge` take what teams and testers send; `/ai/acts/…` takes the acts of Bob and of a keeper, by two credentials. The service signs with the list key it is configured with (`t1np75`), numbers, serves, applies the standing rule hourly, and mails Bob each mark he did not make. The contract holds the callers' clients (`listSource` and `sendToService` fill `slice/ai-accounts`' own types), the challenge, and the acts.

**Tests.** The old lane had a draft and no code or tests: 0 kept, 0 dropped, 32 added: 29 over the service and 2 over the Worker's entry, in workerd through the contract's clients, and 1 for signing, in Node. Signing is checked against the real `ssh-keygen`; that test is skipped where a machine lacks it. **Notices taken:** none were open.

## Not working until something else lands

1. **No AI passes any part.** `worker.ts` is given the judge `noMarksSet`. When `found/ai-gate` merges, its `partResults`, `joinMeasures` and `movedApart` replace `figures.ts`' judge, sums and comparison, and `ResultGiven.parts` becomes its `Measure`, which also says what was unfinished. Read from its unmerged draft; its rule that two versions are never joined is already kept here.
2. **No copy accepts a list** until Bob makes the list key, it is set as `LIST_KEY`, and its public line ships in `AI_LIST_KEYS`. The act `state` shows the line and whether it is shipped.
3. **Deployment**, all the coordinator's or Bob's: the address, bucket, schedule, two credentials, Bob's mail address, and a rate limit on the three open paths (`CLAUDE.md` lists them).

## What others must change

- **`slice/ai-accounts`** (being changed on `claude/s-ai-routes`): add `figures` to `SharedResult` (this list already carries it, and today's reader passes over it), so members see each result's interval (`17dm6j`); and a word for "tested, not rated". Today such a part says `not_tested` with a test's day beside it, which reads as a contradiction.
- **`fleet/ai-tester`**: ask `/ai/challenge` before a run and seal the challenge inside the results; results must be plain ASCII text of at most 16 MiB. It cannot import this contract, so it restates the paths.
- **`app/plane`**: fill `fetchList` and `send` with this contract's clients and the service's address.
- **`tools/canon/cli/extract.mjs`**: `SKIP_DIR` skips any folder named `dist`, so on a working tree it never indexes the tier `packages/dist`. Not changed here. Reading a commit is not affected.
- **`.gitignore`** (changed here): `dist/` hid the whole tier from git; `!/packages/dist/` brings it back.

## Contract changes

None to any existing contract. This contract is new and nothing uses it.

## Decisions, each with its tradeoff

1. **Bob's credential and a keeper's are apart**; only his admits an AI or brings back an AI or a plan. *Tradeoff:* two secrets, against a rule kept by habit.
2. **He admits an exact version.** A new version is a new AI, and an admitted AI is never dropped, only marked. *Tradeoff:* one decision of his for each version.
3. **Parts' results, typical costs and standings are worked out, never typed in.** *Tradeoff:* Civicsmith's own runs must be recorded here before a part can pass.
4. **Notices travel as standings inside a newly signed list**, with no second signed document. *Tradeoff:* a mark waits for a copy's daily fetch, as a notice would.
5. **The rule acts alone on** an announced end (`watch`, then `retired` on the day), a failed re-test (`watch`; `lapsed` where no part passes), another model answering Civicsmith's own test, and team figures whose 95% interval lies apart from Civicsmith's (both `watch`). *Tradeoff:* a mark with nobody looking first, against one that waits for someone.
6. **Counts move nothing**; the keeper reads them and may mark. *Tradeoff:* slower, but anyone can post counts, and could otherwise mark a rival's AI.
7. **A result needs a challenge this service gave, used once, within 30 days.** Giving one writes nothing. *Tradeoff:* one more call for the tester, against made-up or repeated results.
8. **Sealed results are kept while their result counts (six months), then removed.** *Tradeoff:* none can be scored again later.
9. **At most 1,000 sealed results wait**; past that they are refused. *Tradeoff:* a flood could shut out honest teams until some are opened or discarded; the rate limit is the first guard.
10. **A list too long for a copy** (which takes 1.9 million characters) leaves out the AIs longest untested and says how many, so a mark is never held back. *Tradeoff:* `eesct0` says every AI tested is shown; past some hundreds that needs a page of its own.
11. **Numbers follow the clock**, so a service set up afresh still outnumbers its old lists. **An empty list is never published**, since it would replace the shipped one.
12. **A name is given only where the scorer says the sealed results agree to it**, and `withdrawName` removes it. Grades are `reported` (a team's) and `confirmed` (Civicsmith's own).

## Questions

- **For Bob, `8m2wfk`:** how does he want to be told of a mark? *Followed meanwhile:* an e-mail for each; unsent ones wait. The address is his to give.
- **For Bob, `8m2wfk`:** may the rule mark an AI by itself (decision 5), or does a person confirm first? *Recommended and followed:* by itself, since his ruling calls it a standing rule and he is told each time.
- **Technical, `eesct0`:** do active results of different versions of the test combine? The entry says "the active results are combined"; the gate's draft says never. *Followed:* the newest version's only, older ones once scored again. The entry should say so.
- **Technical, `37103q`:** who runs the opening and scoring "apart from it", and holds the key that opens? No package has that work. *Recommended:* an entry for it beside `found/ai-gate`; without it no team's result is ever recorded.
