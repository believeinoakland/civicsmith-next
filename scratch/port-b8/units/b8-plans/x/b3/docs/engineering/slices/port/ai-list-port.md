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

- **`slice/ai-accounts`** (being changed on `claude/s-ai-routes`): add `figures` to `SharedResult` and to `ListedAi` (this list already carries both, and today's reader passes over them), so members see each result's interval (`17dm6j`); and a word for "tested, not rated". Today such a part says `not_tested` with a test's day beside it, which reads as a contradiction.
- **`fleet/ai-tester`**: ask `/ai/challenge` before a run and seal the challenge inside the results; results must be plain ASCII text of at most 16 MiB; and seal inside them the provider, the host and the exact version tested, which `recordResult` takes. It cannot import this contract, so it restates the paths and `OpenAnswers`.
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
10. **A list too long for a copy** (which takes 1.9 million bytes) leaves out the results of the AIs longest untested and says how many, so a mark is never held back. *Tradeoff:* `eesct0` says every AI tested is shown; past some hundreds that needs a page of its own.
11. **Numbers follow the clock**, so a service set up afresh still outnumbers its old lists. **An empty list is never published**, since it would replace the shipped one.
12. **A name is given only where the scorer says the sealed results agree to it**, and `withdrawName` removes it. Grades are `reported` (a team's) and `confirmed` (Civicsmith's own).

## Questions

- **For Bob, `8m2wfk`:** how does he want to be told of a mark? *Followed meanwhile:* an e-mail for each; unsent ones wait. The address is his to give.
- **For Bob, `8m2wfk`:** may the rule mark an AI by itself (decision 5), or does a person confirm first? *Recommended and followed:* by itself, since his ruling calls it a standing rule and he is told each time.
- **Technical, `eesct0`:** do active results of different versions of the test combine? The entry says "the active results are combined"; the gate's draft says never. *Followed:* the newest version's only, older ones once scored again. The entry should say so.
- **Technical, `37103q`:** who runs the opening and scoring "apart from it", and holds the key that opens? No package has that work. *Recommended:* an entry for it beside `found/ai-gate`; without it no team's result is ever recorded.

## Fixes

22 December 2026, from `ai-list-verify.md`: 20 findings, 19 fixed and 1 (V19) fixed in part; none rejected outright. Each fix to behavior but V20's has a case in `test/workers/`, written from the verifier's probe; the new cases were not run against the code before the fixes. The package's 48 tests pass.

| Finding | Outcome | Why, in a line |
| --- | --- | --- |
| V1 | fixed | The list is measured in UTF-8 bytes, as a copy measures it. |
| V2 | fixed | `setFacts` refuses to leave out a plan once a list was made: `published_plan_left_out`. |
| V3 | fixed | `recordResult` and `setFacts` are undone, `list_too_long`, where the list or the AI's combined result would be past what a copy reads; one test counts at most a thousand million of anything, so sums stay safe; a result names its newest 5,000 tests. |
| V4 | fixed | The withdrawal is kept with the sealed results' row and outlives a new recording. |
| V5 | fixed | Bringing an AI back settles all evidence standing then. A first admission settles nothing, so an announced end still shows. |
| V6 | fixed | A result names the provider, host and exact version tested; only the same AI's tests count for it, and one that differs from the facts is refused, `version_differs`. |
| V7 | fixed | Each part is judged by its own two newest tests, and the names answered by every own test. |
| V8 | fixed | Each arrival has a place of its own, never used again, so removing one cannot remove another. |
| V9 | fixed | Both limits are in bytes. |
| V10 | fixed | A result that does not fit is passed over, and the next is tried. |
| V11 | fixed | Used challenges have a table of their own. |
| V12 | fixed | A mark is taken before its message is sent, and given back if it fails; a message cut short is sent again after an hour, so only a crash between sending and noting it can repeat one. |
| V13 | fixed | The digest of the file served is kept and compared, at upkeep and at `state`. |
| V14 | fixed | Every code is in the contract, and `OpenAnswers` states what the open paths answer. |
| V15 | fixed | A malformed key is `list_key_malformed` in `waits`; everything else goes on. |
| V16 | fixed in the contract | `Entry` says that a mark is the notice and there is no other. Whether `37103q` means that is a question below. |
| V17 | fixed | Each listed AI carries the figures behind its own verdicts, however old the test. |
| V18 | fixed | Cases added for each promise named. |
| V19 | fixed in part | `MEANS` and `Told` are typed over the standings and triggers. The words stay here: the words package does not exist yet, and moving them is its change. |
| V20 | fixed | `discardSealed` judges again after its wait, and `CLAUDE.md` says so. |

**Contract changes**, all in this package's own contract, which no other package's contract uses:

- `ResultGiven` gains `provider`, `host` and `model` (V6); `recordResult` may answer `version_differs` (V6) and `list_too_long` (V3).
- `PublishedPlanLeftOut`, answered by `setFacts` (V2); `NotPublished` gains `list_key_malformed` (V15).
- `BodyTooLong` and `RouteUnknown`, in `ActCode`; `SealedMalformed`, `WaitingFull` and `OpenAnswers` (V14).
- `PublishedFigures` and `PublishedAi` (V17); the comments of `ServiceState`, `ListActs`, `Entry` and `withdrawName`.

**Question, technical, `37103q` and `fk82ka`:** are the list's "notices" the marks it carries? *Recommended and followed:* yes, so the entries should say "the signed list, which carries its notices".
