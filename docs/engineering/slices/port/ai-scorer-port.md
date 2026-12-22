# `dist/ai-scorer`: port report

22 December 2026, branch `claude/s-ai-scorer`. The package did not exist, so its contract is written here too, from `egx6tw`, `37103q`, `nyh9e4`, `c14wnp` and harvest map §6 items 346 and 347. **Nothing is deployed, no key was made, and no AI, tester or service was reached: all are stand-ins.** The opener was tried once by hand on what `fleet/ai-tester`'s own sealer makes, and opened it.

## What was done

- **Teams' results.** Each is opened with the private half of `RESULTS_KEY`, its set drawn again from its own secret, scored anew by `found/ai-gate`, and recorded through `recordResult` only where that bears out all it says. What can never count is discarded; what this release can't read waits, and holds no other up.
- **Civicsmith's own tests.** `startRun` takes the AI as the list states it, starts the tester on a full set used once, and records what it found after scoring it the same way.
- **With no key** `state` says `results_key_absent`, results wait untouched, and own tests work. A malformed key, or any missing binding, is likewise told.

**Tests.** The old repository has none for this: 0 kept, 0 dropped. Added: 20 cases in workerd here; in `dist/ai-list` 1 case added and 1 extended.

## Contract changes

The contract of `dist/ai-scorer` is new; nothing uses it. In `dist/ai-list`, whose contract only this package uses:

| Item | Change | Why |
|---|---|---|
| `ListActs.statedFacts` | New: answers the facts as last set | A test must be of the AI as listed (version, adapter, settings, names, prices). Nothing answered a candidate's |
| `ListActs.waitingResults` | Takes an optional `{ receipt }` to go on after; may refuse `receipt_unknown` | It answered the oldest 100 only, so 100 results that can't be read would have hidden all later ones |

## Notices

None on `egx6tw`. On `fk82ka`, `n5gqnayek` (`readAiList`) and `nrhcwpaj2` (`ListedAi`): read; the code already follows both, nothing to change. To be closed with the pull request. `6444ny` was not changed, so its two are left.

## Decisions (technical), each with its tradeoff

1. **The scorer holds no provider's key.** `startRun` answers the keyholder's form, for the browser of whoever holds the key (`mwzw51`, item 347 (a)). This departs from `pasted-key-port.md` ("posts its own key") and from item 346 (m)'s tradeoff, which has it hold the provider accounts; item 347 is later. *Tradeoff:* no re-test under a key runs without a person.
2. **What is recorded is the scorer's own figures.** A result whose stated figures differ is discarded. *Tradeoff:* a fault of ours that made the two differ would lose honest results; `judged` shows the code.
3. **Only garbage is discarded.** Another key, format or version of the gate waits, at most 190 days. *Tradeoff:* such results take up the service's 1,000 places.
4. **A team's test is of a listed AI where it asked the same host for the same model as a recorded test of Civicsmith's own**, since the list states no address. Earlier ones are recorded again once that is known. *Tradeoff:* until Civicsmith has tested an AI, teams' tests of it stand apart.
5. **An unlisted AI is known by its host and model, and shown by its model's name**, never the team's words, which may tell whose it is. *Tradeoff:* two hosts of one model show the same name.
6. **Each own test draws a set of its own**, kept with its secret, so it may be published once the test ends (`17dm6j`). *Tradeoff:* a re-test asks other items, so only a move beyond chance is told.
7. **A standard job is one asking of a part's items, by the part's name.** Money is worked out for own tests alone, all input at the full price, since a reply says nothing of a cache. *Tradeoff:* it may read a little high.
8. **25 results at a time, and three tries at one that never ends.** *Tradeoff:* a flood takes hours to clear.
9. **One key at a time.** *Tradeoff:* replacing it loses what was sealed to the last.
10. **Own results past 8 million characters are recorded by the tester's figures**, without cost or names. *Tradeoff:* another model answering is then seen only as a part not rated.

## Questions

1. **Technical, `eesct0`:** it says that an older result "joins once it has been scored again at that version". It can't: `drawSet` draws other items at each `GATE_VERSION`, so answers to the old ones can't be scored by the new. *Recommended and followed:* an older result is never joined; the entry should say so. Teams then test anew after each new version, and a team whose copy has an older or newer tester than the scorer has its result wait.
2. **For Bob, `eesct0` and `npzxaq`: may a team's name be shown on a result nobody confirmed?** The key results are sealed to is public, so anyone can write a result that agrees with itself, under another team's name. It is marked "reported". *Recommended:* leave the name off until someone who keeps the list has confirmed it with that team. *Followed meanwhile:* the contract of `dist/ai-list`, which shows the name the results give; `withdrawName` takes it off.

## For others

- **Bob or the coordinator:** make the key (`CLAUDE.md` has the command), set its public half as every tester's `RESULTS_KEY`, and deploy this, a tester and a keyholder on Civicsmith's account.
- **Nobody publishes the retired sets and each result with its interval yet** (`17dm6j`); `runs` and `readRun` answer what is needed.
- No part passes until Bob sets the pass marks. `readRun` answers every reply of a test for 30 days, for the first measuring run to be read.

## Fixes

From the blind verification (`ai-scorer-verify.md`), 22 December 2026. All 16 were checked against the sources and are real: 16 fixed, 0 rejected; V8 and V11 are fixed in part by a narrower promise.

| Finding | Outcome |
|---|---|
| V1 | Fixed. A test the tester has not yet said it has is `lost` only an hour after it was asked for. A late look no longer overwrites a test that is over |
| V2 | Fixed. What the service is asked to do is written first (`doing`); one that then waits there no more is taken as recorded and confirmed, or as discarded. A test of Civicsmith's own recorded in the middle of a go is not missed either |
| V3 | Fixed. After those never taken up, those tried longest ago go first |
| V4 | Fixed. The query for results to be scored again looks at the release too |
| V5 | Fixed. What waits keeps the time it was first taken up |
| V6 | Fixed. A text that is not written as its bytes are is `not_opened` |
| V7 | Fixed. The day is held to the day of arrival, which is kept |
| V8 | Fixed. Every field is held to its form; `answeredAs` must name every model in the answers; nothing may be left out that was asked; the start may not follow the end. `answeredAs` may name more, since a tester adds what answered its first statement or an asking made anew. The verdicts and what was spent go no further, so the contract no longer promises they are borne out |
| V9 | Fixed. A team's result on a set of Civicsmith's own is discarded as `set_given_out` |
| V10 | Fixed. At most 500 results that can't be read wait; later ones are discarded as `no_room`. *Tradeoff:* during a flood an honest result of another release is lost, and can't be sent again. A flood of junk that can be judged still fills the service, for hours and only while it goes on |
| V11 | Fixed in the contract: `startRun` states the exception. The names are not in what the tester hands on, so none can be recorded |
| V12 | Fixed. `state` tells the build, `null` with none; `CLAUDE.md` says what depends on it |
| V13 | Fixed. An address with a sign-in, a query or a fragment is `address_refused` before anything is kept |
| V14 | Fixed. The stand-in refuses what the service does by form, day, AI and challenge, reading measures and jobs by the same readers |
| V15 | Fixed. Each promise named has a case |
| V16 | Fixed. Where several steps failed, all are told in one error |

Contract changes, all in `dist/ai-scorer`, which no package's contract uses:

| Item | Change | Why |
|---|---|---|
| `Discarded` | New `set_given_out` and `no_room`; `results_untrue` says the day of arrival and the names | V7, V8, V9, V10 |
| `ScorerState.build` | New | V12 |
| `RunAsked` (`address`) | No sign-in, and nothing after the path | V13 |
| `RunState`, `scoreWaiting`, `startRun` | Words only | V1, V8, V11 |

The tables changed within their first migration, since none was ever deployed.
