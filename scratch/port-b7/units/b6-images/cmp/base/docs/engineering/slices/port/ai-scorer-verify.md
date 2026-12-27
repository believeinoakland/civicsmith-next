# `dist/ai-scorer`: blind verification

Read against `egx6tw`, `nyh9e4`, `c14wnp`, `37103q`, the entries `contract.ts` cites, the contracts of its dependencies, and the four standards groups. The package's own tests were not run. Thirteen new probes were run in workerd; "probe" below means one of them showed it. Paths are under `packages/dist/ai-scorer/`.

## Defects

**V1, defect. `src/runs.ts:101-104, 179-183`. A test can be written off as lost while it is being started, and its result is then never recorded.**
The run is kept before `tester.start` is awaited. `start` first asks the keyholder for a form, and until the tester has the test `read` answers `null`. If the schedule, `readRun` or `stopRun` comes in that window, `follow` sets `lost`, which is over for good.
Evidence: probe. `upkeep` during `start`, then `start` accepted and the tester found results: `readRun` answers `lost` with `holds` present, and nothing is recorded, though money was spent.
Breaks: contract `RunState` ("the tester knows no such test") and `startRun` ("What the test finds is scored again ... and recorded"); `p5p0rd`.

**V2, defect. `src/results.ts:195-198` (and `end`, 45-61). A result the service recorded is forgotten when its answer is lost, or when two goes overlap.**
What the service no longer lists as waiting is deleted from `judged` whenever the row still says `waits`. That is so after `recordResult` recorded it but its answer was lost, after a stop between `recordResult` and `end`, and while another go is between the two (its `end` then updates no row).
Evidence: two probes. (a) Answer lost: the next go forgets the row, `state` shows neither held nor judged, and after Civicsmith's own test the team's result stays under `unlisted:...`. (b) Overlap: the go answers `recorded`, and `state().judged` is empty.
Breaks: contract `scoreWaiting` ("recorded again under the listed AI's id once it has"), `ScorerState.judged`; `p5p0rd`; `CLAUDE.md` "Every step may be cut short or run twice".

**V3, defect. `src/results.ts:189-204`. Twenty-five results the service keeps refusing hold up every later one that is to be tried again.**
Every `not_taken` result, and every one marked `again`, has the same rank (`tries` 1) and the oldest always go first, so the same 25 fill each go.
Evidence: probe. 27 results, 25 whose file never comes back, 2 refused once: over ten more goes `left` stays 2 and the two good ones are never tried again.
Breaks: contract `scoreWaiting` ("One that keeps failing holds no other up").

**V4, defect. `src/results.ts:200` (with 186-187). A recorded result marked `again` that fell three times is not tried by the next release.**
The `again` query tests `tries` alone and never `reader`, unlike the waiting ones.
Evidence: probe. After three falls, a new build and two upkeeps, the team's result is still under `unlisted:...`.
Breaks: contract `not_finished` ("left until the next release") and "recorded again under the listed AI's id once it has".

**V5, defect. `src/results.ts:58, 244`. `held` is not in the order promised.**
`end` renews `judged_ms` at each try, so a result tried every quarter of an hour always looks the newest.
Evidence: probe. The one held first is listed second. No test looks at the order.
Breaks: contract `ScorerState` ("the longest held first").

## Gaps

**V6, gap. `src/open.ts:14, 84`. A copy altered in the spare bits of its base64url still opens, under another receipt.**
`bytesOf` takes a text whose last character has bits that stand for nothing.
Evidence: probe. The last character of the tag changed: `recorded`. Whichever copy is scored first uses the challenge, and the other is discarded as `challenge_used`.
Breaks: contract `not_opened` ("changed after they were sealed"); `fleet/ai-tester` `TestFound` ("One changed after it was sealed does not open"). Refuse a text that does not encode back to itself.

**V7, gap. `src/results.ts:19-20`, `src/score.ts:96`. A day after the results arrived is believed.**
The day is only held to today, while the comment on `COUNTS_MS` relies on it never being after arrival. Results that waited (no key yet, or the service out of reach) can carry a later day and count for longer.
Evidence: probe. Arrived 22 December 2026 with `ended` 1 March 2027, scored in April: recorded with day 2027-03-01.
Breaks: `eesct0` (active for six months); the code's own premise. `SealedWaiting.received` is at hand.

**V8, gap. `src/score.ts:81-114`. Not all that results say is held to their answers.**
`answeredAs` is not compared with the names in `runs`, and `parts`, `spent`, `leftOut`, `started` and `disclosure` are not looked at, even for form.
Evidence: probe. `answeredAs: ["someone-else"]`, `parts: null`, `spent: null`, `started` in 2099: recorded. What is recorded is the scorer's own, so no false figure passes on.
Breaks: contract `scoreWaiting` ("recorded only where that bears out all it says"). Compare `answeredAs`, or narrow the promise.

**V9, gap. `src/results.ts:115-131`. A team's result made on a set of Civicsmith's own is taken.**
An own set's secret is given out, to be published, once its test ends. The service counts one set once, as the newest test asked it, so such a result with a later day takes the place of Civicsmith's own in the AI's combined figures. The answers were public too.
Evidence: probe. Own test, then a team's with the same secret: both recorded under `north-large` on one set name. The replacement is read from `dist/ai-list/src/verdicts.ts` (`joined`), not run.
Breaks: `17dm6j` ("so that results cannot be gamed"); `CLAUDE.md` ("used by no other"). The scorer holds every own set's name.

**V10, gap. `src/results.ts:117, 121`. Anyone can stop all teams' results for half a year at no cost.**
Whatever has a well-formed header naming another key waits 190 days, and so does anything sealed with another `format` or `gate` text. The service takes no more once 1,000 wait. The scorer has no act to discard them.
Evidence: by reading `dist/ai-list` `WAITING_MAX` and `waiting_full`; the port report names the cost but not that it is open to anyone. The contract's `Waits` states this behaviour, so the remedy is a contract matter (as a shorter wait, or a share of the places).
Breaks: `37103q` and `eesct0` in effect: teams' results are no longer received.

**V11, gap. `src/runs.ts:147-151`, `contract.ts:235`. The contract says every own test is scored again; one too long to hand on is not.**
Then the tester's own figures are recorded, with `answeredAs: []`, so the service's `watch` for an answer under a name the list does not give can't fire from that field.
Evidence: reading; the case "results too long to be handed on" shows it. The exception stands in the port report, not at `startRun`.
Breaks: contract `startRun`; `c14wnp` ("a different model answering than the one listed").

**V12, gap. `src/service.ts:31-41`, `src/results.ts:24-25`, `CLAUDE.md:43`. With no `VERSION` set nothing says so, and results left after three tries are never tried again.**
`readerOf` takes a missing build as `""` at every release.
Evidence: probe. With no build, three falls, then reopened: not taken up, and `state` has no word of the missing build.
Breaks: `CLAUDE.md` ("the act `state` ... says what is missing"); contract `not_finished` ("until the next release").

**V13, gap. `src/runs.ts:89-102`. An address that carries a key in its query is kept and told.**
`asked.address` is stored whole and answered by `runs` and `readRun`. `fleet/ai-tester` refuses a sign-in in an address but lets a query through, and some providers take `?key=`.
Evidence: reading `addressOf` in `packages/fleet/ai-tester/src/asked.ts`.
Breaks: contract header ("It holds no key of an AI's"); `mwzw51`. Refuse an address with a query.

## Tests and standards

**V14, standard. `test/workers/support.ts:236-243`. The stand-in for `recordResult` takes anything.**
It checks no form, day, version or challenge, so a result the service would refuse as `arguments_malformed` passes here. A probe put one team's and one own result through the service's own reader: both read, so no fault now.
Breaks: `gjgwft`.

**V15, standard. `test/workers/*.cases.ts`. Promises no case shows.**
- `state().tester` where a tester answers (only `null` is asserted).
- A refused `discardSealed`, which leaves results waiting as `not_taken`.
- `receipt_unknown` in the middle of a go, where the row is dropped.
- `scoreAgain` of a recorded result now found discardable: "what is found now takes the place of what was".
- An own run's `other_format` and `results_malformed`.
- The order of `held`, overlapping calls, and a lost answer of `recordResult` (V1 to V5).

Breaks: `sb2bzx` (`2nzkzj`: a contract's promises are what tests prove).

**V16, standard. `src/service.ts:95-108`. Only the first failure of the upkeep is told.**
The comment says that a step that fails "is then told of"; a second step's failure is dropped.
Evidence: reading. Breaks: `253mer` (a comment says how the code works).

## Looked for and not found

No key, credential or team's words in a log or a refusal; no spending past the ceiling through the scorer (it hands the ceiling on, and starts nothing twice); no result of another version of the gate scored; no team named without its name in the results; results cut short, compressed or re-headed are refused; no state outlives a request, no promise is dropped, and the clock and randomness are passed in; no old ids, TODOs or foreign SQL; no open notices.
