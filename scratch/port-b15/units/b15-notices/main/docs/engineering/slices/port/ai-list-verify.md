# `dist/ai-list`: verification

22 December 2026, commit 640e15f. Read against the canon, the contracts and the four standards groups. The package's own tests were not run; the behaviour marked "Probe" was observed in workerd with extra cases outside the repository, over the package's own code.

**Held up:** the credentials (only Bob's admits or restores); signing in the list's namespace only; the list path touching no storage object; nothing but body and credential reaching the object; no address, header or sender in any table, and no logging; the service has no key and no code to open sealed results; versions of the gate never pooled; with no marks set nothing passes; no old ids, TODOs or foreign SQL.

## V1 (defect)

**Where:** src/issue.ts:17-18, 87 and 144-149; src/standings.ts:95,127

The list's length is held in characters, but a copy refuses one over 1,900,000 UTF-8 bytes. A list with much non-ASCII text is signed, served and reported as published, and every copy silently refuses it, so no later mark reaches anyone. Probe: facts accepted and `waits: null` for a list of 705,064 characters and 2,105,064 bytes. Measure bytes in both places.

**Breaks:** slice/ai-accounts src/catalog.ts:21,217-218; contract.ts ListTooLong ('as long as a team's copy takes'); 8m2wfk; qwxs1r

## V2 (defect)

**Where:** src/standings.ts:90-124; contract.ts AdmittedAiChanged/setFacts

setFacts lets the keeper leave out a plan that was already published; only admitted AIs are held. A copy takes no list that lacks a plan its held list names, so every copy that took the earlier list refuses every later one, marks included, until the plan returns. Probe: list with plans [north-keys, extra], then facts without extra: accepted, `waits: null`, list served without it. The contract has no refusal for it and no test covers it.

**Breaks:** slice/ai-accounts src/catalog.ts:239,253-262 (namesAll); qwxs1r; 8m2wfk

## V3 (defect)

**Where:** src/results.ts:239-273 with src/figures.ts:18-25,81-97 and src/issue.ts:145-147

What is recorded is checked one result at a time, but the list holds results pooled, and a pooled value can exceed what readAiList takes. publish then throws. The result is already written, so every later act that publishes, `state`, and the hourly upkeep (Bob's telling and the sweep with it) fail until that result is corrected or stops counting; marks are held but not served and the client sees only service_unreachable. Probes: two results whose job `over` sums past a safe integer; two of 3,000 distinct limits each (5,000 is the most). After the first, `mark ... retired` answered service_unreachable, the served list still said listed, and upkeep threw. More than 5,000 counting tests of one AI would do the same.

**Breaks:** contract.ts recordResult and ActCode; CLAUDE.md of the package ('what cannot be read back is refused when it is given, not when the list is made'); 19f91f; 8m2wfk

## V4 (defect)

**Where:** src/results.ts:275-286 and 266-269

A team's name taken off at its asking comes back when the same sealed results are recorded again, which the contract expects for a corrected scorer: withdrawal is only `team = NULL` on the row that INSERT OR REPLACE replaces. Probe: name null after withdrawName, 'Oak Watch' published again after recording the same result again.

**Breaks:** contract.ts withdrawName ('Takes a team's name off its result, at the team's asking')

## V5 (defect)

**Where:** src/standings.ts:262-271, 219-257 and 201-211

What Bob brings back is marked again at once, inside his own act, by evidence that already stood. Evidence is stored only when it makes the move, so a finding skipped because the AI was already as narrow, or a mark by the keeper (evidence null), is not remembered. Probes: one run that both answered as another model and failed a re-test needs two admissions; team figures apart on three parts need three; a keeper's `provider_retires_it` mark brought back by Bob is marked `provider_retires_it` again immediately. admitAi still answers success.

**Breaks:** 89h4n5; contract.ts ListActs ('One piece of evidence marks an AI once, so what Bob brought back is not marked again for the same reason')

## V6 (defect)

**Where:** src/standings.ts:90-105 with src/results.ts:313-318 and src/issue.ts:29-45

Results are keyed by AI id alone, and a candidate's facts may change its model, host or provider under the same id. Tests of the old version then count as the new version's own. Probe: run recorded for south-one-1.4, facts changed to south-one-2.0, Bob admits 2.0: the list says part `ask` passes for a version never tested, standing `listed`. ResultGiven does not carry the exact version tested, and nothing refuses or clears.

**Breaks:** c14wnp; nyh9e4; contract.ts ('Another version is another AI')

## V7 (defect)

**Where:** src/standings.ts:229-247

The rule looks only at the test with the newest day. A re-test recorded after a later-dated test of other parts is never judged, for either a failed part or another model answering. Probe: ask passed on 19 Dec; a check-only run of 21 Dec recorded; then the 20 Dec run failing ask and answered by 'other': the list says ask `not_suitable`, the AI stays `listed`, no mark, Bob not told.

**Breaks:** 8m2wfk; c14wnp; contract.ts ListActs ('a part that passed Civicsmith's own last test and fails the new one'; 'an answer in Civicsmith's own test under a name the list does not give')

## V8 (defect)

**Where:** src/results.ts:149-159 against 72-88

The sweep of what never finished arriving can delete the file of the same sealed results sent again meanwhile. The guard protects the row, not the file. Probe with a slow delete: the resend answered 200, one result waits, no file is kept, takeSealed answers files_unavailable for good, and further resends are answered as received without being kept.

**Breaks:** 37103q; contract.ts sendToService ('answers whether it was received'), takeSealed; kr2j97

## V9 (defect)

**Where:** src/results.ts:236-265; src/standings.ts:95,127

FOUND_MAX and FACTS_MAX count characters, but a stored row is limited in bytes (2 MB). A non-ASCII result or fact within the limit makes the write throw: a 500, read by the client as service_unreachable, in place of arguments_malformed or list_too_long. Probes: a result of about 850,000 characters and a fact of 750,000, both of three-byte characters. The comment 'within what one row may hold' is untrue.

**Breaks:** 19f91f; contract.ts ListTooLong, ArgumentsMalformed

## V10 (defect)

**Where:** src/issue.ts:87-95

When the newest AI's results do not fit, the loop stops and publishes no results at all, though all the others fit. Figures with intervals are about twice as long as what was recorded, so one result under FOUND_MAX can do it. Probe: an AI with 2,200 groups in each part, tested last, and a small one: results [] and resultsLeftOut 2. The existing test only covers a large older result.

**Breaks:** eesct0; contract.ts ServiceState ('left out of the newest list for its length, the longest untested first')

## V11 (defect)

**Where:** src/results.ts:261, 127-130, 266-270

A challenge can count twice. Its use is known only from the live result row, so discarding the sealed results, or recording the same receipt again under another challenge, frees it for other sealed results. Probes: both ways, a second receipt was recorded for the first challenge.

**Breaks:** contract.ts askChallenge ('Results count only when made for a challenge the service gave, once'), ChallengeUsed

## V12 (defect)

**Where:** src/standings.ts:276-293

Bob can be told twice of one mark. Rows are read, the mail is awaited, then the row is deleted; an act or upkeep running meanwhile reads the same row. Probe with a 50 ms mail: one mark, two messages. Also, one message that always fails (the loop returns) holds back every later one. The test 'and once' only runs upkeeps one after another.

**Breaks:** 8m2wfk ('telling Bob each time'); kr2j97

## V13 (gap)

**Where:** src/issue.ts:163-174

isServing compares only the number inside the served file. A file altered under the same number, or with a broken signature, is taken as good, so the service goes on serving a list no copy accepts and reports `waits: null`. Probe: text altered in the file store, upkeep run: still altered, waits null. Keep the digest of what was served and compare it.

**Breaks:** 37103q (the list must be trustworthy); contract.ts Published.waits ('null where it is')

## V14 (defect)

**Where:** contract.ts:37-48, 98-109; src/service.ts:90-102,114-142; src/results.ts:64-65

Codes the service answers are declared nowhere in the contract: body_too_long and route_unknown reach the typed acts client, whose type excludes them (probe: setFacts with a 9 MB argument answers body_too_long), and body_too_long, sealed_malformed, waiting_full and files_unavailable are answered on the open paths. fleet/ai-tester is told to speak to these paths without importing the contract, but cannot learn the codes, that sealed text must be ASCII, or that a receipt is answered.

**Breaks:** 19f91f; xh1y8s; contract.ts AI_LIST_ROUTES, ActCode

## V15 (gap)

**Where:** src/worker.ts:32-44

A malformed LIST_KEY stops the whole service, not only signing: the rejected promise is kept in #made and every request throws, receiving sealed results, counts and giving challenges included, none of which needs the key. Probe: POST /ai/results threw twice. Nothing reports the cause to the keeper, since `state` fails too.

**Breaks:** 37103q; contract.ts NotPublished ('The act stands either way')

## V16 (gap)

**Where:** contract.ts (no item); CLAUDE.md of the package

The canon has the service publish the list 'and its notices'. No contract item, comment or test says what a notice is; only the port report says standings stand in for them. Either the contract says so, with the citation, or the item is missing. Needs a word from architecture, not a session's silence.

**Breaks:** fk82ka; 37103q

## V17 (gap)

**Where:** src/issue.ts:29-46, 51-70, 81-86

An AI's own parts carry no figures, and the intervals published cover only results of the last six months at the newest version. An AI whose own test is older keeps its verdict on the list with no interval behind it anywhere.

**Breaks:** 17dm6j ('every result for each part of the assistant with its interval')

## V18 (gap)

**Where:** test/workers/service.cases.ts

Promises with no test: sealed results cut short (state `arriving`: a failed put, the resend, the sweep after an hour); sending sealed results while the file store is down; the upper size limit of acts and counts and its code; that a challenge leaves nothing stored; state.listKey.isShipped true; a second publish failing while a first is in flight; applying the rule to a test recorded out of day order. Weak: 'told ... once' (see V12); 'leave out the longest untested' (see V10); 'the same evidence marks an AI once' uses one finding only (see V5).

**Breaks:** 2nzkzj; gjgwft

## V19 (standard)

**Where:** src/words.ts:13-17, 24

MEANS is typed over any string with a `?? ""` fallback, so a standing without words compiles and sends a blank paragraph; it should be typed over the three standings, as BECAUSE is over Trigger, with Told's fields typed to match. The words are also English literals in the package rather than taken from a words package (none exists yet in packages/).

**Breaks:** 19f91f

## V20 (standard)

**Where:** src/results.ts:120-132; package CLAUDE.md 'What a contributor must keep'

discardSealed judges, awaits the file's removal, then writes, against the package's own stated rule that nothing is awaited between. No wrong outcome was found in it, but the rule or the code should change.

**Breaks:** kr2j97; package CLAUDE.md
